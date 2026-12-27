import type {CatalogConfig} from '../types/database';

/**
 * Catalog domain — single source of truth untuk data katalog yang benar-benar
 * dijalankan (6 menu, 5 Reward), persis seperti seed `createInitialState` di
 * `src/services/mockApi.ts` sebelum modul ini ada. Objek di-freeze dalam
 * (deep freeze) agar konsumen (mock API, UI) tidak dapat memutasinya; konsumen
 * yang butuh salinan mutable wajib melakukan clone sendiri.
 */

export const CATALOG_UPDATED_AT = '2026-11-24T08:00:00Z';
export const CATALOG_STAMP_RULE_IDR = 25000;

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    for (const key of Object.getOwnPropertyNames(value)) {
      const next = (value as Record<string, unknown>)[key];
      if (next !== null && typeof next === 'object') {
        deepFreeze(next);
      }
    }
  }
  return Object.freeze(value);
}

const catalogData = {
  updated_at: CATALOG_UPDATED_AT,
  stamp_rule_idr: CATALOG_STAMP_RULE_IDR,
  menu_items: [
    {
      id: 'MN-01',
      name: 'Es Kopi Susu Gula Aren',
      price: 22000,
      category: 'Coffee',
      bonus_stamp: 0,
    },
    {
      id: 'MN-02',
      name: 'Manual Brew V60',
      price: 28000,
      category: 'Coffee',
      bonus_stamp: 1,
    },
    {
      id: 'MN-03',
      name: 'Butter Croissant',
      price: 21000,
      category: 'Pastry',
      bonus_stamp: 0,
    },
    {
      id: 'MN-04',
      name: 'Oat Milk Latte Signature',
      price: 32000,
      category: 'Coffee',
      bonus_stamp: 1,
    },
    {
      id: 'MN-05',
      name: 'Iced Matcha Uji Latte',
      price: 29000,
      category: 'Non-Coffee',
      bonus_stamp: 0,
    },
    {
      id: 'MN-06',
      name: 'Almond Pain au Chocolat',
      price: 24000,
      category: 'Pastry',
      bonus_stamp: 0,
    },
  ],
  rewards: [
    {
      id: 'RWD-01',
      title: 'Free Extra Espresso Shot',
      category: 'Beverage',
      cost_type: 'POINTS',
      cost_amount: 100,
      stock: 999,
    },
    {
      id: 'RWD-02',
      title: '1x Es Kopi Susu Gula Aren',
      category: 'Beverage',
      cost_type: 'STAMPS',
      cost_amount: 10,
      stock: 999,
    },
    {
      id: 'RWD-03',
      title: 'KopiSquad Stainless Tumbler',
      category: 'Merchandise',
      cost_type: 'POINTS',
      cost_amount: 1500,
      stock: 15,
    },
    {
      id: 'RWD-04',
      title: '1x Manual Brew V60 Single Origin',
      category: 'Beverage',
      cost_type: 'STAMPS',
      cost_amount: 10,
      stock: 999,
    },
    {
      id: 'RWD-05',
      title: 'KopiSquad Canvas Tote Bag',
      category: 'Merchandise',
      cost_type: 'POINTS',
      cost_amount: 850,
      stock: 25,
    },
  ],
} satisfies CatalogConfig;

/** Katalog immutable (deep-freeze) — 6 menu & 5 Reward, kebenaran data aktual. */
export const CATALOG: CatalogConfig = deepFreeze(catalogData);