# Agent Wrap-Up Sequence (Penutupan Sesi)

Sebelum mengakhiri sesi atau meminta tinjauan pengguna, wajib selesaikan checklist berikut:

1. **Verifikasi Kompilasi & Error:** Pastikan tidak ada error TypeScript, broken import, atau peringatan lint pada kode yang baru dibuat.
2. **Cek Konsistensi Skema:** Pastikan setiap perubahan pada state atau mock API tetap mematuhi `.agents/data_schema.md`.
3. **Update Backlog:** Buka `.agents/tasks.md` dan ubah status task yang telah selesai dari `[ ]` menjadi `[x]`.
4. **Catat Changelog:** Tambahkan entri baru di bagian atas `.agents/changelog.md` berisi tanggal/sesi, daftar file yang dibuat/diubah, dan ringkasan fungsionalitas.
5. **Laporan Singkat:** Berikan ringkasan apa yang sudah selesai dan rekomendasikan task berikutnya dari `tasks.md`.