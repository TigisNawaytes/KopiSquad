# KopiSquad — Loyalty, Referral 2-Tier & Group Order untuk Kedai Kopi

Progressive Web App (PWA) mobile-first untuk retensi pelanggan kedai kopi — bisa dibuka dari browser HP tanpa install aplikasi.

**Demo Prototype:** https://tigisnawaytes.github.io/KopiSquad/

## Fitur Utama (Prototype Fase 1)
- **Login via Nomor WhatsApp** — tanpa password; pelanggan dapat **ID Member** unik (mis. `KS-7890`) yang ditunjukkan ke kasir.
- **Stamp & Poin Belanja** — setiap belanja Rp25.000 dapat 1 stamp (+bonus stamp menu tertentu); setiap Rp1.000 = 1 poin. Tukar stamp/poin dengan hadiah.
- **Habit Streak** — ngopi 3 hari berturut-turut otomatis dapat bonus +20 poin. Poin berlaku 90 hari sejak transaksi terakhir.
- **Coffee Squad (Referral 2-Tier)** — ajak teman lewat kode referral: Tier 1 +25 poin, Tier 2 +5 poin saat teman belanja ≥ Rp25.000. Anti self-referral, maksimal 2 tingkat.
- **Group Order (Patungan Ngopi)** — buat link pesanan bersama; host mendapat akumulasi stamp & poin dari total grup. Pembayaran tetap di kasir (tanpa payment gateway/QRIS dinamis).
- **Kasir POS (POV Admin)** — cari member by ID Member / nomor WhatsApp / nama → input pesanan → simpan; stamp, poin, streak & bonus referral langsung masuk ke akun member.
- **Validasi Voucher** — pelanggan menukar hadiah di app dan mendapat kode/QR voucher yang divalidasi kasir (sekali pakai, berlaku 30 hari).
- **PWA** — dapat dipasang ke home screen HP (install prompt + service worker).

## Cara Mencoba Demo
1. Buka https://tigisnawaytes.github.io/KopiSquad/
2. Gunakan switcher **POV Pelanggan / POV Admin** di bagian atas.
3. **POV Pelanggan:** lihat kartu ID Member (`KS-7890`), stamp, poin, streak, Rewards, dan Coffee Squad.
4. **POV Admin → Kasir POS:** cari `KS-7890` (atau ketik `Pelanggan`/`0812`), pilih menu, lalu klik **Simpan & Update Poin**.
5. Balik ke **POV Pelanggan** untuk melihat stamp/poin yang sudah bertambah.

## Status Prototype
- **Fase 1 (selesai):** UI prototype & mock engine — data tersimpan di `localStorage` browser (belum ada backend). Login WhatsApp masih simulasi (belum OTP asli).
- **Fase 2 (rencana):** integrasi Firebase (Hosting, Firestore, Cloud Functions) + WhatsApp OTP Gateway.
- **Fase 3 (rencana):** backend produksi (transaksi atomik Cloud Functions) & scheduler notifikasi win-back.

## Tech Stack
React 19 · Vite 8 · TypeScript · Tailwind CSS 4 · Lucide React · PWA (vite-plugin-pwa)

## Pengembangan Lokal
```bash
npm install --legacy-peer-deps
npm run dev       # http://localhost:3000
npm run lint      # tsc --noEmit
npm run build     # build produksi (base '/' untuk lokal)
```

Deploy ke GitHub Pages berjalan otomatis via GitHub Actions (`.github/workflows/deploy.yml`) setiap push ke `main` — base path `/KopiSquad/`.

## Dokumentasi
- `docs/PRD.md` — product requirements & aturan bisnis
- `docs/USER_FLOWS.md` — alur sistem
- `.agents/` — aturan kerja agen, skema data (`data_schema.md`), desain (`design.md`), backlog (`tasks.md`), changelog (`changelog.md`)
