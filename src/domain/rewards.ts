import type {RewardItem} from '../types/database';
import {UNLIMITED_REWARD_STOCK} from './constants';

/**
 * Domain murni: Kelayakan penukaran Reward & pengurangan stok Catalog.
 *
 * Tidak menyentuh koleksi `Voucher` (penciptaan voucher menjadi tanggung
 * jawab lapisan adapter/infrastruktur) dan tidak bergantung pada
 * window/localStorage sehingga aman dipindahkan ke Cloud Functions.
 */

/** Stok tak-terbatas: nilai konvensi katalog yang tidak pernah berkurang. */
export {UNLIMITED_REWARD_STOCK};

export type RewardEligibilityErrorCode =
  | 'REWARD_NOT_FOUND'
  | 'STOCK_EMPTY'
  | 'INSUFFICIENT_STAMPS'
  | 'INSUFFICIENT_POINTS';

export type RewardEligibilityResult =
  | {ok: true; reward: RewardItem}
  | {ok: false; code: RewardEligibilityErrorCode; message: string};

export interface RewardEligibilityInput {
  reward: RewardItem | null;
  stampsCount: number;
  pointsBalance: number;
}

/**
 * Mengecek kelayakan penukaran sebuah Reward berdasarkan saldo Member dan
 * stok Catalog. Urutan pemeriksaan persis seperti perilaku `redeemReward`
 * pada mockApi: Reward ditemukan → stok tersedia → saldo mencukupi.
 */
export function checkRewardEligibility(
  input: RewardEligibilityInput,
): RewardEligibilityResult {
  const {reward, stampsCount, pointsBalance} = input;

  if (!reward) {
    return {
      ok: false,
      code: 'REWARD_NOT_FOUND',
      message: 'Hadiah tidak ditemukan di katalog.',
    };
  }

  if (reward.stock <= 0) {
    return {
      ok: false,
      code: 'STOCK_EMPTY',
      message: 'Maaf, stok hadiah ini sedang habis.',
    };
  }

  if (reward.cost_type === 'STAMPS') {
    if (stampsCount < reward.cost_amount) {
      return {
        ok: false,
        code: 'INSUFFICIENT_STAMPS',
        message: `Stamp belum cukup. Kamu punya ${stampsCount}/${reward.cost_amount} stamp.`,
      };
    }
    return {ok: true, reward};
  }

  if (pointsBalance < reward.cost_amount) {
    return {
      ok: false,
      code: 'INSUFFICIENT_POINTS',
      message: `Poin belum cukup. Kamu punya ${pointsBalance}/${reward.cost_amount} poin.`,
    };
  }

  return {ok: true, reward};
}

export function isUnlimitedStock(stock: number): boolean {
  return stock >= UNLIMITED_REWARD_STOCK;
}

/**
 * Stok setelah satu penukaran: stok terbatas berkurang 1; stok tak-terbatas
 * (999) dan stok yang sudah habis tidak pernah berubah.
 */
export function computeStockAfterRedemption(stock: number): number {
  if (isUnlimitedStock(stock) || stock <= 0) {
    return stock;
  }
  return stock - 1;
}

export interface RewardRedemptionInput {
  reward: RewardItem;
  stampsCount: number;
  pointsBalance: number;
}

export interface RewardRedemptionResult {
  stampsCountAfter: number;
  pointsBalanceAfter: number;
  stockAfter: number;
}

/**
 * Menerapkan penukaran Reward yang sudah lolos kelayakan: memotong saldo
 * (Stamp atau Point sesuai `cost_type`) dan memperbarui stok Catalog.
 */
export function applyRewardRedemption(
  input: RewardRedemptionInput,
): RewardRedemptionResult {
  const {reward, stampsCount, pointsBalance} = input;
  const stockAfter = computeStockAfterRedemption(reward.stock);

  if (reward.cost_type === 'STAMPS') {
    return {
      stampsCountAfter: stampsCount - reward.cost_amount,
      pointsBalanceAfter: pointsBalance,
      stockAfter,
    };
  }

  return {
    stampsCountAfter: stampsCount,
    pointsBalanceAfter: pointsBalance - reward.cost_amount,
    stockAfter,
  };
}