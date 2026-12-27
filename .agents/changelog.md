# Changelog

## [Unreleased] - 2026-12-27 — T7: Konsolidasi Konstanta Domain & Sinkronisasi Kontrak Data (#8)
### Added
- `src/domain/constants.ts`: **satu sumber kebenaran** untuk 12 konstanta bisnis — `POINTS_RUPIAH_STEP` (1.000), `STREAK_BONUS_THRESHOLD` (3) & `STREAK_BONUS_POINTS` (20), `TIER1_REFERRAL_BONUS` (25) & `TIER2_REFERRAL_BONUS` (5), `VOUCHER_EXPIRY_DAYS` (30), `UNLIMITED_REWARD_STOCK` (999), `GROUP_ORDER_EXPIRY_MINUTES` (60) & `GROUP_ORDER_DEFAULT_ORIGIN`, `POINTS_EXPIRY_DAYS` (90), `MAX_TRANSACTION_HISTORY_LIMIT` (10). Nilai dipertahankan persis dari mockApi/rules; modul domain mengimpor dari sini dan tetap re-export nama publiknya agar API & test yang ada tidak berubah.
- `.agents/data_schema.md`: koleksi **`groupOrders/{group_id}`** dicatat (bidang akurat dari `GroupOrderRecord`, estimasi Stamp/Point, status `OPEN`, kedaluwarsa 60 menit).

### Changed
- `src/domain/group-order.ts`: estimasi Stamp/Point **mendelegasikan ke `calcStampsEarned`/`calcPointsEarned`** dari `stamps.ts` — menghilangkan duplikasi rumus & konstanta (`GROUP_ORDER_POINT_DIVISOR_IDR` dihapus); masih di-re-export sebagai `estimateGroupOrderStamps`/`estimateGroupOrderPoints` agar API stabil.
- `src/services/mockApi.ts`: konstanta lokal duplikat diangkat ke `constants.ts`; fallback origin Group Order memakai `GROUP_ORDER_DEFAULT_ORIGIN` domain; blok kedaluwarsa voucher yang digandakan di `getAllActiveVouchers` & `getUserVouchers` diekstrak ke helper `expireVouchersInPlace`. Signature publik **identik** (terverifikasi diff ekspor).
- `.agents/data_schema.md`: katalog disinkronkan ke kode yang berjalan — **6 menu** (`MN-01`…`MN-06`) & **5 Reward** (`RWD-01`…`RWD-05`, stok `999` tak-terbatas, `15`/`25` terbatas) persis `catalog.ts`; frasa usang "status klaim QR dinamis" pada `transactions` dibersihkan; penomoran seksi disesuaikan.
- `src/domain/stamps.ts`, `streak.ts`, `referral.ts`, `rewards.ts`, `vouchers.ts`: konstanta bisnis diimpor dari `constants.ts` (re-export publik dipertahankan; perilaku & nilai tidak berubah).

### Test
- Jumlah tetap sama (98 lulus di 8 berkas) — konsolidasi murni mekanis, tidak mengubah semantik; lint (`tsc --noEmit`) bersih; build produksi sukses; ekspor publik mockApi terverifikasi identik.

