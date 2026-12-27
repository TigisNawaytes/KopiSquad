import type {
  CatalogConfig,
  CreateGroupOrderItemInput,
  GroupOrderLineItem,
  GroupOrderRecord,
} from '../types/database';
import {
  GROUP_ORDER_DEFAULT_ORIGIN,
  GROUP_ORDER_EXPIRY_MINUTES,
} from './constants';
import {calcPointsEarned, calcStampsEarned} from './stamps';

/**
 * Group Order domain — aturan bisnis "patungan ngopi" sebagai fungsi murni.
 * Perilaku (urutan validasi, pesan error, format share link, kedaluwarsa
 * 60 menit, judul default) dipertahankan PERSIS dari `createGroupOrder`
 * `src/services/mockApi.ts` sebelum ekstraksi modul ini.
 */

/** Masa berlaku tautan Group Order: 60 menit. */
export {GROUP_ORDER_EXPIRY_MINUTES};
/** Origin tautan saat berjalan di luar browser (fallback). */
export {GROUP_ORDER_DEFAULT_ORIGIN};

export interface GroupOrderHost {
  phone: string;
  name: string;
  referral_code: string;
}

/** Bagian katalog yang dipakai Group Order: ambang stamp & daftar menu. */
export type GroupOrderCatalog = Pick<
  CatalogConfig,
  'stamp_rule_idr' | 'menu_items'
>;

export interface CreateGroupOrderOptions {
  /** Host (Member pembuat) — `null` berarti host tidak ditemukan dan ditolak. */
  host: GroupOrderHost | null;
  title: string;
  items: CreateGroupOrderItemInput[];
  catalog: GroupOrderCatalog;
  groupId: string;
  origin?: string;
  now?: Date;
}

/** Estimasi Stamp = floor(total/ambang) + bonus stamp menu (rumus stamps.ts). */
export function estimateGroupOrderStamps(
  totalAmountIdr: number,
  bonusStamps: number,
  stampRuleIdr: number,
): number {
  return calcStampsEarned(totalAmountIdr, bonusStamps, stampRuleIdr);
}

/** Estimasi Point = floor(total/1.000) (rumus stamps.ts). */
export function estimateGroupOrderPoints(totalAmountIdr: number): number {
  return calcPointsEarned(totalAmountIdr);
}

/** Tautan berbagi berisi group id dan referral code host. */
export function buildGroupOrderShareLink(
  groupId: string,
  hostReferralCode: string,
  origin: string = GROUP_ORDER_DEFAULT_ORIGIN,
): string {
  return `${origin}/?group=${groupId}&ref=${hostReferralCode}`;
}

/**
 * Membuat Group Order secara murni. Menolak saat: host tidak ditemukan, tidak
 * ada item valid (quantity > 0), atau item merujuk menu yang tidak ada di
 * katalog. Estimasi Stamp/Point dan tautan berbagi mengikuti aturan domain.
 */
export function createGroupOrder(
  options: CreateGroupOrderOptions,
): GroupOrderRecord {
  const {
    host,
    title,
    items,
    catalog,
    groupId,
    origin = GROUP_ORDER_DEFAULT_ORIGIN,
    now = new Date(),
  } = options;

  if (!host) {
    throw new Error(
      'Login dengan WhatsApp terlebih dahulu untuk membuat Group Order.',
    );
  }

  const validItems = items.filter((item) => item.quantity > 0);
  if (validItems.length === 0) {
    throw new Error(
      'Tambahkan minimal 1 pesanan kopi untuk memulai Group Order.',
    );
  }

  const lineItems: GroupOrderLineItem[] = [];
  let totalAmount = 0;
  let bonusStamps = 0;

  for (const item of validItems) {
    const menu = catalog.menu_items.find((m) => m.id === item.menu_id);
    if (!menu) {
      throw new Error(`Item menu ${item.menu_id} tidak ditemukan.`);
    }
    totalAmount += menu.price * item.quantity;
    bonusStamps += menu.bonus_stamp * item.quantity;
    lineItems.push({
      menu_id: menu.id,
      name: menu.name,
      price: menu.price,
      quantity: item.quantity,
      bonus_stamp: menu.bonus_stamp,
      ordered_by: item.ordered_by?.trim() || host.name,
    });
  }

  const estimatedStamps = estimateGroupOrderStamps(
    totalAmount,
    bonusStamps,
    catalog.stamp_rule_idr,
  );
  const estimatedPoints = estimateGroupOrderPoints(totalAmount);

  const expiresAt = new Date(
    now.getTime() + GROUP_ORDER_EXPIRY_MINUTES * 60 * 1000,
  );

  return {
    group_id: groupId,
    title: title.trim() || `Ngopi Bareng ${host.name}`,
    share_link: buildGroupOrderShareLink(groupId, host.referral_code, origin),
    host_phone: host.phone,
    host_name: host.name,
    items: lineItems,
    total_amount_idr: totalAmount,
    estimated_stamps: estimatedStamps,
    estimated_points: estimatedPoints,
    status: 'OPEN',
    created_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
  };
}