using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.EntityFrameworkCore;
using Sangjit.Api.Auth;
using Sangjit.Api.Data;

namespace Sangjit.Api.Spaces;

public sealed record InviteGuestDto(string Name, string Code, int Pax, bool? Attending, int? RsvpPax, string? RsvpNote, bool Arrived);
public sealed record InviteVenueDto(string Name, string Address);
public sealed record InviteDto(InviteGuestDto Guest, string NameA, string NameB, JsonElement Invitation, InviteVenueDto Venue);
public sealed record RsvpRequest(bool Attending, int? Pax, string? Note);

// Public, no login: what a guest sees when they open their link (/u/{token}) and their RSVP.
// The token is the only key. Responses carry this one guest's data and the invitation text,
// never the guest list, phone numbers or the vendor contact.
public static class InviteEndpoints
{
    public static void MapInviteRoutes(this WebApplication app)
    {
        var g = app.MapGroup("/invite/{token}").RequireRateLimiting(AuthSetup.InvitePolicy).WithTags("Invite");

        g.MapGet("/", async (string token, AppDbContext db) =>
        {
            var found = await FindAsync(db, token, track: false);
            return found is null ? NotFound() : Results.Ok(ToDto(found.Value.Guest, found.Value.Space));
        });

        g.MapPost("/rsvp", async (string token, RsvpRequest req, AppDbContext db) =>
        {
            var found = await FindAsync(db, token, track: true);
            if (found is null) return NotFound();
            var (guest, space) = found.Value;

            var note = (req.Note ?? "").Trim();
            if (note.Length > 300) return Results.Problem(statusCode: 400, detail: "NoteTooLong");
            int? pax = null;
            if (req.Attending)
            {
                // Can't bring more people than were invited.
                pax = req.Pax ?? guest.Pax;
                if (pax < 1 || pax > guest.Pax) return Results.Problem(statusCode: 400, detail: "InvalidPax");
            }

            guest.Attending = req.Attending;
            guest.RsvpPax = pax;
            guest.RsvpNote = note.Length > 0 ? note : null;
            guest.RsvpAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(ToDto(guest, space).Guest);
        });
    }

    private static async Task<(Guest Guest, WeddingSpace Space)?> FindAsync(AppDbContext db, string token, bool track)
    {
        if (string.IsNullOrEmpty(token) || token.Length > 16) return null;
        var guests = track ? db.Guests : db.Guests.AsNoTracking();
        var guest = await guests.FirstOrDefaultAsync(x => x.Token == token);
        if (guest is null) return null;
        var space = await db.Spaces.AsNoTracking().FirstAsync(x => x.Id == guest.SpaceId);
        // Guest lists are a Premium feature; without it the invitation is not public.
        return space.Premium ? (guest, space) : null;
    }

    private static InviteDto ToDto(Guest guest, WeddingSpace space)
    {
        var state = JsonNode.Parse(space.StateJson) as JsonObject ?? [];
        var venue = state["venue"] as JsonObject;
        var invitation = state["invitation"]?.ToJsonString() ?? "{}";
        return new InviteDto(
            new InviteGuestDto(guest.Name, guest.Code, guest.Pax, guest.Attending, guest.RsvpPax, guest.RsvpNote, guest.ArrivedAt is not null),
            state["nameA"]?.ToString() ?? "",
            state["nameB"]?.ToString() ?? "",
            JsonDocument.Parse(invitation).RootElement.Clone(),
            new InviteVenueDto(venue?["name"]?.ToString() ?? "", venue?["address"]?.ToString() ?? ""));
    }

    // Same answer for "no such token" and "not public": nothing to learn by probing.
    private static IResult NotFound() => Results.Problem(statusCode: 404, detail: "InviteNotFound");
}