## [Unreleased] - 2026-12-27 — Modul Domain Murni (Fase T2–T6)
### Added
- `src/domain/phones.ts`: fungsi murni `normalizeWhatsAppPhone` (awalan `0`/`8` → `62`, karakter non-digit dihapus, input kosong → `''`) dan `formatWhatsAppDisplay` (`+62 xxx-xxxx-xxxx`), dapat dieksekusi tanpa window/localStorage.
- `src/domain/stamps.ts`: `calcBaseStamps` (floor(rupiah/ambang)), `calcStampsEarned` (stamp dasar + bonus menu), dan `calcPointsEarned` (floor(rupiah/1.000)); konstanta langkah poin bersifat lokal modul (konsolidasi ke `constants.ts` dijadwalkan pada ticket penutup T7).
- `src/domain/streak.ts`: modul murni penghitung **Habit Streak** harian dan bonus Point; konstanta bisnis `STREAK_BONUS_THRESHOLD = 3` dan `STREAK_BONUS_POINTS = 20` (nilai dipertahankan persis dari `mockApi.ts`), diletakkan di modul (tanpa `constants.ts` bersama).
- `src/domain/referral.ts`: modul domain murni `computeReferralPayout` yang memutuskan kelayakan & nilai payout **Points Referral** (Referral Network 2 tingkat) — anti self-referral, pembatasan maksimal 2 tingkat (Tier 2 wajib berbeda dari Tier 1 maupun pembeli), penghormatan ambang rupiah (di bawah ambang tanpa payout), dan penanganan aman referrer yang sudah tidak ada di data (tanpa error). Konstanta `TIER1_REFERRAL_BONUS` (+25) dan `TIER2_REFERRAL_BONUS` (+5) berada di modul ini (nilai persis dari `mockApi.ts`).
- `src/domain/rewards.ts` — modul murni kelayakan penukaran Reward: `checkRewardEligibility` (Reward ditemukan → stok tersedia → saldo Stamp/Point cukup, urutan & pesan persis `redeemReward`), `computeStockAfterRedemption` (stok terbatas berkurang 1; nilai 999 tak-terbatas tidak berkurang; stok habis tidak menjadi negatif), dan `applyRewardRedemption` (pemotongan saldo + pembaruan stok). Konstanta `UNLIMITED_REWARD_STOCK = 999` berada di modul ini.
- `src/domain/vouchers.ts` — modul murni siklus hidup Voucher: `applyVoucherExpiry` (transisi `ACTIVE → EXPIRED`), `validateVoucherRedemption` (kode kosong / tidak ditemukan / `REDEEMED` sekali pakai / kedaluwarsa — urutan & pesan persis `redeemVoucherAtPos`), `redeemVoucher` (transisi `ACTIVE → REDEEMED` + `redeemed_at`), `voucherExpiresAt`, serta konstanta `VOUCHER_EXPIRY_DAYS = 30`.
- `src/domain/group-order.ts`: logika murni pembuatan **Group Order** sebagai seam siap Fase 2 — estimasi Stamp = `floor(total/ambang)` + bonus (ambang dibaca dari katalog), estimasi Point = `floor(total/1000)`, validasi (tanpa item valid ditolak, item menu tak dikenal ditolak, **host** tidak ditemukan ditolak), build **share link** berisi `group_id` + `referral_code` host, kedaluwarsa 60 menit. Perilaku dipertahankan PERSIS dari `createGroupOrder` mockApi lama.
- `src/domain/catalog.ts`: data katalog **aktual** yang dijalankan kode sebagai satu sumber kebenaran — 6 menu (`MN-01`…`MN-06`) dan 5 `Reward` (`RWD-01`…`RWD-05`), ambang stamp Rp25.000, di-*deep-freeze* penuh agar tak termutasi konsumen.
- Unit test berdekatan dengan modul: `phones.test.ts`, `stamps.test.ts` (batas ambang tepat Rp25.000, bonus menu, kombinasi, pembulatan floor, format tampilan), `streak.test.ts` (13 kasus: hari sama tidak bertambah/tidak terputus/tidak bonus, hari berturut +1 dengan bonus tiap kelipatan 3, hari lompat reset ke 1, tanpa kunjungan mulai 1, batas ambang hari ke-3/ke-6), `referral.test.ts` (11 kasus: payout Tier 1 saja, Tier 1 + Tier 2, penolakan self-referral/tier2=tier1/tier2=pembeli, batas kualifikasi ambang, referrer hilang aman), `rewards.test.ts` (12 kasus: kelayakan Stamps/Points cukup & kurang, stok habis/terbatas/tak-terbatas) & `vouchers.test.ts` (14 kasus: kedaluwarsa, penolakan REDEEMED, kode kosong/tidak ditemukan, transisi status), `group-order.test.ts` (16 kasus) & `catalog.test.ts` (8 kasus: estimasi, penolakan jalur invalid, kelengkapan katalog, immutabilitas).

