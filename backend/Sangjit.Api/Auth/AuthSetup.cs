using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.BearerToken;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Sangjit.Api.Data;

namespace Sangjit.Api.Auth;

public static class AuthSetup
{
    public const string RateLimitPolicy = "auth";
    public const string InvitePolicy = "invite";

    // Identity rules shared by the real API and the test host. Store registration is left to the caller.
    public static IdentityBuilder AddSangjitIdentity(this IServiceCollection services)
    {
        services.AddAuthorization();
        services.Configure<BearerTokenOptions>(IdentityConstants.BearerScheme, o =>
        {
            o.BearerTokenExpiration = TimeSpan.FromHours(1);
            o.RefreshTokenExpiration = TimeSpan.FromDays(30);
        });

        // Per-IP limit on /auth/* to slow down password guessing. Behind a reverse proxy,
        // enable forwarded headers so RemoteIpAddress is the client, not the proxy.
        services.AddRateLimiter(o =>
        {
            o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            o.AddPolicy(RateLimitPolicy, ctx => RateLimitPartition.GetFixedWindowLimiter(
                ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                _ => new FixedWindowRateLimiterOptions { PermitLimit = 20, Window = TimeSpan.FromMinutes(1) }));
            // Public invitation pages are fetched by the web server (one IP for all guests),
            // so limit per invitation token instead: one guest can't hammer their link or RSVP.
            o.AddPolicy(InvitePolicy, ctx => RateLimitPartition.GetFixedWindowLimiter(
                ctx.Request.RouteValues["token"]?.ToString() ?? "none",
                _ => new FixedWindowRateLimiterOptions { PermitLimit = 30, Window = TimeSpan.FromMinutes(1) }));
        });

        return services.AddIdentityApiEndpoints<AppUser>(o =>
        {
            o.User.RequireUniqueEmail = true;
            // Matches the app's sign-up hint: at least 8 characters with a digit.
            o.Password.RequiredLength = 8;
            o.Password.RequireDigit = true;
            o.Password.RequireLowercase = false;
            o.Password.RequireUppercase = false;
            o.Password.RequireNonAlphanumeric = false;
            o.Lockout.MaxFailedAccessAttempts = 5;
            o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
        });
    }

    public static void MapSangjitAuthRoutes(this WebApplication app)
    {
        var auth = app.MapGroup("/auth").RequireRateLimiting(RateLimitPolicy).WithTags("Auth");
        auth.MapIdentityApi<AppUser>();
        auth.MapSangjitAuth();
    }
}
