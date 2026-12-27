# Spec: Memantapkan Prototype KopiSquad (Logika Teruji + Struktur Domain)

## Problem Statement

Prototype KopiSquad Fase 1 berfungsi sebagai demo, tetapi belum layak dipromosikan ke calon mitra kedai kopi maupun portofolio publik. Keseluruhan aturan bisnis (Stamps, Points, Habit Streak, Referral 2-tier, penukaran Reward, kedaluwarsa Voucher) sama sekali tidak diuji — satu-satunya pengaman adalah uji manual. Akibatnya, satu kesalahan hitung poin/stamp di depan calon mitra akan merusak kepercayaan yang ingin dibangun oleh prototype ini.

Kode pun tidak siap untuk disempurnakan: seluruh logika bisnis tinggal di satu berkas monolitik (>1100 baris) yang menyatukan seed data, state, localStorage, dan aturan bisnis, sehingga sulit diuji, sulit dinavigasi, dan tidak siap diwariskan ke Fase 2 (Firebase). Selain itu, kontrak data di `.agents/data_schema.md` telah melenceng dari kode yang berjalan (katalog berbeda jumlah, koleksi `groupOrders` tidak tercatat).

## Solution

Memantapkan prototype dengan dua lapis:

1. **Logika**: memecah aturan bisnis menjadi modul murni (`src/domain/*`) terpisah dari infrastruktur, dan menulis unit test (Vitest) yang menetapkan perilaku aturan bisnis secara eksplisit — termasuk memperbaiki anomali streak yang ditemukan.
2. **Kontrak**: menyinkronkan `.agents/data_schema.md` agar setia pada kode yang berjalan (kode sebagai kebenaran), sekaligus membersihkan sisa teks yang usang ("QR dinamis").

Antarmuka dan perilaku aplikasi **tidak berubah** pada iterasi ini — hanya struktur internal dan jaring pengaman test yang ditambahkan. Polish visual dilaksanakan pada iterasi terpisah di atas fondasi yang sudah teruji.

## User Stories

1. Sebagai calon mitra kedai kopi yang melihat demo, saya ingin perhitungan Stamp dan Point selalu benar sehingga saya percaya sistem ini tidak akan merugikan saya.
2. Sebagai calon mitra kedai kopi, saya ingin contoh skenario Referral (Tier 1 & Tier 2) berjalan sesaui janji bisnis sehingga saya bisa mempresentasikannya ke tim saya.
3. Sebagai pengunjung demo (portofolio publik), saya ingin tidak pernah melihat demo error atau hitungan yang berubah-ubah sehingga kesan pertama saya terhadap proyek ini profesional.
4. Sebagai dokter/penguji perangkat lunak, saya ingin aturan Habit Streak (3 hari berurutan → bonus Points) teruji untuk kasus tepi (hari sama, hari lompat, hari berturut) sehingga perilakunya dapat diprediksi.
5. Sebagai agent/developer yang menangani proyek, saya ingin aturan bisnis tersedia sebagai fungsi murni yang dapat dieksekusi tanpa `window`/localStorage sehingga mudah diuji dan dianalisis.
6. Sebagai agent/developer, saya ingin `mockApi.ts` menjadi lapisan tipis yang hanya mengurus state & persistence sehingga logika bisnis tidak tenggelam di antara kode infrastruktur.
7. Sebagai agent/developer, saya ingin test suite berjalan cepat (unit test, tanpa browser) sehingga setiap perubahan dapat diverifikasi dalam beberapa detik.
8. Sebagai agent/developer yang akan mengerjakan Fase 2, saya ingin fungsi domain yang teruji hari ini menjadi seam yang siap dipindahkan ke Cloud Functions tanpa ditulis ulang.
9. Sebagai agent/developer, saya ingin dokumen kontrak data mencerminkan kode yang benar-benar berjalan sehingga tidak ada dua sumber kebenaran yang bertentangan.
10. Sebagai agen yang membaca repo, saya ingin istilah domain (Member, Transaction, Stamp, Point, Voucher, dll.) terdefinisi konsisten sehingga komunikasi dan commit pesan tidak memakai sinonim liar.

## Implementation Decisions

### 1. Struktur modul domain murni (seam utama testing)

Aturan bisnis dipisahkan dari infrastruktur ke modul murni yang dapat diuji tanpa DOM:

- `src/domain/constants.ts` — semua konstanta bisnis dalam satu tempat: masa berlaku Points (90 hari), masa berlaku Voucher (30 hari), ambang Habit Streak (3 hari), bonus Streak (+20), bonus Referral Tier 1 (+25) & Tier 2 (+5), ambang Stamp (Rp25.000), batas riwayat (10).
- `src/domain/phones.ts` — normalisasi nomor WhatsApp (`normalizeWhatsAppPhone`) dan format tampilan.
- `src/domain/stamps.ts` — penghitungan Stamp dasar (kelipatan ambang rupiah), bonus Stamp menu, dan Points kelipatan Rp1.000.
- `src/domain/streak.ts` — penghitungan Habit Streak harian dan bonus points. **Anomali yang ditemukan** (cabang `dayDiff === 0 && streak_days === 0` di `mockApi.ts` tak tercapai) ditetapkan secara eksplisit: kunjungan kembali di hari yang sama tidak memutus streak dan tidak menambah streak.
- `src/domain/referral.ts` — penentuan kelayakan & nilai payout Referral 2-tier, dengan penolakan self-referral dan pembatasan 2 tingkat.
- `src/domain/rewards.ts` — kelayakan penukaran Reward (Stamps atau Points) dan pengurangan stok (tanpa menyentuh collection `Voucher`).
- `src/domain/vouchers.ts` — pemeriksaan kedaluwarsa, serta transisi status Voucher (`ACTIVE` → `REDEEMED`/`EXPIRED`).
- `src/domain/group-order.ts` — estimasi Stamp/Points & pembuatan Group Order.
- `src/domain/catalog.ts` — data katalog aktual (6 menu, 5 Reward) sebagai satu modul data murni.

