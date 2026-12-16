namespace Sangjit.Api.Data;

// One wedding, shared by the couple ("Rumah Pernikahan"). Most of the planning data lives in
// StateJson as one document; guests get their own table because check-in on the day happens
// from several phones at once and must not overwrite each other.
public class WeddingSpace
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string InviteCode { get; set; }
    public bool Premium { get; set; }
    public string StateJson { get; set; } = "{}";
    public int Version { get; set; }
    public int NextGuestNumber { get; set; } = 1;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;

    public List<SpaceMember> Members { get; set; } = [];
    public List<Guest> Guests { get; set; } = [];
}

public class SpaceMember
{
    public Guid SpaceId { get; set; }
    public required string UserId { get; set; }
    public required string Role { get; set; } // "pria" | "wanita"
    public DateTimeOffset JoinedAt { get; set; } = DateTimeOffset.UtcNow;

    public WeddingSpace? Space { get; set; }
    public AppUser? User { get; set; }
}

public class Guest
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid SpaceId { get; set; }
    public int Number { get; set; } // shown as AM-001
    public required string Name { get; set; }
    public required string Side { get; set; } // "pria" | "wanita"
    public int Pax { get; set; }
    public string Wa { get; set; } = "";
    public bool Sent { get; set; }
    public DateTimeOffset? ArrivedAt { get; set; }

    // Secret part of the guest's invitation link (/u/{Token}). Random, unlike the guessable
    // AM-001 code, so nobody can open another guest's invitation by changing a number.
    public string Token { get; set; } = NewToken();

    // RSVP from the invitation page. Null = not answered yet.
    public bool? Attending { get; set; }
    public int? RsvpPax { get; set; }
    public string? RsvpNote { get; set; }
    public DateTimeOffset? RsvpAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

    public string Code => "AM-" + Number.ToString("000");

    // 12 characters from 31 look-alike-free symbols: ~59 bits, not guessable.
    public static string NewToken()
    {
        const string alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
        return string.Create(12, alphabet, (span, a) =>
        {
            for (var i = 0; i < span.Length; i++) span[i] = a[System.Security.Cryptography.RandomNumberGenerator.GetInt32(a.Length)];
        });
    }
}
