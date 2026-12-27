import {describe, expect, it} from 'vitest';

import type {
  CatalogConfig,
  CreateGroupOrderItemInput,
  GroupOrderRecord,
} from '../types/database';
import {CATALOG} from './catalog';
import {
  GROUP_ORDER_DEFAULT_ORIGIN,
  buildGroupOrderShareLink,
  createGroupOrder,
  estimateGroupOrderPoints,
  estimateGroupOrderStamps,
} from './group-order';

const NOW = new Date('2026-12-27T10:00:00.000Z');

const HOST = {
  phone: '6281234567890',
  name: 'Pelanggan',
  referral_code: 'PELA90',
};

function buildOrder(
  items: CreateGroupOrderItemInput[],
  overrides: {
    host?: typeof HOST | null;
    title?: string;
    catalog?: Pick<CatalogConfig, 'stamp_rule_idr' | 'menu_items'>;
    groupId?: string;
    origin?: string;
    now?: Date;
  } = {},
): GroupOrderRecord {
  return createGroupOrder({
    host: overrides.host === undefined ? HOST : overrides.host,
    title: overrides.title ?? 'Ngopi Bareng',
    items,
    catalog: overrides.catalog ?? CATALOG,
    groupId: overrides.groupId ?? 'GRP-TEST01',
    origin: overrides.origin,
    now: overrides.now ?? NOW,
  });
}

describe('estimateGroupOrderStamps', () => {
  it('menghitung floor(total/ambang) tanpa bonus', () => {
    expect(estimateGroupOrderStamps(25000, 0, 25000)).toBe(1);
    expect(estimateGroupOrderStamps(65000, 0, 25000)).toBe(2);
    expect(estimateGroupOrderStamps(24000, 0, 25000)).toBe(0);
  });

  it('menambahkan bonus stamp pada hasil floor', () => {
    expect(estimateGroupOrderStamps(65000, 3, 25000)).toBe(5);
    expect(estimateGroupOrderStamps(78000, 2, 25000)).toBe(5);
  });
});

describe('estimateGroupOrderPoints', () => {
  it('menghitung floor(total/1000)', () => {
    expect(estimateGroupOrderPoints(65000)).toBe(65);
    expect(estimateGroupOrderPoints(999)).toBe(0);
    expect(estimateGroupOrderPoints(1000)).toBe(1);
  });
});

describe('buildGroupOrderShareLink', () => {
  it('menyertakan group id dan referral code host', () => {
    const link = buildGroupOrderShareLink('GRP-ABC123', 'PELA90');
    expect(link).toContain('GRP-ABC123');
    expect(link).toContain('ref=PELA90');
    expect(link.startsWith(`${GROUP_ORDER_DEFAULT_ORIGIN}/?group=`)).toBe(true);
  });

  it('menggunakan origin kustom bila diberikan', () => {
    const link = buildGroupOrderShareLink('GRP-ABC123', 'PELA90', 'http://localhost:3000');
    expect(link).toBe('http://localhost:3000/?group=GRP-ABC123&ref=PELA90');
  });
});

describe('createGroupOrder', () => {
  it('menghitung estimasi stamp & point dari total pesanan', () => {
    // MN-01 (Rp22.000) x2 + MN-03 (Rp21.000) x1 = Rp65.000; bonus stamp 0.
    const order = buildOrder([
      {menu_id: 'MN-01', quantity: 2},
      {menu_id: 'MN-03', quantity: 1},
    ]);
    expect(order.total_amount_idr).toBe(65000);
    expect(order.estimated_stamps).toBe(2);
    expect(order.estimated_points).toBe(65);
  });

  it('menggabungkan bonus stamp menu ke estimasi stamp', () => {
    // MN-02 (Rp28.000, bonus 1) x2 + MN-01 (Rp22.000) x1 = Rp78.000.
    const order = buildOrder([
      {menu_id: 'MN-02', quantity: 2},
      {menu_id: 'MN-01', quantity: 1},
    ]);
    expect(order.total_amount_idr).toBe(78000);
    expect(order.estimated_stamps).toBe(5); // floor(78000/25000)=3 + bonus 2
    expect(order.estimated_points).toBe(78);
  });

  it('membangun share link berisi group id dan referral code host', () => {
    const order = buildOrder([{menu_id: 'MN-01', quantity: 1}]);
    expect(order.share_link).toBe(
      `${GROUP_ORDER_DEFAULT_ORIGIN}/?group=GRP-TEST01&ref=PELA90`,
    );
  });

  it('mengisi data host dan item pada record Group Order', () => {
    const order = buildOrder([{menu_id: 'MN-01', quantity: 2}]);
    expect(order.host_phone).toBe(HOST.phone);
    expect(order.host_name).toBe(HOST.name);
    expect(order.group_id).toBe('GRP-TEST01');
    expect(order.status).toBe('OPEN');
    expect(order.items).toEqual([
      {
        menu_id: 'MN-01',
        name: 'Es Kopi Susu Gula Aren',
        price: 22000,
        quantity: 2,
        bonus_stamp: 0,
        ordered_by: HOST.name,
      },
    ]);
  });

  it('memakai judul default bila input judul kosong', () => {
    const order = buildOrder([{menu_id: 'MN-01', quantity: 1}], {
      title: '   ',
    });
    expect(order.title).toBe('Ngopi Bareng Pelanggan');
  });

  it('memakai pengisi pesanan (ordered_by) bila disediakan', () => {
    const order = buildOrder(
      [{menu_id: 'MN-01', quantity: 1, ordered_by: 'Rina'}],
      {title: 'Patungan'},
    );
    expect(order.items[0]?.ordered_by).toBe('Rina');
  });

  it('menetapkan kedaluwarsa 60 menit sejak pembuatan', () => {
    const order = buildOrder([{menu_id: 'MN-01', quantity: 1}]);
    expect(order.created_at).toBe('2026-12-27T10:00:00.000Z');
    expect(order.expires_at).toBe('2026-12-27T11:00:00.000Z');
  });

  it('menolak Group Order tanpa item valid (menghilangkan quantity <= 0)', () => {
    expect(() =>
      buildOrder([
        {menu_id: 'MN-01', quantity: 0},
        {menu_id: 'MN-02', quantity: -1},
      ]),
    ).toThrow('Tambahkan minimal 1 pesanan kopi untuk memulai Group Order.');
  });

  it('menolak Group Order dengan daftar item kosong', () => {
    expect(() => buildOrder([])).toThrow(
      'Tambahkan minimal 1 pesanan kopi untuk memulai Group Order.',
    );
  });

  it('menolak item menu yang tidak dikenal', () => {
    expect(() => buildOrder([{menu_id: 'MN-999', quantity: 1}])).toThrow(
      'Item menu MN-999 tidak ditemukan.',
    );
  });

  it('menolak Group Order ketika host tidak ditemukan', () => {
    expect(() =>
      buildOrder([{menu_id: 'MN-01', quantity: 1}], {host: null}),
    ).toThrow('Login dengan WhatsApp terlebih dahulu untuk membuat Group Order.');
  });
});