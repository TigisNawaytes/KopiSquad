import {describe, expect, it} from 'vitest';

import type {UserProfile} from '../types/database';
import {TIER1_REFERRAL_BONUS, TIER2_REFERRAL_BONUS, computeReferralPayout} from './referral';

const BUYER = '6281234567890';
const TIER1 = '6289876543210';
const TIER2 = '6281122334455';
/** Nomor yang tidak terdaftar di data member (referrer yang sudah tidak ada). */
const UNKNOWN = '6281111111111';
const THRESHOLD = 25000;

function makeUser(phone: string, overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    phone,
    member_id: `KS-${phone.slice(-4)}`,
    name: 'Member',
    role: 'customer',
    referral_code: `CODE${phone.slice(-2)}`,
    referred_by_tier1: null,
    referred_by_tier2: null,
    stamps_count: 0,
    points_balance: 0,
    lifetime_points: 0,
    streak_days: 0,
    last_visit_date: null,
    points_expires_at: '2027-02-22T23:59:59Z',
    squad_stats: {tier1_count: 0, tier2_count: 0, total_bonus_earned: 0},
    created_at: '2026-12-01T00:00:00Z',
    ...overrides,
  };
}

/** Data member yang berisi pembeli + jaringan Referral yang masih ada. */
function usersWithNetwork(): Record<string, UserProfile> {
  return {
    [BUYER]: makeUser(BUYER),
    [TIER1]: makeUser(TIER1),
    [TIER2]: makeUser(TIER2),
  };
}

