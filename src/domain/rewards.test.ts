import {describe, expect, it} from 'vitest';

import type {RewardItem} from '../types/database';
import {
  applyRewardRedemption,
  checkRewardEligibility,
  computeStockAfterRedemption,
  isUnlimitedStock,
  UNLIMITED_REWARD_STOCK,
} from './rewards';

function makeReward(overrides: Partial<RewardItem> = {}): RewardItem {
  return {
    id: 'RWD-01',
    title: 'Free Extra Espresso Shot',
    category: 'Beverage',
    cost_type: 'POINTS',
    cost_amount: 100,
    stock: 999,
    ...overrides,
  };
}

describe('checkRewardEligibility', () => {
  it('menyetujui penukaran Reward berbasis STAMPS saat saldo cukup', () => {
    const reward = makeReward({cost_type: 'STAMPS', cost_amount: 10, stock: 15});
    const result = checkRewardEligibility({
      reward,
      stampsCount: 12,
      pointsBalance: 0,
    });
    expect(result).toEqual({ok: true, reward});
  });

  it('menyetujui penukaran Reward berbasis POINTS saat saldo cukup', () => {
    const reward = makeReward({cost_type: 'POINTS', cost_amount: 100});
    const result = checkRewardEligibility({
      reward,
      stampsCount: 0,
      pointsBalance: 150,
    });
    expect(result).toEqual({ok: true, reward});
  });

  it('menyetujui penukaran saat saldo tepat sama dengan biaya', () => {
    const reward = makeReward({cost_type: 'POINTS', cost_amount: 450});
    const result = checkRewardEligibility({
      reward,
      stampsCount: 0,
      pointsBalance: 450,
    });
    expect(result).toEqual({ok: true, reward});
  });

  it('menolak penukaran STAMPS saat saldo kurang dengan pesan ramah', () => {
    const reward = makeReward({cost_type: 'STAMPS', cost_amount: 10, stock: 15});
    const result = checkRewardEligibility({
      reward,
      stampsCount: 7,
      pointsBalance: 0,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('INSUFFICIENT_STAMPS');
      expect(result.message).toBe('Stamp belum cukup. Kamu punya 7/10 stamp.');
    }
  });

  it('menolak penukaran POINTS saat saldo kurang dengan pesan ramah', () => {
    const reward = makeReward({cost_type: 'POINTS', cost_amount: 1500, stock: 15});
    const result = checkRewardEligibility({
      reward,
      stampsCount: 0,
      pointsBalance: 450,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('INSUFFICIENT_POINTS');
      expect(result.message).toBe('Poin belum cukup. Kamu punya 450/1500 poin.');
    }
  });

  it('menolak penukaran saat stok habis meskipun saldo cukup', () => {
    const reward = makeReward({stock: 0});
    const result = checkRewardEligibility({
      reward,
      stampsCount: 0,
      pointsBalance: 5000,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('STOCK_EMPTY');
      expect(result.message).toBe('Maaf, stok hadiah ini sedang habis.');
    }
  });

  it('menolak penukaran saat Reward tidak ditemukan di katalog', () => {
    const result = checkRewardEligibility({
      reward: null,
      stampsCount: 10,
      pointsBalance: 100,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('REWARD_NOT_FOUND');
      expect(result.message).toBe('Hadiah tidak ditemukan di katalog.');
    }
  });
});

describe('stok Reward', () => {
  it('mengurangi stok terbatas tepat 1 setelah penukaran', () => {
    expect(computeStockAfterRedemption(15)).toBe(14);
    expect(computeStockAfterRedemption(1)).toBe(0);
  });

  it('tidak mengurangi stok tak-terbatas (nilai 999)', () => {
    expect(isUnlimitedStock(UNLIMITED_REWARD_STOCK)).toBe(true);
    expect(isUnlimitedStock(999)).toBe(true);
    expect(computeStockAfterRedemption(UNLIMITED_REWARD_STOCK)).toBe(
      UNLIMITED_REWARD_STOCK,
    );
    expect(computeStockAfterRedemption(999)).toBe(999);
  });

  it('tidak pernah mengubah stok yang sudah habis menjadi negatif', () => {
    expect(computeStockAfterRedemption(0)).toBe(0);
  });
});

describe('applyRewardRedemption', () => {
  it('menerapkan penukaran STAMPS: potong stamp, poin tetap, stok berkurang', () => {
    const reward = makeReward({cost_type: 'STAMPS', cost_amount: 10, stock: 15});
    const result = applyRewardRedemption({
      reward,
      stampsCount: 12,
      pointsBalance: 40,
    });
    expect(result).toEqual({
      stampsCountAfter: 2,
      pointsBalanceAfter: 40,
      stockAfter: 14,
    });
  });

  it('menerapkan penukaran POINTS: potong poin, stamp tetap, stok tak-terbatas tetap', () => {
    const reward = makeReward({cost_type: 'POINTS', cost_amount: 100});
    const result = applyRewardRedemption({
      reward,
      stampsCount: 7,
      pointsBalance: 450,
    });
    expect(result).toEqual({
      stampsCountAfter: 7,
      pointsBalanceAfter: 350,
      stockAfter: UNLIMITED_REWARD_STOCK,
    });
  });
});