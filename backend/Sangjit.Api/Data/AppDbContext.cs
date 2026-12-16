using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Sangjit.Api.Data;

// Identity tables only for now. Wedding data (guests, checklist, invitation) will get its own tables later.
public class AppDbContext(DbContextOptions<AppDbContext> options) : IdentityDbContext<AppUser>(options)
{
    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.Entity<AppUser>(b => b.Property(u => u.DisplayName).HasMaxLength(200));
    }
}
