import {describe, expect, it} from 'vitest';

import {CATALOG} from './catalog';

describe('catalog domain', () => {
  it('berisi tepat 6 menu dan 5 Reward sesuai kode yang berjalan', () => {
    expect(CATALOG.menu_items).toHaveLength(6);
    expect(CATALOG.rewards).toHaveLength(5);
  });

  it('menyimpan ambang stamp Rp25.000 dan stempel waktu katalog', () => {
    expect(CATALOG.stamp_rule_idr).toBe(25000);
    expect(CATALOG.updated_at).toBe('2026-11-24T08:00:00Z');
  });

  it('menu berisi id, nama, harga, kategori, dan bonus stamp', () => {
    const ids = CATALOG.menu_items.map((m) => m.id);
    expect(ids).toEqual([
      'MN-01',
      'MN-02',
      'MN-03',
      'MN-04',
      'MN-05',
      'MN-06',
    ]);
    for (const menu of CATALOG.menu_items) {
      expect(menu.name.length).toBeGreaterThan(0);
      expect(menu.price).toBeGreaterThan(0);
      expect(menu.category.length).toBeGreaterThan(0);
      expect(menu.bonus_stamp).toBeGreaterThanOrEqual(0);
    }
  });

  it('reward berisi id, judul, kategori, biaya, dan stok', () => {
    const ids = CATALOG.rewards.map((r) => r.id);
    expect(ids).toEqual(['RWD-01', 'RWD-02', 'RWD-03', 'RWD-04', 'RWD-05']);
    for (const reward of CATALOG.rewards) {
      expect(reward.title.length).toBeGreaterThan(0);
      expect(reward.cost_amount).toBeGreaterThan(0);
      expect(reward.stock).toBeGreaterThan(0);
      expect(['STAMPS', 'POINTS']).toContain(reward.cost_type);
    }
  });

  it('katalog di-freeze dalam (deep freeze), termasuk tiap item', () => {
    expect(Object.isFrozen(CATALOG)).toBe(true);
    expect(Object.isFrozen(CATALOG.menu_items)).toBe(true);
    expect(Object.isFrozen(CATALOG.rewards)).toBe(true);
    expect(Object.isFrozen(CATALOG.menu_items[0])).toBe(true);
    expect(Object.isFrozen(CATALOG.rewards[0])).toBe(true);
  });

  it('menolak mutasi menu: harga item tidak berubah', () => {
    const before = CATALOG.menu_items[0]?.price;
    expect(() => {
      CATALOG.menu_items[0]!.price = 999999;
    }).toThrow(TypeError);
    expect(CATALOG.menu_items[0]?.price).toBe(before);
  });

  it('menolak mutasi reward: stok item tidak berubah', () => {
    const before = CATALOG.rewards[2]?.stock;
    expect(() => {
      CATALOG.rewards[2]!.stock = 0;
    }).toThrow(TypeError);
    expect(CATALOG.rewards[2]?.stock).toBe(before);
  });

  it('menolak penambahan item baru ke katalog', () => {
    expect(() => {
      CATALOG.menu_items.push({
        id: 'MN-99',
        name: 'Hacked',
        price: 1,
        category: 'Coffee',
        bonus_stamp: 0,
      });
    }).toThrow(TypeError);
    expect(CATALOG.menu_items).toHaveLength(6);
  });
});