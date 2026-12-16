using Microsoft.AspNetCore.Identity;

namespace Sangjit.Api.Data;

// Email is the user name. Google/Apple accounts are linked through AspNetUserLogins.
public class AppUser : IdentityUser
{
    // Apple only sends the name on the very first sign-in, so we keep it.
    public string? DisplayName { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
