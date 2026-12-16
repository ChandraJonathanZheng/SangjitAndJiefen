using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Sangjit.Api.Auth;
using Sangjit.Api.Data;
using Sangjit.Api.Spaces;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("Default")));
builder.Services.AddSangjitIdentity().AddEntityFrameworkStores<AppDbContext>();

builder.Services.Configure<ExternalAuthOptions>(builder.Configuration.GetSection("ExternalAuth"));
builder.Services.AddSingleton<IExternalTokenValidator, OidcTokenValidator>();

// Bearer and refresh tokens are encrypted with Data Protection keys. Keep the keys on disk
// (a mounted volume in production) or every restart signs everyone out.
builder.Services.AddDataProtection()
    .SetApplicationName("Sangjit.Api")
    .PersistKeysToFileSystem(new DirectoryInfo(builder.Configuration["DataProtection:KeysPath"] ?? "keys"));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    using var scope = app.Services.CreateScope();
    // Dev convenience: apply pending migrations on start. In production run `dotnet ef database update`
    // (or a migration bundle) as a deploy step instead, so several instances never migrate at once.
    await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
}

app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));
app.MapSangjitAuthRoutes();
app.MapSpaceRoutes();
app.MapInviteRoutes();

app.Run();

// Lets integration tests host the API in memory (WebApplicationFactory<Program>).
public partial class Program { }
