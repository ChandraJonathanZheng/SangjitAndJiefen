using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Sangjit.Api.Auth;
using Sangjit.Api.Data;
using Sangjit.Api.Spaces;

var builder = WebApplication.CreateBuilder(args);

// Railway tells the app which port to listen on through PORT.
if (Environment.GetEnvironmentVariable("PORT") is { Length: > 0 } port) builder.WebHost.UseUrls($"http://+:{port}");

builder.Services.AddOpenApi();
// From appsettings locally; on Railway from ConnectionStrings__Default, set to the Postgres service's DATABASE_URL.
var connectionString = ConnectionString.Normalize(builder.Configuration.GetConnectionString("Default"));
// No EnableRetryOnFailure: it can't be combined with the explicit transactions (row locks) in
// SpaceEndpoints. A database that is still waking up is covered by the longer connect timeout.
builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(connectionString));
builder.Services.AddSangjitIdentity().AddEntityFrameworkStores<AppDbContext>();

builder.Services.Configure<ExternalAuthOptions>(builder.Configuration.GetSection("ExternalAuth"));
builder.Services.AddSingleton<IExternalTokenValidator, OidcTokenValidator>();

// Bearer and refresh tokens are encrypted with Data Protection keys. They live in Postgres:
// a container's disk is wiped on every deploy, which would sign every user out.
builder.Services.AddDataProtection()
    .SetApplicationName("Sangjit.Api")
    .PersistKeysToDbContext<AppDbContext>();

var app = builder.Build();

// `dotnet Sangjit.Api.dll --migrate` applies migrations and exits. Railway runs it once per deploy
// (pre-deploy command in .railway/railway.ts) before the new version takes traffic, so two
// instances never migrate at once.
if (args.Contains("--migrate"))
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
    Console.WriteLine("Migrations applied.");
    return;
}

// Behind the host's proxy every request comes from the proxy's address. Hosts put the real
// client address in a header they overwrite on every request (Railway: X-Real-IP, Fly:
// Fly-Client-IP). Name it in ClientIpHeader so the per-IP limit on /auth sees users, not the
// proxy. Unset locally, where requests arrive directly.
var clientIpHeader = app.Configuration["ClientIpHeader"];
if (!string.IsNullOrEmpty(clientIpHeader))
{
    app.Use((ctx, next) =>
    {
        if (System.Net.IPAddress.TryParse(ctx.Request.Headers[clientIpHeader], out var ip)) ctx.Connection.RemoteIpAddress = ip;
        return next();
    });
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
