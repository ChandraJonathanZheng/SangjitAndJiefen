namespace Sangjit.Api.Auth;

// What we trust from a verified Google or Apple ID token.
public sealed record ExternalIdentity(string Provider, string Subject, string? Email, bool EmailVerified, string? Name);

public interface IExternalTokenValidator
{
    Task<ExternalIdentity?> ValidateGoogleAsync(string idToken, CancellationToken ct);
    Task<ExternalIdentity?> ValidateAppleAsync(string identityToken, string rawNonce, CancellationToken ct);
}

// Google/Apple key discovery could not be reached; not the user's fault, so not a 401.
public sealed class ExternalProviderUnavailableException(string provider, Exception inner)
    : Exception($"Could not load signing keys for {provider}", inner);

public sealed class ExternalAuthOptions
{
    // OAuth client IDs that may appear as `aud` in Google ID tokens (web client first; iOS/Android optional).
    public string[] GoogleClientIds { get; set; } = [];
    // iOS bundle IDs that may appear as `aud` in Apple identity tokens.
    public string[] AppleBundleIds { get; set; } = [];
}
