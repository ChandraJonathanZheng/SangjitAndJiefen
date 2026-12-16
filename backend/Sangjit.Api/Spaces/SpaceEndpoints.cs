using System.Security.Claims;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sangjit.Api.Data;

namespace Sangjit.Api.Spaces;

public sealed record CreateSpaceRequest(string Role);
public sealed record JoinSpaceRequest(string Code);
public sealed record MemberDto(string Email, string Role, bool Me);
public sealed record SpaceDto(Guid Id, string InviteCode, bool Premium, string Role, MemberDto[] Members, JsonElement State, int Version);
public sealed record GuestInput(string Name, string Side, int Pax, string? Wa);
public sealed record GuestDto(Guid Id, string Code, string Token, string Name, string Side, int Pax, string Wa, bool Sent, DateTimeOffset? ArrivedAt, bool? Attending, int? RsvpPax, string? RsvpNote);
public sealed record CheckInRequest(string Code);
public sealed record CheckInResult(string Status, GuestDto Guest); // Status: "ok" | "already"

// "Rumah Pernikahan": one shared space per couple. Every route resolves the caller's own space
// from their membership, so there is no space id in the URL to guess (no IDOR surface).
public static class SpaceEndpoints
{
    public const int MaxMembers = 2;
    private const int MaxStateBytes = 256 * 1024;

    // Planning data the app may write. Anything else in a patch is rejected.
    private static readonly HashSet<string> StateKeys =
    [
        "onboarded", "nameA", "nameB", "shioA", "shioB", "parents", "sangjitDate", "sangjitDatePick",
        "jam", "lokasi", "alamat", "sjTl", "done", "sangjitDone", "peek", "nominalSusu",
        "venue", "invitation", "nextSectionId",
    ];

