using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Sangjit.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : IdentityDbContext<AppUser>(options), IDataProtectionKeyContext
{
    // Keys that encrypt bearer/refresh tokens. In the database so a redeploy doesn't sign everyone out.
    public DbSet<DataProtectionKey> DataProtectionKeys => Set<DataProtectionKey>();

    public DbSet<WeddingSpace> Spaces => Set<WeddingSpace>();
    public DbSet<SpaceMember> SpaceMembers => Set<SpaceMember>();
    public DbSet<Guest> Guests => Set<Guest>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.Entity<AppUser>(b => b.Property(u => u.DisplayName).HasMaxLength(200));

        builder.Entity<WeddingSpace>(b =>
        {
            b.ToTable("WeddingSpaces");
            b.Property(s => s.InviteCode).HasMaxLength(12);
            b.HasIndex(s => s.InviteCode).IsUnique();
            b.Property(s => s.StateJson).HasColumnType("jsonb");
            b.Property(s => s.Version).IsConcurrencyToken();
        });

        builder.Entity<SpaceMember>(b =>
        {
            b.ToTable("SpaceMembers");
            b.HasKey(m => new { m.SpaceId, m.UserId });
            // One wedding per account for now; keeps "my space" unambiguous.
            b.HasIndex(m => m.UserId).IsUnique();
            b.Property(m => m.Role).HasMaxLength(10);
            b.HasOne(m => m.Space).WithMany(s => s.Members).HasForeignKey(m => m.SpaceId).OnDelete(DeleteBehavior.Cascade);
            b.HasOne(m => m.User).WithMany().HasForeignKey(m => m.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Guest>(b =>
        {
            b.ToTable("Guests");
            b.HasIndex(g => new { g.SpaceId, g.Number }).IsUnique();
            b.Property(g => g.Name).HasMaxLength(120);
            b.Property(g => g.Side).HasMaxLength(10);
            b.Property(g => g.Wa).HasMaxLength(32);
            b.Property(g => g.Token).HasMaxLength(16);
            b.HasIndex(g => g.Token).IsUnique();
            b.Property(g => g.RsvpNote).HasMaxLength(300);
            b.Ignore(g => g.Code);
            b.HasOne<WeddingSpace>().WithMany(s => s.Guests).HasForeignKey(g => g.SpaceId).OnDelete(DeleteBehavior.Cascade);
        });
    }
}