### Changed
- `src/services/mockApi.ts`: mendelegasikan komputasi ke modul domain — re-export `normalizeWhatsAppPhone`/`formatWhatsAppDisplay` dari `phones.ts`, pemakaian `calcStampsEarned`/`calcPointsEarned` di `processPosTransaction`, perhitungan streak didelegasikan ke `calcStreakUpdate`, komputasi payout referral 2-tier didelegasikan ke `computeReferralPayout`, `redeemReward` mendelegasikan kelayakan & pengurangan stok ke `checkRewardEligibility`/`applyRewardRedemption`, `redeemVoucherAtPos`/`getAllActiveVouchers`/`getUserVouchers` mendelegasikan kedaluwarsa & transisi status ke `applyVoucherExpiry`/`validateVoucherRedemption`/`redeemVoucher` (masa berlaku via `voucherExpiresAt`), seed `config/catalog` dibaca dari `CATALOG` domain, dan `createGroupOrder` mendelegasikan ke `createGroupOrderDomain`. Signature API publik dan perilaku proses tidak berubah (UI tidak disentuh). Konstanta lokal `STREAK_BONUS_*`/`TIER1|TIER2_REFERRAL_BONUS`/`VOUCHER_EXPIRY_DAYS` serta helper `daysBetweenDateStrings` dihapus — satu sumber kebenaran di modul domain; cabang mati `dayDiff === 0 && streak_days === 0` dibuang dan perilaku hari-sama didokumentasikan lewat test.

### Removed
- `src/services/mockApi.test.ts`: 5 kasus `normalizeWhatsAppPhone` dari T0.1 dipindah ke `src/domain/phones.test.ts` agar test berdekatan dengan modul (tanpa duplikasi).

## [Unreleased] - 2026-12-27 — T0.1: Fondasi Test Runner Vitest (#2)
### Added
- Vitest `5.1.2` sebagai devDependency (kompatibel dengan Vite `^8.3.0` yang terpasang), dikunci melalui `bun.lock` (satu-satunya lockfile repo yang dipertahankan; tanpa `package-lock.json` baru).
- Script `test` (`vitest run`, mode run-once, tanpa watch) pada `package.json`.
- Konfigurasi `test: { environment: 'node' }` di `vite.config.ts` — satu sumber konfigurasi dengan Vite, tanpa berkas konfigurasi duplikat (`defineConfig` dialihkan ke `vitest/config`).
- Smoke test `src/services/mockApi.test.ts`: 5 kasus untuk helper murni `normalizeWhatsAppPhone` (fungsi yang sudah ada, tanpa logika baru).

## [0.5.0] - 2026-12-18 — Kasir Member Lookup: Poin Langsung Masuk, Tanpa QR Transaksi & Tanpa QRIS
### Added
- `member_id` (kode pendek, misal `KS-7890`) pada profil pelanggan (`users/{phone}`), dibuat otomatis unik saat registrasi.
- `searchCustomers(query)` di mock API: cari member berdasarkan ID Member, nomor WhatsApp, atau nama (maks. 8 hasil, hanya untuk admin/kasir).
- `processPosTransaction({phone, items})`: kasir pilih member → input pesanan → simpan; stamp, poin, streak harian, expiry 90 hari, dan payout referral 2-tier langsung terupdate atomik dalam satu langkah.
- Kartu **ID Member** besar di HomeTab untuk ditunjukkan/dibacakan ke kasir.

