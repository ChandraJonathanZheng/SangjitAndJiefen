# Sangjit & Jiefen

Pendamping pernikahan untuk pasangan Chindo (Chinese-Indonesian): dari sangjit, pilih tanggal baik, angpao, urutan adat sampai 回娘家, hingga resepsi dengan undangan digital dan buku tamu.

Dibuat dengan **React Native + Expo SDK 58**, **Expo Router** (file-based routing), dan **TypeScript**. Kode ini adalah hasil porting dari prototipe desain "Sangjit — prototipe iOS".

## Menjalankan

```bash
npm install
npx expo start          # lalu tekan i (iOS simulator) atau scan QR dengan Expo Go
```

Jalankan juga API-nya (lihat `backend/README.md`), lalu buat `.env` dari `.env.example`.

Pemeriksaan sebelum commit:

```bash
npx tsc --noEmit        # typecheck
npx expo lint           # lint
```

Untuk build ke App Store / Play Store pakai EAS: `npx eas-cli@latest build`. Folder `ios/` dan `android/` tidak disimpan di repo; Expo membuatnya otomatis dari `app.json`.

## Login

Wajib login sebelum masuk app. Daftar cukup **email + password**; masuk bisa lewat email, **Google**, atau **Apple** (Apple hanya muncul di iPhone). Token disimpan di Keychain/Keystore lewat `expo-secure-store`, diperpanjang otomatis, dan dihapus saat **Akun → Keluar**. Data pernikahan disimpan terpisah per akun di HP.

Backend auth ada di [`backend/`](backend/README.md) (ASP.NET Core Identity + PostgreSQL). Atur alamatnya dan client ID Google di `.env` (salin dari `.env.example`).

Google Sign-In dan Apple Sign-In memakai modul native, jadi **tidak jalan di Expo Go**. Pakai development build: `npx expo run:ios` atau `npx eas-cli@latest build --profile development`.

## Tes lokal (tanpa Apple Developer Program)

Butuh: laptop dengan Node 22, .NET 10 SDK, Docker Desktop; iPhone dengan app **Expo Go**; keduanya di Wi-Fi yang sama.

```bash
# 1. Database + API
cd backend && docker compose up -d
cd Sangjit.Api && dotnet run                 # http://0.0.0.0:5080 — izinkan di firewall kalau ditanya

# 2. App (terminal lain, di root repo)
npm install
echo "EXPO_PUBLIC_API_URL=http://<IP-laptop>:5080" > .env
npx expo start --go                          # scan QR pakai kamera iPhone → buka di Expo Go
```

IP laptop: macOS `ipconfig getifaddr en0`, Windows `ipconfig` (IPv4 Address Wi-Fi). Cek dari Safari di iPhone: `http://<IP-laptop>:5080/health` harus menampilkan `{"status":"ok"}`.

Yang bisa dites di Expo Go: daftar, masuk, keluar dengan email, dan **Sign in with Apple** (API Development menerima token dari Expo Go, `host.exp.Exponent`). Tombol Google tidak muncul di Expo Go karena butuh modul native; tes Google nanti di development build.

## Fitur

| Tab | Isi | Gratis / Premium |
|---|---|---|
| 送日 Sangjit | Checklist seserahan pria, balasan wanita, vendor acara. Sub-item per barang, alasan adat per item. | Gratis |
| 擇日 Tanggal | Rekomendasi tanggal, dicek ciong dengan shio pasangan dan orang tua yang masih hidup. Tanggal dikunci setelah ditetapkan. | Gratis |
| 紅包 Angpao | Amplop uang susu, uang pesta, pembawa baki. Cek angka 4 saat mengetik nominal. | Gratis |
| 囍 Pernikahan | Benang merah urutan adat: An Chuang, Cio Tao, jemput, pemberkatan, Tea Pai, resepsi, 入門, 回娘家 (opsional). Detail makna, urutan, persiapan, pantangan. | Gratis |
| 宴客 Resepsi | Venue & kapasitas, daftar tamu, kirim undangan via WhatsApp, QR per tamu, buku tamu (check-in), editor & pratinjau undangan digital. | **Premium** |

