# Sangjit API (ASP.NET Core Identity)

Auth untuk app Sangjit & Jiefen: daftar dengan email + password, masuk dengan email, Google, atau Apple.
.NET 10, ASP.NET Core Identity (bearer + refresh token bawaan), EF Core + PostgreSQL.

## Menjalankan lokal

```bash
cd backend
docker compose up -d                       # Postgres di localhost:5432
cd Sangjit.Api
dotnet run                                 # http://0.0.0.0:5080, migration dijalankan otomatis di Development
```

Lalu di root repo, isi `.env` (lihat `.env.example`): `EXPO_PUBLIC_API_URL=http://<IP-laptop>:5080` kalau tes di HP asli.

Migration ada di `Data/Migrations` (`InitialIdentity`). Untuk perubahan skema berikutnya:

```bash
dotnet tool install -g dotnet-ef --version 10.0.16
dotnet ef migrations add NamaPerubahan -o Data/Migrations
dotnet ef database update      # di production jalankan sebagai langkah deploy
```

## Endpoint

Semua di bawah `/auth`, dibatasi 20 request/menit per IP.

| Method | Path | Body | Hasil |
|---|---|---|---|
| POST | `/auth/register` | `{ email, password }` | 200 kosong. Password min. 8 karakter dan ada angka. |
| POST | `/auth/login` | `{ email, password }` | `{ tokenType, accessToken, expiresIn, refreshToken }` |
| POST | `/auth/refresh` | `{ refreshToken }` | token baru |
| POST | `/auth/google` | `{ idToken }` | token, akun dibuat/ditautkan otomatis |
| POST | `/auth/apple` | `{ identityToken, rawNonce, fullName? }` | token |
| GET | `/auth/me` | header `Authorization: Bearer …` | `{ id, email, providers }` |
| GET | `/health` | | `{ status: "ok" }` |

`MapIdentityApi` juga menambah `/auth/forgotPassword`, `/auth/resetPassword`, `/auth/manage/info`, dll. Reset password butuh pengirim email (`IEmailSender`), belum dipasang.

Access token berlaku 1 jam, refresh token 30 hari. Logout dilakukan di app (token dihapus dari Keychain/Keystore).

## Google & Apple

Konfigurasi di `appsettings.json` → `ExternalAuth` (atau env `ExternalAuth__GoogleClientIds__0=...`):

- `GoogleClientIds`: sudah diisi Web client ID dan iOS client ID project Google "Sangjit". Token dari app memakai Web client ID sebagai audience.
- `AppleBundleIds`: bundle ID app iOS (`com.chandrazheng.sangjit`).

API memverifikasi tanda tangan ID token ke kunci publik Google/Apple (OpenID Connect discovery), mengecek issuer, audience, masa berlaku, dan untuk Apple juga nonce.

**Penautan akun:** login Google/Apple dengan email yang sudah terdaftar akan menautkan ke akun itu. Karena daftar email belum memverifikasi kepemilikan email, akun email yang belum terverifikasi akan dihapus password-nya dan semua sesinya diakhiri saat pemilik asli masuk lewat Google/Apple. Ini mencegah orang lain "mengambil duluan" alamat email seseorang.

## Production

- `ConnectionStrings__Default` dari environment/secret, jangan di file.
- `DataProtection__KeysPath` ke volume permanen. Kunci ini mengenkripsi token; kalau hilang, semua user ter-logout.
- Di belakang reverse proxy, aktifkan forwarded headers supaya rate limit per IP memakai IP klien.
