# Project: KopiSquad — Web App Loyalty, 2-Tier Referral & Group Order

## Ringkasan Proyek
Aplikasi Progressive Web App (PWA) berbasis mobile-first untuk retensi pelanggan kedai kopi tanpa perlu instalasi aplikasi native. Menggabungkan sistem kupon digital (Tiered Stamp), referral 2 tingkat ("Coffee Squad"), dan patungan beli kopi ("Group Order").

## Tech Stack
- **Frontend:** React, Vite, TypeScript, Tailwind CSS, Lucide React (Gaya komponen: shadcn/ui)
- **Backend & Database (Target Fase 2–3):** Firebase Hosting, Cloud Firestore, Cloud Functions (Gen 2 / TypeScript)
- **Integrations:** WhatsApp Gateway API (OTP & Notifikasi), Midtrans/Xendit (QRIS Dinamis)

## Workflow Wajib Agen (Setiap Sesi)
1. **Mulai Sesi (`Boot`):** Baca `.agents/boot.md`, periksa `.agents/tasks.md` untuk memilih 1 atomic task, dan tinjau `.agents/rules.md`.
2. **Eksekusi Kode:**
   - Semua struktur data WAJIB mengikuti kontrak di `.agents/data_schema.md`.
   - Semua komponen UI WAJIB mengikuti panduan visual dan ergonomi di `.agents/design.md`.
3. **Tutup Sesi (`Wrap Up`):** Jalankan checklist di `.agents/wrap_up.md` (verifikasi build, centang `tasks.md`, dan tulis ringkasan di `changelog.md`).

## Peta Dokumentasi
- **Spesifikasi Produk & Unit Economics:** `docs/PRD.md`
- **Diagram Alur Sistem:** `docs/USER_FLOWS.md`
- **Kontrak Skema Database:** `.agents/data_schema.md`
- **Panduan UI/UX & Palet Warna:** `.agents/design.md`
- **Aturan Keras & Biaya Server:** `.agents/rules.md`

## Agent skills

### Issue tracker

Issues, specs, dan tickets repo ini hidup di GitHub Issues via `gh` CLI. Lihat `docs/agents/issue-tracker.md`.

### Triage labels

Lima peran triase kanonis dipetakan ke label: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Lihat `docs/agents/triage-labels.md`.

### Domain docs

Single-context: satu `GLOSSARY.md` di root + `docs/adr/` untuk keputusan. Lihat `docs/agents/domain.md`.
