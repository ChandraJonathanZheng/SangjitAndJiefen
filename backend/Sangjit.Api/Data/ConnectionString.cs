using Npgsql;

namespace Sangjit.Api.Data;

public static class ConnectionString
{
    // Neon (and most hosts) hand out a URL: postgresql://user:pass@host/db?sslmode=require.
    // Npgsql wants key=value pairs, so accept both forms.
    public static string Normalize(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return "";
        if (!value.StartsWith("postgres://") && !value.StartsWith("postgresql://")) return WithWakeTimeout(new NpgsqlConnectionStringBuilder(value));

        var uri = new Uri(value);
        var userInfo = uri.UserInfo.Split(':', 2);
        var b = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.IsDefaultPort || uri.Port <= 0 ? 5432 : uri.Port,
            Database = Uri.UnescapeDataString(uri.AbsolutePath.TrimStart('/')),
            Username = Uri.UnescapeDataString(userInfo[0]),
            Password = userInfo.Length > 1 ? Uri.UnescapeDataString(userInfo[1]) : null,
            SslMode = SslMode.Require, // hosted Postgres is reached over the internet: always TLS
        };
        foreach (var pair in uri.Query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            var kv = pair.Split('=', 2);
            if (kv[0] == "sslmode" && kv.Length == 2 && Enum.TryParse<SslMode>(kv[1].Replace("-", ""), true, out var mode)) b.SslMode = mode;
        }
        return WithWakeTimeout(b);
    }

    // A scaled-to-zero database (Neon, Fly's dev plan) can take several seconds to wake.
    // Npgsql's default connect timeout is 15s; give it 30 unless set explicitly.
    private static string WithWakeTimeout(NpgsqlConnectionStringBuilder b)
    {
        if (b.Timeout == 15) b.Timeout = 30;
        return b.ConnectionString;
    }
}
