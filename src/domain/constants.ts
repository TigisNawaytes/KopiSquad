/**
 * Konstanta bisnis domain — satu sumber kebenaran.
 *
 * Seluruh angka aturan (bukan data katalog) dikonsolidasikan di sini agar
 * modul domain tidak menyimpan salinan lokal yang bisa menyimpang. Nilai
 * dipertahankan persis dari implementasi awal `src/services/mockApi.ts`
 * dan dokumen aturan (`.agents/rules.md`, `docs/PRD.md`, `GLOSSARY.md`).
 */

/** Setiap kelipatan Rp1.000 nilai belanja menghasilkan 1 Point. */
export const POINTS_RUPIAH_STEP = 1000;

/** Ambang hari kunjungan berurutan agar Habit Streak memberikan bonus. */
export const STREAK_BONUS_THRESHOLD = 3;

/** Besar bonus Point yang diberikan saat streak mencapai kelipatan ambang. */
export const STREAK_BONUS_POINTS = 20;

/** Bonus Points Referral Tier 1 (referrer langsung). */
export const TIER1_REFERRAL_BONUS = 25;

/** Bonus Points Referral Tier 2 (referrer tidak langsung). */
export const TIER2_REFERRAL_BONUS = 5;

/** Masa berlaku voucher sejak dibuat (hari). */
export const VOUCHER_EXPIRY_DAYS = 30;

/** Stok tak-terbatas: nilai konvensi katalog yang tidak pernah berkurang. */
export const UNLIMITED_REWARD_STOCK = 999;

/** Masa berlaku tautan Group Order (menit). */
export const GROUP_ORDER_EXPIRY_MINUTES = 60;

/** Origin tautan saat berjalan di luar browser (fallback). */
export const GROUP_ORDER_DEFAULT_ORIGIN = 'https://kopisquad.app';

/** Masa berlaku Point sebelum hangus (hari), direset setiap transaksi. */
export const POINTS_EXPIRY_DAYS = 90;

/** Batas maksimal riwayat transaksi yang boleh diminta pencarian/pembacaan. */
export const MAX_TRANSACTION_HISTORY_LIMIT = 10;