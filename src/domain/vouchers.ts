import type {VoucherRecord} from '../types/database';
import {VOUCHER_EXPIRY_DAYS} from './constants';

/**
 * Domain murni: siklus hidup Voucher — kedaluwarsa dan transisi status
 * `ACTIVE → REDEEMED/EXPIRED`, plus validasi penukaran di kasir (POS).
 *
 * Fungsi di sini tidak bergantung pada window/localStorage sehingga aman
 * dipindahkan ke Cloud Functions; pemberlakuan hasil (mutasi state)
 * dilakukan oleh lapisan adapter.
 */

/** Masa berlaku voucher sejak dibuat (hari), sinkron dengan `.agents/rules.md`. */
export {VOUCHER_EXPIRY_DAYS};

export type VoucherRedemptionErrorCode =
  | 'EMPTY_CODE'
  | 'NOT_FOUND'
  | 'ALREADY_REDEEMED'
  | 'EXPIRED';

export type VoucherRedemptionCheck =
  | {ok: true; voucher: VoucherRecord}
  | {ok: false; code: VoucherRedemptionErrorCode; message: string};

/** Tanggal kedaluwarsa voucher = tanggal pembuatan + masa berlaku (default 30 hari). */
export function voucherExpiresAt(
  createdAt: Date,
  days = VOUCHER_EXPIRY_DAYS,
): string {
  const next = new Date(createdAt.getTime() + days * 24 * 60 * 60 * 1000);
  return next.toISOString();
}

/** Apakah voucher sudah lewat masa berlaku (dibandingkan waktu `now`). */
export function isVoucherExpired(voucher: VoucherRecord, now: Date): boolean {
  return new Date(voucher.expires_at).getTime() < now.getTime();
}

/**
 * Transisi `ACTIVE → EXPIRED` saat kedaluwarsa. Mengembalikan voucher yang
 * sama (tanpa perubahan) apabila belum kedaluwarsa atau bukan berstatus
 * ACTIVE, sehingga pemanggil dapat membandingkan status untuk mendeteksi
 * perubahan.
 */
export function applyVoucherExpiry(
  voucher: VoucherRecord,
  now: Date,
): VoucherRecord {
  if (voucher.status === 'ACTIVE' && isVoucherExpired(voucher, now)) {
    return {...voucher, status: 'EXPIRED'};
  }
  return voucher;
}

/**
 * Validasi penukaran voucher di kasir: kode kosong, kode tidak ditemukan,
 * voucher sudah REDEEMED (sekali pakai), atau kedaluwarsa. Urutan pemeriksaan
 * persis seperti `redeemVoucherAtPos` pada mockApi.
 */
export function validateVoucherRedemption(input: {
  code: string;
  voucher: VoucherRecord | null;
  now: Date;
}): VoucherRedemptionCheck {
  const {code, voucher, now} = input;

  if (!code) {
    return {
      ok: false,
      code: 'EMPTY_CODE',
      message: 'Masukkan kode voucher pelanggan terlebih dahulu.',
    };
  }

  if (!voucher) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: `Voucher "${code}" tidak ditemukan.`,
    };
  }

  if (voucher.status === 'REDEEMED') {
    return {
      ok: false,
      code: 'ALREADY_REDEEMED',
      message: 'Voucher ini sudah pernah ditukar sebelumnya.',
    };
  }

  if (voucher.status === 'EXPIRED' || isVoucherExpired(voucher, now)) {
    return {
      ok: false,
      code: 'EXPIRED',
      message: 'Voucher ini sudah melewati masa berlaku.',
    };
  }

  return {ok: true, voucher};
}

/**
 * Transisi `ACTIVE → REDEEMED` dengan mencatat `redeemed_at`. Voucher yang
 * bukan ACTIVE atau sudah kedaluwarsa dikembalikan tanpa perubahan — penolakan
 * resmi dilakukan oleh `validateVoucherRedemption`.
 */
export function redeemVoucher(
  voucher: VoucherRecord,
  now: Date,
): VoucherRecord {
  if (voucher.status !== 'ACTIVE' || isVoucherExpired(voucher, now)) {
    return voucher;
  }
  return {
    ...voucher,
    status: 'REDEEMED',
    redeemed_at: now.toISOString(),
  };
}