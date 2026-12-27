import {describe, expect, it} from 'vitest';

import {
  calcBaseStamps,
  calcPointsEarned,
  calcStampsEarned,
} from './stamps';

const STAMP_RULE_IDR = 25000;

describe('calcBaseStamps', () => {
  it('menghitung 0 stamp untuk belanja di bawah ambang', () => {
    expect(calcBaseStamps(24000, STAMP_RULE_IDR)).toBe(0);
  });

  it('menghitung tepat 1 stamp pada ambang persis Rp25.000', () => {
    expect(calcBaseStamps(25000, STAMP_RULE_IDR)).toBe(1);
  });

  it('membulatkan ke bawah (floor) kelipatan ambang rupiah', () => {
    expect(calcBaseStamps(65000, STAMP_RULE_IDR)).toBe(2);
    expect(calcBaseStamps(99999, STAMP_RULE_IDR)).toBe(3);
  });

  it('menghitung stamp untuk kelipatan ambang penuh', () => {
    expect(calcBaseStamps(100000, STAMP_RULE_IDR)).toBe(4);
  });
});

describe('calcStampsEarned', () => {
  it('menjumlahkan bonus menu di atas stamp dasar', () => {
    expect(calcStampsEarned(25000, 2, STAMP_RULE_IDR)).toBe(3);
  });

  it('kombinasi: belanja di bawah ambang tetap menerima bonus menu', () => {
    expect(calcStampsEarned(24000, 1, STAMP_RULE_IDR)).toBe(1);
  });

  it('kombinasi: stamp dasar ditambah bonus menu', () => {
    expect(calcStampsEarned(65000, 3, STAMP_RULE_IDR)).toBe(5);
  });
});

describe('calcPointsEarned', () => {
  it('menghitung 0 poin untuk belanja di bawah Rp1.000', () => {
    expect(calcPointsEarned(999)).toBe(0);
  });

  it('menghitung 1 poin per Rp1.000 penuh', () => {
    expect(calcPointsEarned(1000)).toBe(1);
  });

  it('membulatkan ke bawah (floor) — Rp65.500 → 65 poin', () => {
    expect(calcPointsEarned(65500)).toBe(65);
  });

  it('menghitung poin untuk belanja besar', () => {
    expect(calcPointsEarned(150000)).toBe(150);
  });
});