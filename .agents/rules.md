# Hard Rules & Architecture Guardrails

Aturan di bawah ini bersifat **MUTLAK** dan tidak boleh dilanggar di seluruh siklus pengembangan:

## 1. Firebase & Cloud Cost Guard (Anti-Tagihan Bengkak)
- **DILARANG** memasang real-time listener (`onSnapshot`) pada halaman pelanggan. Gunakan standar fetch (`getDoc` / REST) dengan state/local caching. `onSnapshot` hanya diizinkan pada layar Kasir/Merchant jika diperlukan.
- **WAJIB** menyimpan seluruh katalog menu dan daftar hadiah penukaran dalam **1 dokumen tunggal** (`config/catalog`), bukan dokumen terpisah per item.
- **WAJIB** membatasi query riwayat transaksi pelanggan maksimal `limit(10)` dengan pagination.

## 2. Integritas Poin, Voucher & Referral (Zero-Bug Policy)
- Pada arsitektur produksi (Fase 2+), seluruh penambahan/pengurangan poin dan pencairan komisi referral **WAJIB** dijalankan di backend (Cloud Functions) menggunakan `db.runTransaction()`, **TIDAK PERNAH** langsung dari client/frontend.
- Pencairan stamp/poin transaksi kasir dilakukan **langsung** berdasarkan member yang dipilih kasir (`member_id` / nomor WhatsApp / nama, sudah dikonfirmasi di layar kasir) melalui satu operasi atomik `processPosTransaction`. **Tidak ada QR klaim transaksi.**
- Aksi kasir (cari member, simpan transaksi, validasi voucher) hanya boleh diakses role **admin/kasir**. Voucher hadiah tetap sekali pakai (`status: 'REDEEMED'`) dan berlaku maksimal 30 hari.
- Sistem referral dibatasi maksimal **2 Tier** dan wajib menolak jika `referrer_phone === referee_phone` (anti self-referral).

## 3. Autentikasi & Integrasi Eksternal
- **DILARANG** menggunakan Firebase Phone Auth (SMS OTP) karena biaya mahal dan rawan serangan SMS pumping. Gunakan login berbasis Nomor WhatsApp melalui WhatsApp Gateway API.
- **TIDAK ADA QRIS dinamis / payment gateway / self-checkout.** Pembayaran tetap di kasir (tunai atau QRIS statis toko); Group Order dibayar di kasir oleh host.
- Pada Fase 1 (Prototipe UI), seluruh pemanggilan backend diisolasi di dalam `src/services/mockApi.ts` dengan struktur request/response yang siap ditukar ke Firebase SDK.