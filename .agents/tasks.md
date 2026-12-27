# Project Backlog & Execution Tasks

## Fondasi: Test Runner & Pola Pengujian (Vitest)
- [x] **T0.1 — Fondasi Test Runner Vitest:** Pasang Vitest sebagai devDependency (kompatibel Vite `^8.3.0`), tambah skrip `npm test` (`vitest run`, mode run-once), konfigurasi `test: { environment: 'node' }` pada satu sumber konfigurasi (`vite.config.ts` via `vitest/config`), dan tulis smoke test `src/services/mockApi.test.ts` (5 kasus untuk `normalizeWhatsAppPhone`, menguji perilaku eksternal tanpa mengubah logika produk).

## Fase 1: UI Prototype & Mock Engine (Google AI Studio)
- [x] **T1.1 — TypeScript Types & Mock API:** Buat `src/types/database.ts` dan `src/services/mockApi.ts` yang mematuhi `.agents/data_schema.md` (termasuk logika transaksi kasir lookup member, perhitungan streak, 2-tier referral, dan group order).
- [x] **T1.2 — App Shell & Auth Modal:** Buat layout mobile-first (`max-w-[430px]`), bottom navigation 4 tab, dan modal login cepat via Nomor WhatsApp.
- [x] **T1.3 — Tab Home (Loyalty Card):** Tampilkan grid 10 stamp digital, saldo poin & tanggal kedaluwarsa, indikator streak harian, kartu ID Member besar untuk ditunjukkan ke kasir, dan 5 riwayat transaksi terakhir.
- [x] **T1.4 — Tab Rewards & My Vouchers:** Tampilkan katalog penukaran hadiah (filter Minuman & Merchandise) serta daftar voucher aktif milik user lengkap dengan tampilan QR Code siap tukar.
- [x] **T1.5 — Tab Coffee Squad (Referral & Group Order):** Tampilkan kode referral & tombol salin link ajak teman, statistik komisi Tier 1 & Tier 2, serta fitur pembuat link "Group Order" (patungan beli kopi).
- [x] **T1.6 — Tab Kasir Simulator (Merchant Demo):** Tampilkan POS mini dengan pencarian member (ID Member / no WA / nama), input menu, tombol simpan transaksi yang langsung mengkredit stamp/poin/streak/referral, dan validator penukaran voucher pelanggan.

- [x] **T1.7 — Migrasi ke Kasir Member Lookup (Tanpa QR Transaksi & Tanpa QRIS):** Tambah `member_id` di profil, `searchCustomers` & `processPosTransaction` di mock API, hapus `ScanQRModal`/QR transaksi, ubah HomeTab (kartu ID Member) dan KasirTab (cari member → input pesanan → poin langsung masuk). Update seluruh dokumen (rules, data_schema, design, PRD, USER_FLOWS).

## Fase 2: Firebase Integration (Local Terminal CLI)
- [ ] **T2.1 — Firebase Setup:** Inisialisasi Firebase SDK, konfigurasi `.env`, dan deploy `firestore.rules` serta `firestore.indexes.json`.
- [ ] **T2.2 — Ganti Mock API ke Firestore:** Hubungkan pembacaan `config/catalog` (1 document read + local cache) dan profil `users/{phone}`.
- [ ] **T2.3 — WhatsApp OTP Auth:** Integrasi endpoint login OTP via WhatsApp Gateway API dan Custom Token Firebase Auth.

## Fase 3: Production Backend & Payment (Local Terminal CLI)
- [ ] **T3.1 — Cloud Functions Referral Ledger:** Implementasi `processPosTransaction` dan `redeemReward` menggunakan `db.runTransaction()`.
- [x] **T3.2 — Tanpa QRIS & Tanpa Self-Checkout (Keputusan Desain):** Pembayaran tetap di kasir (tunai / QRIS statis toko); Group Order dibayar di kasir oleh host. Tidak ada payment gateway/webhook di roadmap.
- [ ] **T3.3 — Automated Win-Back Scheduler:** Cloud Scheduler harian untuk notifikasi WhatsApp otomatis pada pelanggan tidak aktif >21 hari dan pengingat poin hampir hangus.