describe('computeReferralPayout', () => {
  it('memberikan payout Tier 1 (+25) saat ambang terpenuhi dan referrer ada', () => {
    const payout = computeReferralPayout({
      buyerPhone: BUYER,
      referredByTier1: TIER1,
      referredByTier2: null,
      amountIdr: 65000,
      qualifyingThresholdIdr: THRESHOLD,
      users: usersWithNetwork(),
    });

    expect(payout).toEqual({
      tier1_phone: TIER1,
      tier1_bonus: TIER1_REFERRAL_BONUS,
      tier2_phone: null,
      tier2_bonus: 0,
    });
  });

  it('memberikan payout Tier 1 (+25) dan Tier 2 (+5) saat keduanya valid dan berbeda', () => {
    const payout = computeReferralPayout({
      buyerPhone: BUYER,
      referredByTier1: TIER1,
      referredByTier2: TIER2,
      amountIdr: 65000,
      qualifyingThresholdIdr: THRESHOLD,
      users: usersWithNetwork(),
    });

    expect(payout).toEqual({
      tier1_phone: TIER1,
      tier1_bonus: TIER1_REFERRAL_BONUS,
      tier2_phone: TIER2,
      tier2_bonus: TIER2_REFERRAL_BONUS,
    });
  });

  it('menolak self-referral: referrer tidak mungkin menjadi referree-nya sendiri', () => {
    const payout = computeReferralPayout({
      buyerPhone: BUYER,
      referredByTier1: BUYER,
      referredByTier2: TIER2,
      amountIdr: 65000,
      qualifyingThresholdIdr: THRESHOLD,
      users: usersWithNetwork(),
    });

    expect(payout).toBeNull();
  });

  it('menghormati ambang rupiah: di bawah ambang tidak ada payout', () => {
    const payout = computeReferralPayout({
      buyerPhone: BUYER,
      referredByTier1: TIER1,
      referredByTier2: TIER2,
      amountIdr: THRESHOLD - 1,
      qualifyingThresholdIdr: THRESHOLD,
      users: usersWithNetwork(),
    });

    expect(payout).toBeNull();
  });

  it('memberikan payout tepat pada ambang (>=) sebagai batas kualifikasi', () => {
    const payout = computeReferralPayout({
      buyerPhone: BUYER,
      referredByTier1: TIER1,
      referredByTier2: TIER2,
      amountIdr: THRESHOLD,
      qualifyingThresholdIdr: THRESHOLD,
      users: usersWithNetwork(),
    });

    expect(payout).toEqual({
      tier1_phone: TIER1,
      tier1_bonus: TIER1_REFERRAL_BONUS,
      tier2_phone: TIER2,
      tier2_bonus: TIER2_REFERRAL_BONUS,
    });
  });

  it('menolak Tier 2 yang sama dengan Tier 1 (hanya Tier 1 yang dibayar)', () => {
    const payout = computeReferralPayout({
      buyerPhone: BUYER,
      referredByTier1: TIER1,
      referredByTier2: TIER1,
      amountIdr: 65000,
      qualifyingThresholdIdr: THRESHOLD,
      users: usersWithNetwork(),
    });

    expect(payout).toEqual({
      tier1_phone: TIER1,
      tier1_bonus: TIER1_REFERRAL_BONUS,
      tier2_phone: null,
      tier2_bonus: 0,
    });
  });

  it('menolak Tier 2 yang sama dengan si pembeli', () => {
    const payout = computeReferralPayout({
      buyerPhone: BUYER,
      referredByTier1: TIER1,
      referredByTier2: BUYER,
      amountIdr: 65000,
      qualifyingThresholdIdr: THRESHOLD,
      users: usersWithNetwork(),
    });

    expect(payout).toEqual({
      tier1_phone: TIER1,
      tier1_bonus: TIER1_REFERRAL_BONUS,
      tier2_phone: null,
      tier2_bonus: 0,
    });
  });

  it('memperlakukan referrer yang tidak ada lagi di data tanpa error (Tier 1 hilang)', () => {
    const users = usersWithNetwork();
    delete users[TIER1];

    const payout = computeReferralPayout({
      buyerPhone: BUYER,
      referredByTier1: TIER1,
      referredByTier2: TIER2,
      amountIdr: 65000,
      qualifyingThresholdIdr: THRESHOLD,
      users,
    });

    // Tier 1 diabaikan (tanpa bonus), Tier 2 yang valid tetap dibayar.
    expect(payout).toEqual({
      tier1_phone: null,
      tier1_bonus: 0,
      tier2_phone: TIER2,
      tier2_bonus: TIER2_REFERRAL_BONUS,
    });
  });

  it('memperlakukan referrer yang tidak ada lagi di data tanpa error (Tier 2 hilang)', () => {
    const users = usersWithNetwork();
    delete users[TIER2];

    const payout = computeReferralPayout({
      buyerPhone: BUYER,
      referredByTier1: TIER1,
      referredByTier2: TIER2,
      amountIdr: 65000,
      qualifyingThresholdIdr: THRESHOLD,
      users,
    });

    expect(payout).toEqual({
      tier1_phone: TIER1,
      tier1_bonus: TIER1_REFERRAL_BONUS,
      tier2_phone: null,
      tier2_bonus: 0,
    });
  });

  it('mengembalikan null tanpa error saat seluruh jaringan sudah tidak ada di data', () => {
    const users = usersWithNetwork();
    delete users[TIER1];
    delete users[TIER2];

    expect(() =>
      computeReferralPayout({
        buyerPhone: BUYER,
        referredByTier1: TIER1,
        referredByTier2: TIER2,
        amountIdr: 65000,
        qualifyingThresholdIdr: THRESHOLD,
        users,
      }),
    ).not.toThrow();

    expect(
      computeReferralPayout({
        buyerPhone: BUYER,
        referredByTier1: TIER1,
        referredByTier2: TIER2,
        amountIdr: 65000,
        qualifyingThresholdIdr: THRESHOLD,
        users,
      }),
    ).toBeNull();
  });

  it('tidak memproses jaringan tanpa Tier 1 meskipun Tier 2 terisi', () => {
    const payout = computeReferralPayout({
      buyerPhone: BUYER,
      referredByTier1: null,
      referredByTier2: TIER2,
      amountIdr: 65000,
      qualifyingThresholdIdr: THRESHOLD,
      users: usersWithNetwork(),
    });

    expect(payout).toBeNull();
  });
});