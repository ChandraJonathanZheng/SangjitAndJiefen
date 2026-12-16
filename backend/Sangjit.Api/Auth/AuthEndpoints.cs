using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Sangjit.Api.Data;

namespace Sangjit.Api.Auth;

public sealed record GoogleLoginRequest(string IdToken);
public sealed record AppleLoginRequest(string IdentityToken, string RawNonce, string? FullName);
public sealed record MeResponse(string Id, string Email, string[] Providers);

public static class AuthEndpoints
{
    // Adds to the /auth group next to MapIdentityApi's /register, /login, /refresh.
    public static RouteGroupBuilder MapSangjitAuth(this RouteGroupBuilder auth)
    {
        auth.MapPost("/google", async (GoogleLoginRequest req, IExternalTokenValidator validator, UserManager<AppUser> users, SignInManager<AppUser> signIn, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(req.IdToken)) return Results.Problem(statusCode: 400, detail: "MissingToken");
            ExternalIdentity? id;
            try { id = await validator.ValidateGoogleAsync(req.IdToken, ct); }
            catch (ExternalProviderUnavailableException) { return Results.Problem(statusCode: 503, detail: "ProviderUnavailable"); }
            return id is null ? Results.Problem(statusCode: 401, detail: "InvalidToken") : await SignInExternalAsync(id, users, signIn);
        });

        auth.MapPost("/apple", async (AppleLoginRequest req, IExternalTokenValidator validator, UserManager<AppUser> users, SignInManager<AppUser> signIn, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(req.IdentityToken) || string.IsNullOrWhiteSpace(req.RawNonce)) return Results.Problem(statusCode: 400, detail: "MissingToken");
            ExternalIdentity? id;
            try { id = await validator.ValidateAppleAsync(req.IdentityToken, req.RawNonce, ct); }
            catch (ExternalProviderUnavailableException) { return Results.Problem(statusCode: 503, detail: "ProviderUnavailable"); }
            if (id is null) return Results.Problem(statusCode: 401, detail: "InvalidToken");
            return await SignInExternalAsync(id with { Name = Trim(req.FullName) }, users, signIn);
        });

        auth.MapGet("/me", async (ClaimsPrincipal principal, UserManager<AppUser> users) =>
        {
            var user = await users.GetUserAsync(principal);
            if (user is null) return Results.Unauthorized();
            var providers = (await users.GetLoginsAsync(user)).Select(l => l.LoginProvider.ToLowerInvariant()).ToList();
            if (await users.HasPasswordAsync(user)) providers.Insert(0, "email");
            return Results.Ok(new MeResponse(user.Id, user.Email ?? "", [.. providers]));
        }).RequireAuthorization();

        return auth;
    }

    // Finds or creates the local account for a verified Google/Apple identity, then issues
    // the same bearer + refresh tokens as /auth/login does.
    internal static async Task<IResult> SignInExternalAsync(ExternalIdentity id, UserManager<AppUser> users, SignInManager<AppUser> signIn)
    {
        var user = await users.FindByLoginAsync(id.Provider, id.Subject);
        if (user is null)
        {
            // Without a verified email we cannot match or create an account safely.
            if (string.IsNullOrEmpty(id.Email) || !id.EmailVerified) return Results.Problem(statusCode: 401, detail: "EmailNotVerified");

            user = await users.FindByEmailAsync(id.Email);
            if (user is null)
            {
                user = new AppUser { UserName = id.Email, Email = id.Email, EmailConfirmed = true, DisplayName = id.Name };
                var created = await users.CreateAsync(user);
                if (!created.Succeeded) return Results.ValidationProblem(created.Errors.ToDictionary(e => e.Code, e => new[] { e.Description }));
            }
            else if (!user.EmailConfirmed)
            {
                // Sign-up does not verify email, so anyone could have registered this address first.
                // The provider has just proven ownership: drop the unverified password and end that
                // account's sessions, so a squatter cannot keep access to the real owner's data.
                if (await users.HasPasswordAsync(user)) await users.RemovePasswordAsync(user);
                user.EmailConfirmed = true;
                await users.UpdateAsync(user);
                await users.UpdateSecurityStampAsync(user);
            }

            var linked = await users.AddLoginAsync(user, new UserLoginInfo(id.Provider, id.Subject, id.Provider));
            if (!linked.Succeeded) return Results.Problem(statusCode: 409, detail: "LinkFailed");
        }

        if (await users.IsLockedOutAsync(user)) return Results.Problem(statusCode: 401, detail: "LockedOut");
        if (user.DisplayName is null && id.Name is not null)
        {
            user.DisplayName = id.Name;
            await users.UpdateAsync(user);
        }

        // With the bearer scheme, SignInAsync writes { tokenType, accessToken, expiresIn, refreshToken }.
        signIn.AuthenticationScheme = IdentityConstants.BearerScheme;
        await signIn.SignInAsync(user, isPersistent: false);
        return Results.Empty;
    }

    private static string? Trim(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim()[..Math.Min(s.Trim().Length, 200)];
}