### Changed
- `KasirTab`: mengganti alur QR transaksi dinamis menjadi pencarian member + mini POS + tombol simpan transaksi; menampilkan saldo terbaru, bonus streak & payout referral; riwayat transaksi kasir menampilkan nama member.
- `HomeTab`: menghapus tombol "Scan QR Klaim" dan modal ScanQRModal; teks guest/empty state diarahkan ke ID Member.
- `App.tsx`, `WhatsAppLoginModal`, `AdminDashboardTab`: menyesuaikan props & copy (tanpa QR Dinamis).
- `docs/PRD.md`, `docs/USER_FLOWS.md`, `.agents/rules.md`, `.agents/data_schema.md`, `.agents/design.md`, `.agents/tasks.md`: alur kasir lookup member, tanpa QR transaksi, tanpa QRIS dinamis/payment gateway/self-checkout (pembayaran tetap di kasir).
- `STORAGE_KEY` mock dinaikkan ke `kopisquad_mock_db_v3` (seed skema baru).

### Removed
- `src/components/ScanQRModal.tsx`, fungsi `createPosTransaction` & `claimTransactionQR`, tipe `ClaimTransactionQR*`/`CreatePosTransaction*`.

## [0.4.1] - 2026-12-17 — Dual POV Prototipe: Akun Pelanggan & Admin
### Added
- `src/components/AdminDashboardTab.tsx`: Halaman profil **Admin** (tertulis jelas `Peran: Admin`) lengkap dengan ringkasan kedai, daftar pelanggan loyal dari koleksi `users`, dan ringkasan dokumen tunggal `config/catalog`.
- Switcher 1-ketuk **POV Pelanggan** / **POV Admin** di bawah header agar pengguna dapat membandingkan kedua sudut pandang antarmuka secara instan.

### Changed
- `.agents/data_schema.md`, `src/types/database.ts`, `src/services/mockApi.ts`: Menambahkan field `role: 'customer' | 'admin'` pada `users/{phone}` dan menyediakan dua akun prototipe utama bernama **Pelanggan** (`role: 'customer'`) dan **Admin** (`role: 'admin'`).
- `src/App.tsx`, `src/components/BottomNav.tsx`, `src/components/HomeTab.tsx`, `src/components/KasirTab.tsx`, `src/components/WhatsAppLoginModal.tsx`: Memisahkan navigasi dan tampilan UI berdasarkan peran — Pelanggan melihat `Home`, `Rewards`, `Squad` dengan label profil `Peran: Pelanggan`, sedangkan Admin melihat `Kasir POS`, `Validasi`, dan `Admin` dengan label profil `Peran: Admin`.

## [0.4.0] - 2026-12-17 — T1.5 & T1.6: Tab Coffee Squad & Kasir Simulator (Fase 1 Selesai)
### Added
- `src/components/SquadTab.tsx`: Tab Coffee Squad dengan kartu kode referral, tombol salin kode & tautan ajakan WhatsApp, statistik komisi 2-tier (Tier 1 +25 pts, Tier 2 +5 pts, total komisi), serta pembuat tautan **Group Order** (patungan ngopi) lengkap dengan estimasi stamp/poin host dan daftar link aktif.
- `src/components/KasirTab.tsx`: Tab Kasir Simulator (Merchant Demo) dengan mode **POS & QR Dinamis** (pemilih menu dari `config/catalog`, generator QR transaksi kedaluwarsa 15 menit berlatar putih `#FFFFFF`, hitungan mundur live, tombol **"Simulasikan Pelanggan Scan"** dengan rincian update ledger/streak/referral) serta mode **Validasi Voucher** pelanggan (`redeemVoucherAtPos` + pengisi kode uji cepat).

### Changed
- `src/App.tsx`: Menghubungkan keempat tab utama (`Home`, `Rewards`, `Squad`, `Kasir`) dan state `groupOrders` sehingga seluruh prototipe Fase 1 beroperasi penuh end-to-end.

