# Sangjit & Jiefen

Pendamping pernikahan untuk pasangan Chindo (Chinese-Indonesian): dari sangjit, pilih tanggal baik, angpao, urutan adat sampai 回娘家, hingga resepsi dengan undangan digital dan buku tamu.

Dibuat dengan **React Native + Expo SDK 58**, **Expo Router** (file-based routing), dan **TypeScript**. Kode ini adalah hasil porting dari prototipe desain "Sangjit — prototipe iOS".

## Menjalankan

```bash
npm install
npx expo start          # lalu tekan i (iOS simulator) atau scan QR dengan Expo Go
```

Pemeriksaan sebelum commit:

```bash
npx tsc --noEmit        # typecheck
npx expo lint           # lint
```

Untuk build ke App Store / Play Store pakai EAS: `npx eas-cli@latest build`. Folder `ios/` dan `android/` tidak disimpan di repo; Expo membuatnya otomatis dari `app.json`.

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
    _layout.tsx           # font, store, root stack, modal
    onboarding/           # pilih pihak & nama, shio, tanggal sangjit
    (tabs)/               # 5 tab
      nikah/[stage].tsx   # detail tiap tahap adat
      resepsi/            # daftar tamu, venue, editor, pratinjau
    guest/                # sheet tambah / ubah tamu, QR tamu
    celebrate.tsx         # cap 成 saat sangjit selesai
  components/             # UI dasar (List, Row, TextButton, SelectField, ...)
  data/                   # konten adat: seserahan, tahapan, shio & ciong
  lib/                    # QR encoder, WhatsApp link, format tanggal/rupiah
  store/                  # state app (Context + AsyncStorage) dan selector
  theme.ts                # token warna, font, jarak
```

State disimpan di perangkat lewat AsyncStorage. Belum ada backend.

## Prinsip desain

Mengikuti Design Principle JieFen: kertas ivory hangat, teks tinta, aksen merah cinnabar seperlunya, heading serif (Young Serif), aksara Tradisional untuk nama tahap. Daftar bersambung dengan garis tipis, bukan kartu per item. Aksi sekunder berupa teks, satu tombol solid per layar. Aksi per tamu baru muncul saat barisnya diketuk.

## Yang masih contoh / belum dibuat

- **Pembayaran Premium** masih simulasi (tombol langsung membuka Premium). Versi rilis perlu In-App Purchase, misalnya lewat RevenueCat atau StoreKit.
- **Rekomendasi tanggal** memakai 3 tanggal contoh. Data Tong Shu asli perlu sumber/almanak di backend.
- **Link undangan** di pesan WhatsApp masih placeholder `[LINK UNDANGAN AM-xxx]`. Perlu halaman web undangan per tamu.
- **Check-in** memakai input kode. Scan QR dengan kamera bisa ditambah memakai `expo-camera`.
- **Sinkron antar pasangan / keluarga** belum ada; data hanya di satu HP.
- QR encoder di `src/lib/qr.ts` cukup untuk ±53 byte (kode + nama tamu). Ganti dengan library penuh kalau isinya jadi URL panjang.