### 2. `mockApi.ts` menjadi adapter tipis

`src/services/mockApi.ts` mempertahankan **seluruh signature API publik** yang sama (kontrak `src/types/database.ts` tidak berubah), tetapi tubuhnya menyusut menjadi: muat/tulis state (localStorage/memory), seed data dari `catalog.ts`, dan memanggil fungsi domain murni untuk seluruh komputasi. Perilaku proses (delay simulasi, validasi, dan urutan operasi) dipertahankan agar antarmuka pemanggil (komponen UI) tidak berubah.

### 3. Test runner: Vitest

Vitest dipasang sebagai test runner (environment node untuk unit test murni). Konfig fit dengan Vite yang sudah ada. Tidak memasang React Testing Library pada iterasi ini — menunggu iterasi polish UI.

### 4. Sinkronisasi kontrak data (kode sebagai kebenaran)

`.agents/data_schema.md` diperbarui agar setia pada kode yang berjalan:
- Katalog: 6 menu, 5 Reward.
- Menambah koleksi `groupOrders` beserta struktur `GroupOrderRecord`.
- Membersihkan sisa frasa "status klaim QR dinamis" pada koleksi `transactions`, konsisten dengan desain Kasir-lookup.

`src/types/database.ts` tetap menjadi kontrak tipe — tidak diubah pada iterasi ini.

### 5. GLOSSARY & ADR

`GLOSSARY.md` dibuat di root (single-context) mendokumentasikan istilah inti (Member, Transaction, Stamp, Point, Habit Streak, Reward, Voucher, Referral, Referral Network, Group Order, Catalog). ADR tidak diusulkan pada iterasi ini — keputusan yang ada (tanpa QR transaksi, kasir lookup, tanpa payment gateway) sudah terdokumentasi di `.agents/rules.md` dan bukan objek perubahan iterasi ini.

## Testing Decisions

- **Ciri test yang baik**: hanya menguji perilaku eksternal fungsi (input → output/pengecualian), bukan detail implementasi (mis. tidak menguji pemanggilan fungsi internal tertentu).
- **Modul yang diuji**: seluruh fungsi murni `src/domain/*` — khususnya:
  - `phones.ts`: normalisasi berbagai format (`08…`, `628…`, angka hanya), penolakan input kosong.
  - `stamps.ts`: batas ambang (tepat Rp25.000 → 1 Stamp), bonus menu, kombinasi keduanya; Points = floor(rupiah/1000).
  - `streak.ts`: hari sama (tidak putus/tambah), hari berturut (+1, bonus tiap kelipatan 3), hari lompat (reset ke 1), tanpa kunjungan sebelumnya (mulai 1).
  - `referral.ts`: payout Tier 1 saja, Tier 1+Tier 2, penolakan self-referral, tier2 = tier1 ditolak, batas kualifikasi ambang.
  - `rewards.ts`: kelayakan Stamps, kelayakan Points, saldo kurang (tolak), stok habis (tolak), stok terbatas berkurang.
  - `vouchers.ts`: kedaluwarsa menandai EXPIRED, status REDEEMED ditolak, kode tidak ditemukan ditolak.
  - `group-order.ts`: estimasi aggregate, pesanan kosong ditolak.
  - `catalog.ts`: katalog lengkap & immutable (6 menu, 5 Reward).
- **Prior art**: belum ada test basis; iterasi ini menetapkan pola pertama yang dipakai test-test berikutnya.
- Test diletakkan berdekatan dengan modul (`src/domain/*.test.ts`).

## Out of Scope

- Integrasi backend/Firebase (Fase 2) — hanya menyiapkan seam.
- Otentikasi WhatsApp OTP asli — tetap simulasi.
- Payment gateway / QRIS dinamis — secara keputusan desain tidak ada.
- Polish visual / UI (React Testing Library, komponen test) — iterasi terpisah setelah fondasi teruji.
- Perubahan perilaku produk, signature API, atau struktur data.

## Further Notes

- Iterasi ini **tidak mengubah tampilan maupun alur**; bukti keberhasilan: seluruh test lulus dan `npm run lint` bersih, dengan perilaku UI setara sebelum/sesudah.
- Anomali streak (baris 839 `mockApi.ts` lama) dijadikan test kasus yang mendokumentasikan perilaku yang ditetapkan, bukan sekadar menghapus cabang mati.
- Dokumen `data_schema.md`, `rules.md`, dan `AGENTS.md` diperbarui sesuai evolusi struktur (mis. jika pemecahan modul memerlukan pembaruan peta dokumentasi).