using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;
using OidcConfigManager = Microsoft.IdentityModel.Protocols.ConfigurationManager<Microsoft.IdentityModel.Protocols.OpenIdConnect.OpenIdConnectConfiguration>;

namespace Sangjit.Api.Auth;

// Verifies ID tokens against the providers' published signing keys (OpenID Connect discovery).
// Keys are cached and refreshed by ConfigurationManager, so this is cheap after the first call.
public sealed class OidcTokenValidator(IOptions<ExternalAuthOptions> options, ILogger<OidcTokenValidator> log) : IExternalTokenValidator
{
    private static readonly OidcConfigManager Google = Manager("https://accounts.google.com/.well-known/openid-configuration");
    private static readonly OidcConfigManager Apple = Manager("https://appleid.apple.com/.well-known/openid-configuration");
    private readonly JsonWebTokenHandler _handler = new();

    private static OidcConfigManager Manager(string url) =>
        new(url, new OpenIdConnectConfigurationRetriever(), new HttpDocumentRetriever { RequireHttps = true });

    public async Task<ExternalIdentity?> ValidateGoogleAsync(string idToken, CancellationToken ct)
    {
        var claims = await ValidateAsync(idToken, Google, ["https://accounts.google.com", "accounts.google.com"], options.Value.GoogleClientIds, ct);
        if (claims is null) return null;
        return new ExternalIdentity("Google", Str(claims, "sub")!, Str(claims, "email"), Bool(claims, "email_verified"), Str(claims, "name"));
    }

    public async Task<ExternalIdentity?> ValidateAppleAsync(string identityToken, string rawNonce, CancellationToken ct)
    {
        var claims = await ValidateAsync(identityToken, Apple, ["https://appleid.apple.com"], options.Value.AppleBundleIds, ct);
        if (claims is null) return null;

        // The app sent SHA-256(rawNonce) to Apple; the token must carry exactly that value.
        var expected = Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(rawNonce)));
        if (!CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(expected), Encoding.UTF8.GetBytes(Str(claims, "nonce") ?? "")))
        {
            log.LogWarning("Apple token nonce mismatch");
            return null;
        }
        return new ExternalIdentity("Apple", Str(claims, "sub")!, Str(claims, "email"), Bool(claims, "email_verified"), null);
    }

    private async Task<IDictionary<string, object>?> ValidateAsync(string token, OidcConfigManager manager, string[] issuers, string[] audiences, CancellationToken ct)
    {
        if (audiences.Length == 0)
        {
            log.LogWarning("External login called but no client IDs are configured");
            return null;
        }

        for (var attempt = 0; attempt < 2; attempt++)
        {
            OpenIdConnectConfiguration config;
            try
            {
                config = await manager.GetConfigurationAsync(ct);
            }
            catch (Exception e) when (e is not OperationCanceledException)
            {
                log.LogError(e, "Could not load OIDC configuration from {Url}", manager.MetadataAddress);
                throw new ExternalProviderUnavailableException(manager.MetadataAddress, e);
            }
            var result = await _handler.ValidateTokenAsync(token, new TokenValidationParameters
            {
                ValidIssuers = issuers,
                ValidAudiences = audiences,
                IssuerSigningKeys = config.SigningKeys,
                ValidAlgorithms = [SecurityAlgorithms.RsaSha256],
                ValidateLifetime = true,
                RequireExpirationTime = true,
                ClockSkew = TimeSpan.FromMinutes(2),
            });

            if (result.IsValid && result.Claims.ContainsKey("sub")) return result.Claims;

            // Providers rotate keys: refetch once if the token's key id is unknown to us.
            if (attempt == 0 && result.Exception is SecurityTokenSignatureKeyNotFoundException)
            {
                manager.RequestRefresh();
                continue;
            }
            log.LogInformation("External token rejected: {Reason}", result.Exception?.GetType().Name);
            return null;
        }
        return null;
    }

    private static string? Str(IDictionary<string, object> c, string key) => c.TryGetValue(key, out var v) ? v?.ToString() : null;

    // Google sends a JSON boolean, Apple sometimes the string "true".
    private static bool Bool(IDictionary<string, object> c, string key) =>
        c.TryGetValue(key, out var v) && (v is bool b ? b : string.Equals(v?.ToString(), "true", StringComparison.OrdinalIgnoreCase));
}