    public static void MapSpaceRoutes(this WebApplication app)
    {
        var g = app.MapGroup("/space").RequireAuthorization().WithTags("Space");

        g.MapGet("/", async (ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
        {
            var uid = users.GetUserId(me)!;
            var m = await MembershipAsync(db, uid);
            return m is null ? Problem(404, "NoSpace") : Results.Ok(await ToDtoAsync(db, m, uid));
        });

        g.MapPost("/", async (CreateSpaceRequest req, ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
        {
            if (!IsSide(req.Role)) return Problem(400, "InvalidRole");
            var uid = users.GetUserId(me)!;
            if (await db.SpaceMembers.AnyAsync(x => x.UserId == uid)) return Problem(409, "AlreadyInSpace");

            for (var attempt = 0; attempt < 5; attempt++)
            {
                var space = new WeddingSpace { InviteCode = NewInviteCode() };
                space.Members.Add(new SpaceMember { UserId = uid, Role = req.Role });
                db.Spaces.Add(space);
                try
                {
                    await db.SaveChangesAsync();
                    var m = (await MembershipAsync(db, uid))!;
                    return Results.Ok(await ToDtoAsync(db, m, uid));
                }
                catch (DbUpdateException) when (attempt < 4)
                {
                    db.ChangeTracker.Clear(); // invite code collision: try another code
                }
            }
            return Problem(500, "CreateFailed");
        });

        g.MapPost("/join", async (JoinSpaceRequest req, ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
        {
            var uid = users.GetUserId(me)!;
            if (await db.SpaceMembers.AnyAsync(x => x.UserId == uid)) return Problem(409, "AlreadyInSpace");
            var code = (req.Code ?? "").Trim().ToUpperInvariant().Replace("-", "");
            var found = await db.Spaces.AsNoTracking().FirstOrDefaultAsync(s => s.InviteCode == code);
            if (found is null) return Problem(404, "CodeNotFound");

            // Locked so two people joining at once can't both take the last seat.
            await using var tx = await db.Database.BeginTransactionAsync();
            var space = await LockSpaceAsync(db, found.Id);
            var taken = await db.SpaceMembers.Where(x => x.SpaceId == space.Id).Select(x => x.Role).ToListAsync();
            if (taken.Count >= MaxMembers) return Problem(409, "SpaceFull");

            // The partner takes the other side of the family.
            var role = taken.Contains("pria") ? "wanita" : "pria";
            db.SpaceMembers.Add(new SpaceMember { SpaceId = space.Id, UserId = uid, Role = role });
            await db.SaveChangesAsync();
            await tx.CommitAsync();
            var m = (await MembershipAsync(db, uid))!;
            return Results.Ok(await ToDtoAsync(db, m, uid));
        });

        g.MapPatch("/state", async (JsonObject patch, ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
        {
            var bad = patch.Select(p => p.Key).FirstOrDefault(k => !StateKeys.Contains(k));
            if (bad is not null) return Problem(400, "UnknownField", bad);

            var uid = users.GetUserId(me)!;
            var m = await MembershipAsync(db, uid);
            if (m is null) return Problem(404, "NoSpace");

            // Row lock: the two partners' edits are applied one after the other, never lost.
            await using var tx = await db.Database.BeginTransactionAsync();
            var space = await LockSpaceAsync(db, m.SpaceId);
            var state = JsonNode.Parse(space.StateJson) as JsonObject ?? [];
            Merge(state, patch);
            var json = state.ToJsonString();
            if (json.Length > MaxStateBytes) return Problem(413, "StateTooLarge");

            space.StateJson = json;
            space.Version++;
            space.UpdatedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync();
            await tx.CommitAsync();
            return Results.Ok(new { version = space.Version });
        });

        // Prototype stand-in for In-App Purchase: only exists in Development.
        if (app.Environment.IsDevelopment())
        {
            g.MapPost("/premium/dev-unlock", async (ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
            {
                var m = await MembershipAsync(db, users.GetUserId(me)!);
                if (m is null) return Problem(404, "NoSpace");
                await db.Spaces.Where(x => x.Id == m.SpaceId).ExecuteUpdateAsync(u => u.SetProperty(x => x.Premium, true));
                return Results.Ok(new { premium = true });
            });
        }

        MapGuestRoutes(g);
    }

    private static void MapGuestRoutes(RouteGroupBuilder g)
    {
        var guests = g.MapGroup("/guests");

        guests.MapGet("/", async (ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
        {
            var (space, err) = await PremiumSpaceAsync(db, users.GetUserId(me)!);
            if (err is not null) return err;
            var list = await db.Guests.Where(x => x.SpaceId == space!.Id).OrderBy(x => x.Number).ToListAsync();
            return Results.Ok(list.Select(ToDto));
        });

        guests.MapPost("/", async (GuestInput input, ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
        {
            var invalid = Validate(input);
            if (invalid is not null) return invalid;
            var (s, err) = await PremiumSpaceAsync(db, users.GetUserId(me)!);
            if (err is not null) return err;

            await using var tx = await db.Database.BeginTransactionAsync();
            var space = await LockSpaceAsync(db, s!.Id);
            if (!await SeatsAvailableAsync(db, space, input.Pax, except: null)) return Problem(409, "SeatsFull");

            var guest = new Guest { SpaceId = space.Id, Number = space.NextGuestNumber++, Name = input.Name.Trim(), Side = input.Side, Pax = input.Pax, Wa = (input.Wa ?? "").Trim() };
            db.Guests.Add(guest);
            await db.SaveChangesAsync();
            await tx.CommitAsync();
            return Results.Ok(ToDto(guest));
        });

        guests.MapPut("/{id:guid}", async (Guid id, GuestInput input, ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
        {
            var invalid = Validate(input);
            if (invalid is not null) return invalid;
            var (s, err) = await PremiumSpaceAsync(db, users.GetUserId(me)!);
            if (err is not null) return err;

            await using var tx = await db.Database.BeginTransactionAsync();
            var space = await LockSpaceAsync(db, s!.Id);
            var guest = await db.Guests.FirstOrDefaultAsync(x => x.Id == id && x.SpaceId == space.Id);
            if (guest is null) return Problem(404, "GuestNotFound");
            // Once sent, the guest holds this invitation and code; it no longer changes.
            if (guest.Sent) return Problem(409, "GuestLocked");
            if (!await SeatsAvailableAsync(db, space, input.Pax, except: guest.Id)) return Problem(409, "SeatsFull");

            guest.Name = input.Name.Trim();
            guest.Side = input.Side;
            guest.Pax = input.Pax;
            guest.Wa = (input.Wa ?? "").Trim();
            await db.SaveChangesAsync();
            await tx.CommitAsync();
            return Results.Ok(ToDto(guest));
        });

        guests.MapDelete("/{id:guid}", async (Guid id, ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
        {
            var (space, err) = await PremiumSpaceAsync(db, users.GetUserId(me)!);
            if (err is not null) return err;
            var guest = await db.Guests.FirstOrDefaultAsync(x => x.Id == id && x.SpaceId == space!.Id);
            if (guest is null) return Problem(404, "GuestNotFound");
            if (guest.Sent) return Problem(409, "GuestLocked");
            db.Guests.Remove(guest);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        guests.MapPost("/{id:guid}/sent", async (Guid id, ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
        {
            var (space, err) = await PremiumSpaceAsync(db, users.GetUserId(me)!);
            if (err is not null) return err;
            var guest = await db.Guests.FirstOrDefaultAsync(x => x.Id == id && x.SpaceId == space!.Id);
            if (guest is null) return Problem(404, "GuestNotFound");
            guest.Sent = true;
            await db.SaveChangesAsync();
            return Results.Ok(ToDto(guest));
        });

        // Guestbook: check in by the code on the guest's QR. Atomic, so two receptionists
        // scanning the same QR get "ok" once and "already" once.
        g.MapPost("/checkin", async (CheckInRequest req, ClaimsPrincipal me, UserManager<AppUser> users, AppDbContext db) =>
        {
            var (space, err) = await PremiumSpaceAsync(db, users.GetUserId(me)!);
            if (err is not null) return err;
            var code = (req.Code ?? "").Trim().ToUpperInvariant();
            if (!code.StartsWith("AM-") || !int.TryParse(code[3..], out var number)) return Problem(404, "GuestNotFound");

            var now = DateTimeOffset.UtcNow;
            var updated = await db.Guests
                .Where(x => x.SpaceId == space!.Id && x.Number == number && x.ArrivedAt == null)
                .ExecuteUpdateAsync(u => u.SetProperty(x => x.ArrivedAt, now));
            var guest = await db.Guests.AsNoTracking().FirstOrDefaultAsync(x => x.SpaceId == space!.Id && x.Number == number);
            if (guest is null) return Problem(404, "GuestNotFound");
            return Results.Ok(new CheckInResult(updated == 1 ? "ok" : "already", ToDto(guest)));
        });
    }

    // Read-only on purpose: writes re-read the space row under a lock (LockSpaceAsync).
    // A tracked copy here would be handed back by EF's identity map instead of the locked,
    // current row, and two partners' writes would then collide.
    private static async Task<SpaceMember?> MembershipAsync(AppDbContext db, string userId) =>
        await db.SpaceMembers.AsNoTracking().Include(x => x.Space).FirstOrDefaultAsync(x => x.UserId == userId);

    // SELECT ... FOR UPDATE: the partners' writes to one space run one after the other.
    private static Task<WeddingSpace> LockSpaceAsync(AppDbContext db, Guid id) =>
        db.Spaces.FromSql($"SELECT * FROM \"WeddingSpaces\" WHERE \"Id\" = {id} FOR UPDATE").SingleAsync();

    private static async Task<(WeddingSpace? Space, IResult? Error)> PremiumSpaceAsync(AppDbContext db, string userId)
    {
        var m = await MembershipAsync(db, userId);
        if (m is null) return (null, Problem(404, "NoSpace"));
        if (!m.Space!.Premium) return (null, Problem(403, "PremiumRequired"));
        return (m.Space, null);
    }

    private static async Task<SpaceDto> ToDtoAsync(AppDbContext db, SpaceMember me, string uid)
    {
        var members = await db.SpaceMembers.Where(x => x.SpaceId == me.SpaceId)
            .OrderBy(x => x.JoinedAt)
            .Select(x => new MemberDto(x.User!.Email ?? "", x.Role, x.UserId == uid))
            .ToArrayAsync();
        var space = me.Space!;
        return new SpaceDto(space.Id, space.InviteCode, space.Premium, me.Role, members, JsonDocument.Parse(space.StateJson).RootElement.Clone(), space.Version);
    }

    // Top-level keys replace; "done" (checklist ticks) merges per key so two people ticking
    // different items at the same time both win. A null tick removes it.
    internal static void Merge(JsonObject state, JsonObject patch)
    {
        foreach (var (key, value) in patch.ToList())
        {
            if (key == "done" && value is JsonObject ticks)
            {
                var done = state["done"] as JsonObject ?? [];
                foreach (var (k, v) in ticks.ToList())
                {
                    if (v is null) done.Remove(k);
                    else done[k] = v.DeepClone();
                }
                state["done"] = done;
            }
            else
            {
                state[key] = value?.DeepClone();
            }
        }
    }

    private static async Task<bool> SeatsAvailableAsync(AppDbContext db, WeddingSpace space, int pax, Guid? except)
    {
        var cap = Capacity(space.StateJson);
        if (cap <= 0) return true; // capacity not set yet: no limit
        var used = await db.Guests.Where(x => x.SpaceId == space.Id && x.Id != except).SumAsync(x => (int?)x.Pax) ?? 0;
        return used + pax <= cap;
    }

    private static int Capacity(string stateJson)
    {
        var cap = (JsonNode.Parse(stateJson) as JsonObject)?["venue"]?["capacity"];
        return cap is null ? 0 : int.TryParse(cap.ToString(), out var n) ? n : 0;
    }

    private static IResult? Validate(GuestInput g)
    {
        if (string.IsNullOrWhiteSpace(g.Name) || g.Name.Trim().Length > 120) return Problem(400, "InvalidName");
        if (!IsSide(g.Side)) return Problem(400, "InvalidSide");
        if (g.Pax is < 1 or > 20) return Problem(400, "InvalidPax");
        if ((g.Wa ?? "").Length > 32) return Problem(400, "InvalidWa");
        return null;
    }

    private static bool IsSide(string? s) => s is "pria" or "wanita";

    private static GuestDto ToDto(Guest g) => new(g.Id, g.Code, g.Token, g.Name, g.Side, g.Pax, g.Wa, g.Sent, g.ArrivedAt, g.Attending, g.RsvpPax, g.RsvpNote);

    private static IResult Problem(int status, string detail, string? title = null) => Results.Problem(statusCode: status, detail: detail, title: title);

    // 6 characters from an alphabet without look-alikes (0/O, 1/I/L), shown as ABC-DEF.
    private static string NewInviteCode()
    {
        const string alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
        return string.Create(6, alphabet, (span, a) =>
        {
            for (var i = 0; i < span.Length; i++) span[i] = a[RandomNumberGenerator.GetInt32(a.Length)];
        });
    }
}
