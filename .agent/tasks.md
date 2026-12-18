# Project Backlog & Execution Tasks

## Fase 1: UI Prototype & Mock Engine (Google AI Studio)
- [x] **T1.1 — TypeScript Types & Mock API:** Buat `src/types/database.ts` dan `src/services/mockApi.ts` yang mematuhi `.agent/data_schema.md` (termasuk logika simulasi klaim QR, perhitungan streak, 2-tier referral, dan group order).
- [x] **T1.2 — App Shell & Auth Modal:** Buat layout mobile-first (`max-w-[430px]`), bottom navigation 4 tab, dan modal login cepat via Nomor WhatsApp.
- [x] **T1.3 — Tab Home (Loyalty Card):** Tampilkan grid 10 stamp digital, saldo poin & tanggal kedaluwarsa, indikator streak harian, tombol "Scan QR Klaim" (dengan input/simulasi scan token QR), dan 5 riwayat transaksi terakhir.
- [x] **T1.4 — Tab Rewards & My Vouchers:** Tampilkan katalog penukaran hadiah (filter Minuman & Merchandise) serta daftar voucher aktif milik user lengkap dengan tampilan QR Code siap tukar.
- [x] **T1.5 — Tab Coffee Squad (Referral & Group Order):** Tampilkan kode referral & tombol salin link ajak teman, statistik komisi Tier 1 & Tier 2, serta fitur pembuat link "Group Order" (patungan beli kopi).
- [x] **T1.6 — Tab Kasir Simulator (Merchant Demo):** Tampilkan POS mini untuk memilih menu, men-generate QR Code transaksi dinamis, tombol uji coba "Simulasikan Pelanggan Scan", dan validator penukaran voucher pelanggan.

## Fase 2: Firebase Integration (Local Terminal CLI)
- [ ] **T2.1 — Firebase Setup:** Inisialisasi Firebase SDK, konfigurasi `.env`, dan deploy `firestore.rules` serta `firestore.indexes.json`.
- [ ] **T2.2 — Ganti Mock API ke Firestore:** Hubungkan pembacaan `config/catalog` (1 document read + local cache) dan profil `users/{phone}`.
- [ ] **T2.3 — WhatsApp OTP Auth:** Integrasi endpoint login OTP via WhatsApp Gateway API dan Custom Token Firebase Auth.

## Fase 3: Production Backend & Payment (Local Terminal CLI)
- [ ] **T3.1 — Cloud Functions Referral Ledger:** Implementasi `claimTransactionQR` dan `redeemReward` menggunakan `db.runTransaction()`.
- [ ] **T3.2 — QRIS Dinamis & Webhook:** Integrasi Midtrans/Xendit untuk pembayaran Group Order dan self-checkout dengan pencairan poin otomatis saat settlement.
- [ ] **T3.3 — Automated Win-Back Scheduler:** Cloud Scheduler harian untuk notifikasi WhatsApp otomatis pada pelanggan tidak aktif >21 hari dan pengingat poin hampir hangus.