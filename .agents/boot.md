# Agent Boot Sequence (Inisialisasi Sesi)

Sebelum menulis atau mengubah satu baris kode pun, wajib jalankan langkah berikut secara berurutan:

1. **Cek Status Pekerjaan:** Baca `.agents/tasks.md` dan identifikasi **maksimal 1–2 task** berstatus `[ ]` (belum selesai) pada fase aktif saat ini.
2. **Verifikasi Kontrak Data:** Baca `.agents/data_schema.md` untuk memastikan nama koleksi, atribut JSON, dan tipe data TypeScript yang akan digunakan 100% identik.
3. **Ingat Guardrails:** Tinjau `.agents/rules.md` dan `.agents/design.md` agar implementasi tidak melanggar batas biaya Firebase maupun standar tampilan Mobile-First.
4. **Deklarasi Rencana:** Sampaikan rencana kerja singkat (maksimal 5 poin) sebelum mulai mengeksekusi perubahan file.