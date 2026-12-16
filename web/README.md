# Undangan web (Next.js)

Halaman undangan yang dibuka tamu dari link WhatsApp: `/u/{token}`. Tamu tidak perlu install app.

- Satu website untuk semua tamu. Isi halaman diambil dari API per token saat dibuka.
- Dirender di server, supaya preview link di WhatsApp (judul, tanggal, gambar) muncul.
- RSVP (hadir / tidak, jumlah orang, ucapan) dikirim lewat Server Action, jadi browser tamu tidak memanggil API langsung.

## Jalankan lokal

```bash
cd web
npm install
cp .env.example .env.local   # SANGJIT_API_URL=http://localhost:5080
npm run dev                  # http://localhost:3000/u/<token>
```

Token tamu ada di daftar tamu app (link di pesan WhatsApp), atau di tabel `Guests` kolom `Token`.

## Deploy ke Vercel

1. Import repo ini di Vercel, set **Root Directory** ke `web`.
2. Environment variable: `SANGJIT_API_URL` = URL API production (harus bisa diakses dari internet, bukan localhost).
3. Opsional `SITE_URL` kalau pakai domain sendiri (untuk URL gambar preview). Di Vercel, domain production otomatis terbaca.
4. Di app, isi `EXPO_PUBLIC_INVITE_URL` dengan domain website ini.

Netlify juga bisa (Next.js runtime bawaan Netlify); setting-nya sama: base directory `web`, env `SANGJIT_API_URL`.
