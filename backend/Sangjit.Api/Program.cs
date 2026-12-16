using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Sangjit.Api.Auth;
using Sangjit.Api.Data;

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
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>().Database;
    // Until the first migration exists (`dotnet ef migrations add InitialIdentity`), create the tables
    // directly so the API runs on day one. Drop the dev database once you start using migrations.
    if (db.GetMigrations().Any()) await db.MigrateAsync();
    else await db.EnsureCreatedAsync();
}

app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));
app.MapSangjitAuthRoutes();

app.Run();

// Lets integration tests host the API in memory (WebApplicationFactory<Program>).
public partial class Program { }
