/**
 * Referral Network (2-Tier) — modul domain murni.
 *
 * Memutuskan kelayakan dan nilai payout **Points** Referral ketika seorang
 * Member (*referree / pembeli*) bertransaksi:
 *
 * - Payout Tier 1 (+bonus) diberikan saat ambang rupiah terpenuhi dan referrer
 *   (Tier 1) masih ada di data.
 * - Payout Tier 2 (+bonus) diberikan hanya jika Tier 2 valid dan **berbeda**
 *   dari Tier 1 maupun si pembeli.
 * - Self-referral ditolak: referrer tidak mungkin menjadi referree-nya sendiri.
 * - Ambang kualifikasi rupiah dihormati: di bawah ambang tidak ada payout.
 * - Referrer yang tidak ditemukan lagi di data diperlakukan aman (tanpa error;
 *   payout terkait diabaikan).
 *
 * Modul ini murni: tidak menyentuh state maupun ledger. Infrastruktur
 * (`mockApi.ts`, kelak Cloud Function) bertanggung jawab mengkredit poin
 * berdasarkan hasil fungsi ini.
 */
import type {ReferralPayout, UserProfile} from '../types/database';
import {
  TIER1_REFERRAL_BONUS,
  TIER2_REFERRAL_BONUS,
} from './constants';

/** Bonus Points Referral Tier 1 (referrer langsung) — nilai persis dari mockApi. */
export {TIER1_REFERRAL_BONUS};
/** Bonus Points Referral Tier 2 (referrer tidak langsung) — nilai persis dari mockApi. */
export {TIER2_REFERRAL_BONUS};

export interface ComputeReferralPayoutInput {
  /** Phone Member yang bertransaksi (referree / pembeli). */
  buyerPhone: string;
  /** Referrer langsung (Tier 1) pada profil pembeli; null bila tidak ada. */
  referredByTier1: string | null;
  /** Referrer tidak langsung (Tier 2) pada profil pembeli; null bila tidak ada. */
  referredByTier2: string | null;
  /** Total nilai transaksi dalam rupiah. */
  amountIdr: number;
  /** Ambang minimal rupiah agar transaksi mengkualifikasi payout Referral. */
  qualifyingThresholdIdr: number;
  /** Pemetaan phone → profil seluruh Member yang masih ada di data. */
  users: Readonly<Record<string, UserProfile>>;
}

/**
 * Hitung kelayakan dan nilai payout Referral 2-Tier untuk satu Transaction.
 *
 * Mengembalikan `ReferralPayout | null` — `null` berarti transaksi ini tidak
 * menghasilkan payout (di bawah ambang, self-referral, atau tidak ada anggota
 * jaringan yang masih ada di data).
 */
export function computeReferralPayout(
  input: ComputeReferralPayoutInput,
): ReferralPayout | null {
  const {
    buyerPhone,
    referredByTier1,
    referredByTier2,
    amountIdr,
    qualifyingThresholdIdr,
    users,
  } = input;

  // 1. Kualifikasi ambang rupiah: di bawah ambang, sistem Referral tidak aktif.
  if (amountIdr < qualifyingThresholdIdr) {
    return null;
  }

  // 2. Anti self-referral: referrer tidak mungkin menjadi referree-nya sendiri.
  //    Jaringan Referral selalu berakar pada Tier 1 yang sah.
  if (!referredByTier1 || referredByTier1 === buyerPhone) {
    return null;
  }

  const tier1User = users[referredByTier1];
  const tier1Bonus = tier1User ? TIER1_REFERRAL_BONUS : 0;

  let tier2Phone: string | null = null;
  let tier2Bonus = 0;

  // 3. Tier 2 hanya sah bila ada, berbeda dari Tier 1, dan berbeda dari pembeli.
  if (
    referredByTier2 &&
    referredByTier2 !== buyerPhone &&
    referredByTier2 !== referredByTier1
  ) {
    const tier2User = users[referredByTier2];
    if (tier2User) {
      tier2Phone = tier2User.phone;
      tier2Bonus = TIER2_REFERRAL_BONUS;
    }
  }

  // 4. Tidak ada bonus yang terhitung di jaringan → tidak ada payout.
  if (tier1Bonus === 0 && tier2Bonus === 0) {
    return null;
  }

  return {
    tier1_phone: tier1User ? tier1User.phone : null,
    tier1_bonus: tier1Bonus,
    tier2_phone: tier2Phone,
    tier2_bonus: tier2Bonus,
  };
}