## [0.3.0] - 2026-12-17 — T1.3 & T1.4: Tab Home (Loyalty Card) & Tab Rewards / My Vouchers
### Added
- `src/components/HomeTab.tsx`: Kartu Member Digital lengkap dengan grid 10 stamp (5x2), saldo poin & tanggal kedaluwarsa (`tabular-nums`), indikator habit streak harian 3-hari (+20 poin), tombol utama "Scan QR Klaim", ringkasan voucher & sisa masa poin, serta 5 riwayat transaksi terakhir.
- `src/components/ScanQRModal.tsx`: Modal pemindaian & input token QR transaksi dengan hitungan mundur kedaluwarsa 15 menit secara live, tombol simulasi scan 1-ketuk untuk QR aktif dari kasir, generator QR contoh bila kosong, serta kartu konfirmasi rincian stamp, poin, bonus streak, dan payout referral 2-tier.
- `src/components/RewardsTab.tsx`: Tab Rewards & My Vouchers dengan switcher Katalog Hadiah / Voucher Saya, filter kategori (Semua, Minuman, Merchandise), alur penukaran hadiah terhubung ke `redeemReward`, serta daftar voucher aktif dan riwayat voucher.
- `src/components/VoucherQRModal.tsx` & `src/components/QrCodeMatrix.tsx`: Modal QR Voucher kontras tinggi di atas kanvas putih murni (`#FFFFFF`) dengan padding 20px sesuai `.agents/design.md` dan tombol salin kode voucher untuk kasir.

### Changed
- `src/App.tsx`: Menghubungkan tab `Home` dan `Rewards` ke komponen penuh dengan sinkronisasi data otomatis setelah klaim QR atau penukaran hadiah.

## [0.2.0] - 2026-11-24 — T1.1 & T1.2: Data Contracts, Mock API Engine & Mobile-First App Shell
### Added
- `src/types/database.ts`: Interface TypeScript lengkap yang 100% sinkron dengan `.agents/data_schema.md` (`users/{phone}`, `transactions/{tx_id}`, `vouchers/{voucher_id}`, dokumen tunggal `config/catalog`, Group Order, dan kontrak request/response API).
- `src/services/mockApi.ts`: Engine simulasi persisten (`localStorage`) dengan seed data realistis dan fungsi async `loginWithWhatsApp` (anti self-referral & welcome voucher), `createPosTransaction` (QR dinamis 15 menit), `claimTransactionQR` (single-use, streak 3 hari +20 poin, expiry 90 hari, bonus referral 2-tier +25/+5 poin), `redeemReward`, `redeemVoucherAtPos`, dan `createGroupOrder`.
- `src/components/BottomNav.tsx`: Navigasi bawah mobile-first (`sticky bottom-0`, tinggi `64px`) berisi 4 tab (`Home`, `Rewards`, `Squad`, `Kasir`) dengan badge jumlah voucher aktif.
- `src/components/WhatsAppLoginModal.tsx`: Modal login cepat tanpa password via Nomor WhatsApp (dengan normalisasi `628...`, opsional nama & kode referral untuk member baru, serta switcher akun demo cepat).

### Changed
- `src/App.tsx`: Dibangun ulang menjadi App Shell Mobile-First (`max-w-[430px]`) bertema Warm Specialty Coffee (`#FAF7F2` & `#2C1810`) lengkap dengan header Espresso Dark, tombol Install PWA, tombol sesi WhatsApp, dan pratinjau data live untuk keempat tab.
- `src/index.css`, `index.html`, `vite.config.ts`, `src/components/PWAInstallButton.tsx`: Diselaraskan dengan token warna `#FAF7F2`, `#2C1810`, `#D97706`, dan `#15803D` sesuai `.agents/design.md`.

## [0.1.0] - 2026-11-24 — Project Initialization
### Added
- Struktur dokumentasi agen (`AGENTS.md`, `.agents/boot.md`, `.agents/wrap_up.md`, `.agents/rules.md`, `.agents/design.md`, `.agents/data_schema.md`, `.agents/tasks.md`).
- Dokumentasi produk dan diagram alur (`docs/PRD.md`, `docs/USER_FLOWS.md`).
- Boilerplate proyek React + Vite + Tailwind CSS + Lucide React.