using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Sangjit.Api.Auth;
using Sangjit.Api.Data;
using Sangjit.Api.Spaces;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
// From appsettings locally; on Fly from the secret ConnectionStrings__Default (a Neon URL works too).
var connectionString = ConnectionString.Normalize(builder.Configuration.GetConnectionString("Default"));
// No EnableRetryOnFailure: it can't be combined with the explicit transactions (row locks) in
// SpaceEndpoints. A sleeping Neon/Fly database is covered by the longer connect timeout instead.
builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(connectionString));
builder.Services.AddSangjitIdentity().AddEntityFrameworkStores<AppDbContext>();

builder.Services.Configure<ExternalAuthOptions>(builder.Configuration.GetSection("ExternalAuth"));
builder.Services.AddSingleton<IExternalTokenValidator, OidcTokenValidator>();

// Bearer and refresh tokens are encrypted with Data Protection keys. They live in Postgres:
// a Fly machine's disk is wiped on every deploy, which would sign every user out.
builder.Services.AddDataProtection()
    .SetApplicationName("Sangjit.Api")
    .PersistKeysToDbContext<AppDbContext>();

var app = builder.Build();

// `dotnet Sangjit.Api.dll --migrate` applies migrations and exits. Fly runs it once per deploy
// (release_command in fly.toml), before new machines start, so two instances never migrate at once.
if (args.Contains("--migrate"))
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
    Console.WriteLine("Migrations applied.");
    return;
}

// Behind Fly's proxy every request comes from the proxy's address. Fly puts the real client
// address in Fly-Client-IP (and overwrites any value a client sends), so the per-IP rate
// limit on /auth sees users, not the proxy. Only trusted when running on Fly.
if (!string.IsNullOrEmpty(Environment.GetEnvironmentVariable("FLY_APP_NAME")))
{
    app.Use((ctx, next) =>
    {
        if (System.Net.IPAddress.TryParse(ctx.Request.Headers["Fly-Client-IP"], out var ip)) ctx.Connection.RemoteIpAddress = ip;
        return next();
    });
}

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
