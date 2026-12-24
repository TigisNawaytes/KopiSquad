# Design System & Mobile-First UX Guidelines

## 1. Prinsip Utama
Aplikasi ini digunakan oleh pelanggan kedai kopi sambil berdiri di depan kasir atau sedang berjalan. UI harus **instan terbaca dalam 2 detik**, kontras tinggi, dan nyaman dioperasikan dengan satu tangan (jempol).

## 2. Viewport & Layout Container
- **Mobile-First Frame:** Di layar desktop (`md:` ke atas), bungkus seluruh aplikasi di dalam container terpusat `max-w-[430px] min-h-screen mx-auto shadow-2xl border-x border-stone-200 bg-[#FAF7F2]` agar menyerupai layar ponsel secara presisi.
- **Bottom Navigation Bar:** Navigasi utama menempel di bawah (`sticky bottom-0`) dengan tinggi `64px`, berisi 4 tab: `Home`, `Rewards`, `Squad`, dan `Kasir`.
- **Touch Target:** Semua tombol interaktif dan kartu yang dapat diklik wajib memiliki tinggi minimal `44px`.

## 3. Palet Warna (Warm Specialty Coffee Theme)
- **Background Utama:** Warm Cream (`#FAF7F2`) — nyaman di mata, tidak menyilaukan saat layar menampilkan QR Code.
- **Surface / Kartu:** Pure White (`#FFFFFF`) dengan border halus (`#E7E5E4` / `stone-200`) dan `rounded-2xl`.
- **Primary Brand (Espresso Dark):** `#2C1810` — digunakan untuk header, kartu member utama, dan tombol sekunder.
- **Primary Accent (Caramel Amber):** `#D97706` (`amber-600`) — digunakan untuk tombol aksi utama (CTA), progress bar stamp, dan badge aktif.
- **Secondary Accent (Matcha/Success):** `#15803D` (`green-700`) — digunakan untuk indikator poin masuk, status voucher siap pakai, dan transaksi sukses.
- **Text Primary:** `#1C1917` (`stone-900`) | **Text Muted:** `#78716C` (`stone-500`).

## 4. Tipografi & Komponen (Gaya shadcn/ui)
- **Font:** Sans-serif bersih (`Inter` / system-ui). Gunakan `tabular-nums` untuk semua angka poin, saldo rupiah, dan hitungan mundur (*countdown*) kedaluwarsa QR.
- **Kartu Member Digital (Hero Card):** Tampilkan nama/nomor WA pelanggan, **ID Member** (misal `KS-7890`) besar & kontras untuk dibacakan/tunjukkan ke kasir, visualisasi slot stamp (grid 5x2), dan indikator *Streak* harian.
- **QR Code Display (khusus Voucher):** Tampilan QR Voucher pelanggan wajib memiliki latar belakang putih bersih (`#FFFFFF`) dengan padding minimal `16px` agar mudah dipindai. QR transaksi kasir tidak digunakan lagi (kasir lookup ID member).