## Struktur

```
src/
  app/                    # semua layar (Expo Router)
    _layout.tsx           # font, auth guard, store per akun, root stack
    (auth)/               # masuk & daftar
    account.tsx           # akun & keluar
    onboarding/           # pilih pihak & nama (buat rumah pernikahan), gabung pakai kode, shio, tanggal
    (tabs)/               # 5 tab
      nikah/[stage].tsx   # detail tiap tahap adat
      resepsi/            # daftar tamu, venue, editor, pratinjau
    guest/                # sheet tambah / ubah tamu, QR tamu
    celebrate.tsx         # cap 成 saat sangjit selesai
  auth/                   # klien API auth, sesi aman, Google/Apple, AuthProvider
  components/             # UI dasar (List, Row, TextButton, SelectField, ...)
  data/                   # konten adat: seserahan, tahapan, shio & ciong
  lib/                    # QR encoder, WhatsApp link, format tanggal/rupiah
  store/                  # state app: sinkron ke server (spaceApi, sync), cache AsyncStorage, selector
  theme.ts                # token warna, font, jarak
```

Data pernikahan disimpan di server dalam satu **Rumah Pernikahan** yang dipakai berdua. Pasangan pertama membuatnya saat onboarding; pasangan kedua masuk, pilih "Gabung", lalu isi kode 6 huruf dari halaman Akun. Edit langsung tampil di HP sendiri, dikirim ke server setiap ±0,6 detik, dan HP pasangan menarik perubahan tiap 15 detik atau saat app dibuka lagi. Salinan disimpan di HP (AsyncStorage) supaya app tetap bisa dibuka tanpa sinyal; edit yang belum terkirim dicoba lagi otomatis.

```
backend/                  # ASP.NET Core API: auth (Identity) + rumah pernikahan + tamu + undangan publik
.railway/                 # Railway IaC: API + Postgres di Singapura
web/                      # Next.js: halaman undangan per tamu + RSVP (deploy ke Vercel/Netlify)
```

## Prinsip desain

Mengikuti Design Principle JieFen dan prototipe terbaru: latar putih dengan isian sand, teks tinta, aksen merah cinnabar seperlunya, heading serif (Young Serif), aksara Tradisional untuk nama tahap. Daftar bersambung dengan garis tipis, bukan kartu per item. Aksi sekunder berupa teks, satu tombol solid per layar. Aksi per tamu baru muncul saat barisnya diketuk.

## Yang masih contoh / belum dibuat

- **Pembayaran Premium** masih simulasi (tombol langsung membuka Premium). Versi rilis perlu In-App Purchase, misalnya lewat RevenueCat atau StoreKit.
- **Rekomendasi tanggal** memakai 3 tanggal contoh. Data Tong Shu asli perlu sumber/almanak di backend.
- **Foto undangan** (cover & foto bagian) masih file lokal di HP, belum di-upload ke server. Website undangan baru menampilkan foto yang berupa URL `https://`; sampai ada upload, halaman tamu tampil tanpa foto (preview WhatsApp pakai gambar amplop bawaan).
- **Check-in** memakai input kode. Scan QR dengan kamera bisa ditambah memakai `expo-camera`.
- **Sinkron realtime**: perubahan pasangan muncul lewat polling 15 detik, belum push/WebSocket. Edit di field yang sama oleh dua orang pada detik yang sama: yang terakhir menang (kecuali centang checklist, yang digabung).
- **Keluar dari rumah pernikahan / ganti pasangan** belum ada di app.
- **Lupa password** belum ada di app; endpoint-nya sudah ada di API tapi butuh pengirim email.
- QR encoder di `src/lib/qr.ts` cukup untuk ±53 byte (kode + nama tamu). Ganti dengan library penuh kalau isinya jadi URL panjang.
