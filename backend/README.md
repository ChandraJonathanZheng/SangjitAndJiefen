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

## Rumah Pernikahan (data bersama pasangan)

Satu pernikahan = satu `WeddingSpace`, maksimal 2 anggota (pria & wanita). Semua route di bawah butuh login dan selalu memakai space milik akun itu sendiri, jadi tidak ada id space di URL.

| Method | Path | Body | Hasil |
|---|---|---|---|
| GET | `/space` | | space + `state` + anggota, atau 404 `NoSpace` |
| POST | `/space` | `{ role: "pria" \| "wanita" }` | buat space baru + kode undangan 6 huruf |
| POST | `/space/join` | `{ code }` | gabung (pihak otomatis kebalikan pasangan). 404 `CodeNotFound`, 409 `SpaceFull` |
| PATCH | `/space/state` | sebagian field | merge ke dokumen jsonb. `done` digabung per key (`null` = hapus centang) |
| GET/POST | `/space/guests` | `{ name, side, pax, wa }` | **Premium**. Cek kursi vs `venue.capacity` |
| PUT/DELETE | `/space/guests/{id}` | | 409 `GuestLocked` kalau undangan sudah terkirim |
| POST | `/space/guests/{id}/sent` | | tandai terkirim |
| POST | `/space/checkin` | `{ code: "AM-001" }` | `{ status: "ok" \| "already", guest }`, atomik |
| POST | `/space/premium/dev-unlock` | | **hanya Development**, pengganti In-App Purchase |

Undangan publik (tanpa login, dipakai website `web/`):

| Method | Path | Body | Hasil |
|---|---|---|---|
| GET | `/invite/{token}` | | nama tamu, kode, jumlah orang, RSVP, isi undangan, nama & alamat venue. 404 `InviteNotFound` kalau token salah atau pernikahan belum Premium |
| POST | `/invite/{token}/rsvp` | `{ attending, pax?, note? }` | simpan RSVP. `pax` 1 sampai jumlah undangan, `note` maksimal 300 karakter |

`token` 12 karakter acak per tamu (beda dengan kode AM-001 yang bisa ditebak). Rate limit 30/menit per token. Respons tidak pernah berisi nomor WA, daftar tamu lain, atau kontak PIC venue.

Tulis ke space yang sama dikunci dengan `SELECT … FOR UPDATE`, jadi edit dua HP berurutan, tidak saling menimpa. Nomor tamu (AM-xxx) unik per space.

## Google & Apple

Konfigurasi di `appsettings.json` → `ExternalAuth` (atau env `ExternalAuth__GoogleClientIds__0=...`):

- `GoogleClientIds`: sudah diisi Web client ID dan iOS client ID project Google "Sangjit". Token dari app memakai Web client ID sebagai audience.
- `AppleBundleIds`: bundle ID app iOS (`com.chandrazheng.sangjit`).

API memverifikasi tanda tangan ID token ke kunci publik Google/Apple (OpenID Connect discovery), mengecek issuer, audience, masa berlaku, dan untuk Apple juga nonce.

**Penautan akun:** login Google/Apple dengan email yang sudah terdaftar akan menautkan ke akun itu. Karena daftar email belum memverifikasi kepemilikan email, akun email yang belum terverifikasi akan dihapus password-nya dan semua sesinya diakhiri saat pemilik asli masuk lewat Google/Apple. Ini mencegah orang lain "mengambil duluan" alamat email seseorang.

## Production: Railway (API + Postgres di Singapura)

Yang sudah disiapkan di repo:

- `.railway/railway.ts`: definisi project Railway (Infrastructure as Code). Isinya dua service di region Singapura (`asia-southeast1-eqsg3a`):
  - **postgres**: database Railway dengan volume, backup harian.
  - **api**: dibuild dari `backend/Sangjit.Api/Dockerfile`, health check `/health`, migrasi lewat pre-deploy command (`dotnet Sangjit.Api.dll --migrate`) sebelum versi baru menerima traffic.
- `ConnectionStrings__Default` diisi otomatis dari `DATABASE_URL` service postgres (jaringan privat `postgres.railway.internal`, tidak lewat internet). Format URL otomatis diubah ke format Npgsql.
- App mendengarkan port dari env `PORT` yang diberikan Railway.
- `ClientIpHeader=X-Real-IP`: rate limit `/auth` membaca IP asli dari header yang ditimpa edge Railway di setiap request.
- Kunci Data Protection (yang mengenkripsi token login) disimpan di Postgres, jadi deploy ulang tidak membuat semua user ter-logout.
- `/openapi` dan `/space/premium/dev-unlock` tidak ada di Production.

Langkah pertama kali (butuh Railway CLI versi terbaru dan akun Railway yang terhubung ke GitHub):

```bash
railway login
cd .railway && npm install && cd ..
railway init                 # buat project kosong, atau `railway link` ke project yang sudah ada
railway config plan          # lihat dulu apa yang akan dibuat
railway config apply         # buat service postgres + api
```

Lalu di dashboard Railway, service **api** → Settings → Networking → **Generate Domain**. Cek `https://<domain>/health` → `{"status":"ok"}`.

Setelah itu:

- App: `EXPO_PUBLIC_API_URL=https://<domain>`
- Web undangan (Netlify): `SANGJIT_API_URL=https://<domain>`

Deploy berikutnya otomatis setiap push ke `main`. Secret (password database) tidak pernah ditulis di repo; Railway yang membuat dan menyambungkannya.
