# Product Requirements Document (PRD) — KopiSquad

## 1. Latar Belakang & Tujuan
Kedai kopi membutuhkan sistem retensi pelanggan yang mampu meningkatkan frekuensi pembelian berulang (*repeat order*) dan mendorong promosi dari mulut ke mulut (*word-of-mouth*) tanpa membebani pelanggan untuk mengunduh aplikasi tambahan di ponsel mereka.

## 2. Target Pengguna
1. **Pelanggan Kedai Kopi:** Menginginkan proses klaim kupon di bawah 10 detik, tanpa instalasi aplikasi, dan hadiah yang relevan (kopi gratis maupun *merchandise* eksklusif).
2. **Pemilik Kedai & Kasir:** Membutuhkan sistem yang tidak memperlambat antrean saat *rush hour*, aman dari kecurangan pemindaian ganda, serta mampu melihat data pelanggan paling loyal.

## 3. Fitur Utama & Aturan Bisnis (Unit Economics)

### A. Login Tanpa Friksi (PWA + WhatsApp)
- Pelanggan mengakses Web App lewat pemindaian QR di meja/kasir.
- Registrasi dan login hanya menggunakan **Nomor WhatsApp** (verifikasi OTP/Magic Link WA), tanpa formulir panjang maupun password.

### B. Sistem Kupon Digital (Tiered Stamp & Poin Rupiah)
- **Stamp Card (10 Slot):** Setiap transaksi minimal **Rp25.000** menghasilkan **1 Stamp** (pembelian menu *signature* tertentu memberikan +1 bonus stamp). Mengumpulkan 10 stamp dapat ditukar dengan 1 minuman gratis.
- **Poin Belanja:** Setiap kelipatan belanja **Rp1.000 = 1 Poin**. Poin dapat ditukar dengan *add-on* (extra shot/pastry) maupun *merchandise* fisik (Tumbler, Tote Bag, Biji Kopi).
- **Habit Streak & Expiry:** Ngopi 3 hari berturut-turut memberikan bonus +20 poin. Poin memiliki masa berlaku **90 hari** sejak transaksi terakhir untuk menjaga *urgency* kunjungan.

### C. "Coffee Squad" (2-Tier Referral)
- Menggunakan pendekatan komunitas ("Traktir & Ditraktir"), bukan skema MLM.
- **Tier 1 (Direct Referral):** Ketika User A mengajak User B dan User B melakukan transaksi pertama minimal Rp25.000, User B mendapat voucher diskon Rp5.000 dan User A mendapat **+25 Poin**.
- **Tier 2 (Network Bonus):** Ketika User B mengajak User C bertransaksi, User A mendapat *micro-bonus* **+5 Poin**. Dibatasi maksimal 2 tingkat untuk menjaga margin HPP kedai.

### D. Group Order (Patungan Ngopi)
- Pelanggan dapat membuat tautan pesanan bersama (*Group Order*) dan membagikannya ke grup WhatsApp kantor/tongkrongan.
- Teman-teman memilih menu masing-masing lewat tautan tersebut. Pembuat tautan mendapatkan akumulasi poin dan stamp dari total nilai transaksi grup.
- Pembayaran dilakukan langsung di kasir (tunai / QRIS statis toko) — aplikasi tidak memproses pembayaran online (tanpa payment gateway, tanpa self-checkout).

### E. Validasi Kasir & Anti-Fraud
- Kasir mencari member berdasarkan **ID Member, nomor WhatsApp, atau nama**, mengonfirmasi identitas (nama + ID), lalu menyimpan transaksi. Stamp, poin, streak, dan bonus referral **langsung masuk** ke akun member dalam satu operasi atomik.
- Aksi kasir hanya dapat dilakukan oleh akun dengan role **admin/kasir**.
- Penukaran hadiah menghasilkan **kode/QR Voucher** sekali pakai yang divalidasi kasir sebelum barang diserahkan (berlaku 30 hari).
