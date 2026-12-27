import {describe, expect, it} from 'vitest';

import type {VoucherRecord} from '../types/database';
import {
  applyVoucherExpiry,
  redeemVoucher,
  validateVoucherRedemption,
  voucherExpiresAt,
  VOUCHER_EXPIRY_DAYS,
} from './vouchers';

function makeVoucher(overrides: Partial<VoucherRecord> = {}): VoucherRecord {
  return {
    voucher_id: 'VCH-7721',
    owner_phone: '6281234567890',
    reward_id: 'RWD-02',
    reward_title: '1x Es Kopi Susu Gula Aren',
    cost_type: 'STAMPS',
    cost_amount: 10,
    status: 'ACTIVE',
    created_at: '2026-11-24T10:00:00Z',
    expires_at: '2026-12-24T23:59:59Z',
    redeemed_at: null,
    ...overrides,
  };
}

describe('masa berlaku voucher', () => {
  it('menetapkan masa berlaku voucher 30 hari sebagai konstanta domain', () => {
    expect(VOUCHER_EXPIRY_DAYS).toBe(30);
  });

  it('menghitung expiry voucher = tanggal pembuatan + 30 hari', () => {
    const created = new Date('2026-11-24T10:00:00Z');
    expect(voucherExpiresAt(created)).toBe(
      new Date('2026-12-24T10:00:00Z').toISOString(),
    );
  });

  it('menandai Voucher ACTIVE yang kedaluwarsa menjadi EXPIRED', () => {
    const now = new Date('2026-12-25T00:00:00Z');
    const result = applyVoucherExpiry(makeVoucher(), now);
    expect(result.status).toBe('EXPIRED');
  });

  it('tetap ACTIVE saat belum melewati masa berlaku', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const result = applyVoucherExpiry(makeVoucher(), now);
    expect(result.status).toBe('ACTIVE');
  });

  it('tidak menandai Voucher REDEEMED menjadi EXPIRED', () => {
    const now = new Date('2026-12-25T00:00:00Z');
    const voucher = makeVoucher({
      status: 'REDEEMED',
      expires_at: '2026-12-10T23:59:59Z',
    });
    const result = applyVoucherExpiry(voucher, now);
    expect(result.status).toBe('REDEEMED');
  });
});

describe('validateVoucherRedemption', () => {
  it('menyetujui Voucher ACTIVE yang belum kedaluwarsa', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const voucher = makeVoucher();
    const result = validateVoucherRedemption({
      code: 'VCH-7721',
      voucher,
      now,
    });
    expect(result).toEqual({ok: true, voucher});
  });

  it('menolak Voucher kedaluwarsa dengan pesan jelas', () => {
    const now = new Date('2026-12-25T00:00:00Z');
    const result = validateVoucherRedemption({
      code: 'VCH-7721',
      voucher: makeVoucher({expires_at: '2026-12-10T23:59:59Z'}),
      now,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('EXPIRED');
      expect(result.message).toBe('Voucher ini sudah melewati masa berlaku.');
    }
  });

  it('menolak Voucher yang sudah berstatus EXPIRED', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const result = validateVoucherRedemption({
      code: 'VCH-7721',
      voucher: makeVoucher({status: 'EXPIRED'}),
      now,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('EXPIRED');
      expect(result.message).toBe('Voucher ini sudah melewati masa berlaku.');
    }
  });

  it('menolak Voucher REDEEMED karena sekali pakai', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const result = validateVoucherRedemption({
      code: 'VCH-7721',
      voucher: makeVoucher({
        status: 'REDEEMED',
        redeemed_at: '2026-11-25T08:00:00Z',
      }),
      now,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('ALREADY_REDEEMED');
      expect(result.message).toBe('Voucher ini sudah pernah ditukar sebelumnya.');
    }
  });

  it('menolak kode voucher yang tidak ditemukan dengan pesan jelas', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const result = validateVoucherRedemption({
      code: 'VCH-0000',
      voucher: null,
      now,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('NOT_FOUND');
      expect(result.message).toBe('Voucher "VCH-0000" tidak ditemukan.');
    }
  });

  it('menolak kode voucher kosong dengan pesan jelas', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const result = validateVoucherRedemption({code: '', voucher: null, now});
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('EMPTY_CODE');
      expect(result.message).toBe(
        'Masukkan kode voucher pelanggan terlebih dahulu.',
      );
    }
  });
});

describe('transisi status Voucher', () => {
  it('mentransisikan Voucher ACTIVE menjadi REDEEMED saat ditukar', () => {
    const now = new Date('2026-12-01T10:00:00Z');
    const result = redeemVoucher(makeVoucher(), now);
    expect(result.status).toBe('REDEEMED');
    expect(result.redeemed_at).toBe('2026-12-01T10:00:00.000Z');
  });

  it('tidak menukar Voucher yang sudah REDEEMED (tetap sekali pakai)', () => {
    const now = new Date('2026-12-05T10:00:00Z');
    const voucher = makeVoucher({
      status: 'REDEEMED',
      redeemed_at: '2026-11-25T08:00:00Z',
    });
    const result = redeemVoucher(voucher, now);
    expect(result.status).toBe('REDEEMED');
    expect(result.redeemed_at).toBe('2026-11-25T08:00:00Z');
  });

  it('tidak menukar Voucher yang sudah kedaluwarsa', () => {
    const now = new Date('2026-12-25T00:00:00Z');
    const voucher = makeVoucher({expires_at: '2026-12-10T23:59:59Z'});
    const result = redeemVoucher(voucher, now);
    expect(result.status).toBe('ACTIVE');
    expect(result.redeemed_at).toBeNull();
  });
});