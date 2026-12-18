import type {
  CatalogConfig,
  ClaimTransactionQRInput,
  ClaimTransactionQRResult,
  CreateGroupOrderInput,
  CreatePosTransactionInput,
  GroupOrderLineItem,
  GroupOrderRecord,
  LoginWithWhatsAppInput,
  LoginWithWhatsAppResult,
  ReferralPayout,
  RedeemRewardInput,
  RedeemRewardResult,
  RedeemVoucherAtPosInput,
  RedeemVoucherAtPosResult,
  TransactionRecord,
  UserProfile,
  UserRole,
  VoucherRecord,
} from '../types/database';

const STORAGE_KEY = 'kopisquad_mock_db_v2';
const QR_EXPIRY_MINUTES = 15;
const POINTS_EXPIRY_DAYS = 90;
const VOUCHER_EXPIRY_DAYS = 30;
const STREAK_BONUS_THRESHOLD = 3;
const STREAK_BONUS_POINTS = 20;
const TIER1_REFERRAL_BONUS = 25;
const TIER2_REFERRAL_BONUS = 5;
const MAX_TRANSACTION_HISTORY_LIMIT = 10;

export const DEMO_CUSTOMER_PHONE = '6281234567890';
export const DEMO_ADMIN_PHONE = '6280000000001';

interface MockDatabaseState {
  activePhone: string | null;
  users: Record<string, UserProfile>;
  transactions: TransactionRecord[];
  vouchers: VoucherRecord[];
  groupOrders: GroupOrderRecord[];
  catalog: CatalogConfig;
}

function delay(ms = 160): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toIsoDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDaysIso(from: Date, days: number): string {
  const next = new Date(from.getTime() + days * 24 * 60 * 60 * 1000);
  return next.toISOString();
}

function addMinutesIso(from: Date, minutes: number): string {
  const next = new Date(from.getTime() + minutes * 60 * 1000);
  return next.toISOString();
}

function daysBetweenDateStrings(prevDateStr: string, nextDateStr: string): number {
  const prev = new Date(`${prevDateStr}T00:00:00Z`).getTime();
  const next = new Date(`${nextDateStr}T00:00:00Z`).getTime();
  return Math.round((next - prev) / (24 * 60 * 60 * 1000));
}

function randomAlphaNum(length: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function buildReferralCode(name: string, phone: string): string {
  const cleanName = name
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .slice(0, 4);
  const prefix = cleanName.length >= 3 ? cleanName : 'KOPI';
  const suffix = phone.slice(-2);
  return `${prefix}${suffix}`;
}

export function normalizeWhatsAppPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function formatWhatsAppDisplay(phone: string): string {
  const normalized = normalizeWhatsAppPhone(phone);
  if (!normalized.startsWith('62') || normalized.length < 10) {
    return normalized;
  }
  const local = normalized.slice(2);
  return `+62 ${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`;
}

function createInitialState(): MockDatabaseState {
  const now = new Date();
  const todayStr = toIsoDateOnly(now);
  const yesterdayStr = toIsoDateOnly(
    new Date(now.getTime() - 24 * 60 * 60 * 1000),
  );

  const catalog: CatalogConfig = {
    updated_at: '2026-11-24T08:00:00Z',
    stamp_rule_idr: 25000,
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
  };

  const users: Record<string, UserProfile> = {
    [DEMO_CUSTOMER_PHONE]: {
      phone: DEMO_CUSTOMER_PHONE,
      name: 'Pelanggan',
      role: 'customer',
      referral_code: 'PELA90',
      referred_by_tier1: '6289876543210',
      referred_by_tier2: '6281122334455',
      stamps_count: 7,
      points_balance: 450,
      lifetime_points: 1200,
      streak_days: 3,
      last_visit_date: yesterdayStr,
      points_expires_at: addDaysIso(now, POINTS_EXPIRY_DAYS),
      squad_stats: {
        tier1_count: 4,
        tier2_count: 9,
        total_bonus_earned: 320,
      },
      created_at: '2026-10-01T08:00:00Z',
    },
    [DEMO_ADMIN_PHONE]: {
      phone: DEMO_ADMIN_PHONE,
      name: 'Admin',
      role: 'admin',
      referral_code: 'ADMN01',
      referred_by_tier1: null,
      referred_by_tier2: null,
      stamps_count: 0,
      points_balance: 0,
      lifetime_points: 0,
      streak_days: 0,
      last_visit_date: todayStr,
      points_expires_at: addDaysIso(now, POINTS_EXPIRY_DAYS),
      squad_stats: {
        tier1_count: 0,
        tier2_count: 0,
        total_bonus_earned: 0,
      },
      created_at: '2026-08-01T08:00:00Z',
    },
    '6289876543210': {
      phone: '6289876543210',
      name: 'Rina Wijaya',
      role: 'customer',
      referral_code: 'RINA10',
      referred_by_tier1: '6281122334455',
      referred_by_tier2: null,
      stamps_count: 9,
      points_balance: 780,
      lifetime_points: 2150,
      streak_days: 2,
      last_visit_date: todayStr,
      points_expires_at: addDaysIso(now, POINTS_EXPIRY_DAYS),
      squad_stats: {
        tier1_count: 6,
        tier2_count: 11,
        total_bonus_earned: 510,
      },
      created_at: '2026-09-12T09:30:00Z',
    },
    '6281122334455': {
      phone: '6281122334455',
      name: 'Dimas Pratama',
      role: 'customer',
      referral_code: 'DIMA55',
      referred_by_tier1: null,
      referred_by_tier2: null,
      stamps_count: 4,
      points_balance: 1620,
      lifetime_points: 3400,
      streak_days: 1,
      last_visit_date: yesterdayStr,
      points_expires_at: addDaysIso(now, POINTS_EXPIRY_DAYS),
      squad_stats: {
        tier1_count: 8,
        tier2_count: 14,
        total_bonus_earned: 840,
      },
      created_at: '2026-08-20T07:45:00Z',
    },
  };

  const transactions: TransactionRecord[] = [
    {
      tx_id: 'TX-20261124-002',
      qr_token: 'QR-KOPI2026',
      amount_idr: 50000,
      items_summary: '1x Manual Brew V60, 1x Es Kopi Susu Gula Aren',
      stamps_earned: 3,
      points_earned: 50,
      status: 'UNCLAIMED',
      claimed_by_phone: null,
      referral_payout: null,
      created_at: now.toISOString(),
      expires_at: addMinutesIso(now, QR_EXPIRY_MINUTES),
      claimed_at: null,
    },
    {
      tx_id: 'TX-20261124-001',
      qr_token: 'QR-98A7B6C5',
      amount_idr: 65000,
      items_summary: '2x Kopi Susu Gula Aren, 1x Butter Croissant',
      stamps_earned: 2,
      points_earned: 65,
      status: 'CLAIMED',
      claimed_by_phone: DEMO_CUSTOMER_PHONE,
      referral_payout: {
        tier1_phone: '6289876543210',
        tier1_bonus: 25,
        tier2_phone: '6281122334455',
        tier2_bonus: 5,
      },
      created_at: '2026-11-23T09:15:00Z',
      expires_at: '2026-11-23T09:30:00Z',
      claimed_at: '2026-11-23T09:16:12Z',
    },
    {
      tx_id: 'TX-20261122-014',
      qr_token: 'QR-54D2E1F8',
      amount_idr: 49000,
      items_summary: '1x Manual Brew V60, 1x Butter Croissant',
      stamps_earned: 2,
      points_earned: 49,
      status: 'CLAIMED',
      claimed_by_phone: DEMO_CUSTOMER_PHONE,
      referral_payout: {
        tier1_phone: '6289876543210',
        tier1_bonus: 25,
        tier2_phone: '6281122334455',
        tier2_bonus: 5,
      },
      created_at: '2026-11-22T08:40:00Z',
      expires_at: '2026-11-22T08:55:00Z',
      claimed_at: '2026-11-22T08:42:05Z',
    },
    {
      tx_id: 'TX-20261121-008',
      qr_token: 'QR-31C8A4B2',
      amount_idr: 32000,
      items_summary: '1x Oat Milk Latte Signature',
      stamps_earned: 2,
      points_earned: 32,
      status: 'CLAIMED',
      claimed_by_phone: DEMO_CUSTOMER_PHONE,
      referral_payout: {
        tier1_phone: '6289876543210',
        tier1_bonus: 25,
        tier2_phone: '6281122334455',
        tier2_bonus: 5,
      },
      created_at: '2026-11-21T10:12:00Z',
      expires_at: '2026-11-21T10:27:00Z',
      claimed_at: '2026-11-21T10:14:40Z',
    },
  ];

  const vouchers: VoucherRecord[] = [
    {
      voucher_id: 'VCH-7721',
      owner_phone: DEMO_CUSTOMER_PHONE,
      reward_id: 'RWD-02',
      reward_title: '1x Es Kopi Susu Gula Aren',
      cost_type: 'STAMPS',
      cost_amount: 10,
      status: 'ACTIVE',
      created_at: '2026-11-24T10:00:00Z',
      expires_at: addDaysIso(now, VOUCHER_EXPIRY_DAYS),
      redeemed_at: null,
    },
    {
      voucher_id: 'VCH-6409',
      owner_phone: DEMO_CUSTOMER_PHONE,
      reward_id: 'RWD-01',
      reward_title: 'Free Extra Espresso Shot',
      cost_type: 'POINTS',
      cost_amount: 100,
      status: 'REDEEMED',
      created_at: '2026-11-10T09:00:00Z',
      expires_at: '2026-12-10T23:59:59Z',
      redeemed_at: '2026-11-12T08:25:00Z',
    },
  ];

  return {
    activePhone: DEMO_CUSTOMER_PHONE,
    users,
    transactions,
    vouchers,
    groupOrders: [],
    catalog,
  };
}

let memoryState: MockDatabaseState | null = null;

function loadState(): MockDatabaseState {
  if (memoryState) return memoryState;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MockDatabaseState;
        if (parsed && parsed.catalog && parsed.users) {
          memoryState = parsed;
          return memoryState;
        }
      }
    } catch {
      // Fallback to fresh seed state
    }
  }
  memoryState = createInitialState();
  persistState(memoryState);
  return memoryState;
}

function persistState(state: MockDatabaseState): void {
  memoryState = state;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Read single document `config/catalog` (Rule 1: 1 document read) */
export async function getCatalog(): Promise<CatalogConfig> {
  await delay(80);
  const state = loadState();
  return clone(state.catalog);
}

/** Get currently signed-in user profile (if any) */
export async function getCurrentUser(): Promise<UserProfile | null> {
  await delay(80);
  const state = loadState();
  if (!state.activePhone) return null;
  const user = state.users[state.activePhone];
  return user ? clone(user) : null;
}

/**
 * Primary POV Demo Accounts: Pelanggan & Admin first so users can clearly
 * compare both perspectives in 1 tap.
 */
export function getDemoAccounts(): Array<{
  phone: string;
  name: string;
  role: UserRole;
  referral_code: string;
}> {
  const state = loadState();
  const primaryPhones = [DEMO_CUSTOMER_PHONE, DEMO_ADMIN_PHONE];
  const ordered = primaryPhones
    .map((p) => state.users[p])
    .filter((u): u is UserProfile => Boolean(u));

  return ordered.map((u) => ({
    phone: u.phone,
    name: u.name,
    role: u.role,
    referral_code: u.referral_code,
  }));
}

/** Admin view helper: get all customer accounts sorted by lifetime points */
export async function getAllCustomers(): Promise<UserProfile[]> {
  await delay(80);
  const state = loadState();
  return clone(
    Object.values(state.users)
      .filter((u) => u.role === 'customer')
      .sort((a, b) => b.lifetime_points - a.lifetime_points),
  );
}

/** Admin view helper: get all currently active vouchers across customers */
export async function getAllActiveVouchers(): Promise<
  Array<VoucherRecord & {owner_name: string}>
> {
  await delay(80);
  const state = loadState();
  const nowMs = Date.now();
  let mutated = false;

  for (const v of state.vouchers) {
    if (v.status === 'ACTIVE' && new Date(v.expires_at).getTime() < nowMs) {
      v.status = 'EXPIRED';
      mutated = true;
    }
  }
  if (mutated) persistState(state);

  return clone(
    state.vouchers
      .filter((v) => v.status === 'ACTIVE')
      .map((v) => ({
        ...v,
        owner_name: state.users[v.owner_phone]?.name ?? v.owner_phone,
      })),
  );
}

/** Sign out active WhatsApp session */
export async function logoutWhatsApp(): Promise<void> {
  await delay(100);
  const state = loadState();
  state.activePhone = null;
  persistState(state);
}

/** Reset local mock database back to clean demo seed */
export async function resetMockDatabase(): Promise<UserProfile> {
  await delay(120);
  const fresh = createInitialState();
  persistState(fresh);
  return clone(fresh.users[fresh.activePhone!]);
}

/**
 * Login or register quickly via WhatsApp number (No SMS OTP — Rule 3).
 * Enforces anti self-referral and max 2-tier upline linking (Rule 2).
 */
export async function loginWithWhatsApp(
  input: LoginWithWhatsAppInput,
): Promise<LoginWithWhatsAppResult> {
  await delay(180);
  const state = loadState();
  const normalizedPhone = normalizeWhatsAppPhone(input.phone);

  if (
    !normalizedPhone.startsWith('62') ||
    normalizedPhone.length < 10 ||
    normalizedPhone.length > 15
  ) {
    throw new Error(
      'Format nomor WhatsApp tidak valid. Gunakan awalan 08 atau 628 (10–15 digit).',
    );
  }

  const existingUser = state.users[normalizedPhone];
  if (existingUser) {
    state.activePhone = normalizedPhone;
    persistState(state);
    return {
      user: clone(existingUser),
      is_new_user: false,
      welcome_voucher: null,
    };
  }

  const displayName =
    input.name?.trim() || `Pelanggan #${normalizedPhone.slice(-4)}`;
  const now = new Date();
  let referredByTier1: string | null = null;
  let referredByTier2: string | null = null;
  let welcomeVoucher: VoucherRecord | null = null;

  const referralInput = input.referral_code?.trim().toUpperCase();
  if (referralInput) {
    const referrer = Object.values(state.users).find(
      (u) => u.referral_code.toUpperCase() === referralInput,
    );
    if (!referrer) {
      throw new Error(`Kode referral "${referralInput}" tidak ditemukan.`);
    }
    if (referrer.phone === normalizedPhone) {
      throw new Error(
        'Self-referral tidak diizinkan. Kamu tidak bisa menggunakan kode referral milikmu sendiri.',
      );
    }

    referredByTier1 = referrer.phone;
    referrer.squad_stats.tier1_count += 1;

    if (
      referrer.referred_by_tier1 &&
      referrer.referred_by_tier1 !== normalizedPhone
    ) {
      const tier2Upline = state.users[referrer.referred_by_tier1];
      if (tier2Upline) {
        referredByTier2 = tier2Upline.phone;
        tier2Upline.squad_stats.tier2_count += 1;
      }
    }

    welcomeVoucher = {
      voucher_id: `VCH-${randomAlphaNum(4)}`,
      owner_phone: normalizedPhone,
      reward_id: 'RWD-WELCOME-5K',
      reward_title: 'Diskon Rp5.000 Kopi Pertama (Squad Welcome)',
      cost_type: 'POINTS',
      cost_amount: 0,
      status: 'ACTIVE',
      created_at: now.toISOString(),
      expires_at: addDaysIso(now, VOUCHER_EXPIRY_DAYS),
      redeemed_at: null,
    };
    state.vouchers.unshift(welcomeVoucher);
  }

  const newUser: UserProfile = {
    phone: normalizedPhone,
    name: displayName,
    role: 'customer',
    referral_code: buildReferralCode(displayName, normalizedPhone),
    referred_by_tier1: referredByTier1,
    referred_by_tier2: referredByTier2,
    stamps_count: 0,
    points_balance: 0,
    lifetime_points: 0,
    streak_days: 0,
    last_visit_date: null,
    points_expires_at: addDaysIso(now, POINTS_EXPIRY_DAYS),
    squad_stats: {
      tier1_count: 0,
      tier2_count: 0,
      total_bonus_earned: 0,
    },
    created_at: now.toISOString(),
  };

  state.users[normalizedPhone] = newUser;
  state.activePhone = normalizedPhone;
  persistState(state);

  return {
    user: clone(newUser),
    is_new_user: true,
    welcome_voucher: welcomeVoucher ? clone(welcomeVoucher) : null,
  };
}

/**
 * Fetch user transaction history — strictly capped at limit(10) per `.agent/rules.md`
 */
export async function getUserTransactions(
  phone: string,
  limit = 10,
): Promise<TransactionRecord[]> {
  await delay(100);
  const state = loadState();
  const normalizedPhone = normalizeWhatsAppPhone(phone);
  const safeLimit = Math.min(Math.max(1, limit), MAX_TRANSACTION_HISTORY_LIMIT);

  return clone(
    state.transactions
      .filter((tx) => tx.claimed_by_phone === normalizedPhone)
      .sort(
        (a, b) =>
          new Date(b.claimed_at ?? b.created_at).getTime() -
          new Date(a.claimed_at ?? a.created_at).getTime(),
      )
      .slice(0, safeLimit),
  );
}

/** Fetch recent POS transactions for Kasir Simulator (capped at 10) */
export async function getPosTransactions(
  limit = 10,
): Promise<TransactionRecord[]> {
  await delay(100);
  const state = loadState();
  const nowMs = Date.now();
  let mutated = false;

  for (const tx of state.transactions) {
    if (tx.status === 'UNCLAIMED' && new Date(tx.expires_at).getTime() < nowMs) {
      tx.status = 'EXPIRED';
      mutated = true;
    }
  }
  if (mutated) persistState(state);

  const safeLimit = Math.min(Math.max(1, limit), MAX_TRANSACTION_HISTORY_LIMIT);
  return clone(
    [...state.transactions]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
      .slice(0, safeLimit),
  );
}

/** Fetch vouchers owned by a user */
export async function getUserVouchers(phone: string): Promise<VoucherRecord[]> {
  await delay(100);
  const state = loadState();
  const normalizedPhone = normalizeWhatsAppPhone(phone);
  const nowMs = Date.now();
  let mutated = false;

  for (const v of state.vouchers) {
    if (v.status === 'ACTIVE' && new Date(v.expires_at).getTime() < nowMs) {
      v.status = 'EXPIRED';
      mutated = true;
    }
  }
  if (mutated) persistState(state);

  return clone(
    state.vouchers
      .filter((v) => v.owner_phone === normalizedPhone)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ),
  );
}

/** Fetch Group Orders created by host */
export async function getGroupOrders(
  hostPhone?: string,
): Promise<GroupOrderRecord[]> {
  await delay(80);
  const state = loadState();
  const normalized = hostPhone ? normalizeWhatsAppPhone(hostPhone) : null;
  const filtered = normalized
    ? state.groupOrders.filter((g) => g.host_phone === normalized)
    : state.groupOrders;

  return clone(
    [...filtered].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    ),
  );
}

/**
 * Create a new dynamic POS transaction with 15-minute expiry single-use QR token.
 */
export async function createPosTransaction(
  input: CreatePosTransactionInput,
): Promise<TransactionRecord> {
  await delay(200);
  const state = loadState();

  const validItems = input.items.filter((item) => item.quantity > 0);
  if (validItems.length === 0) {
    throw new Error('Pilih minimal 1 item menu untuk membuat transaksi.');
  }

  let amountIdr = 0;
  let bonusStamps = 0;
  const summaryParts: string[] = [];

  for (const entry of validItems) {
    const menuItem = state.catalog.menu_items.find(
      (m) => m.id === entry.menu_id,
    );
    if (!menuItem) {
      throw new Error(`Menu dengan ID ${entry.menu_id} tidak ditemukan.`);
    }
    amountIdr += menuItem.price * entry.quantity;
    bonusStamps += menuItem.bonus_stamp * entry.quantity;
    summaryParts.push(`${entry.quantity}x ${menuItem.name}`);
  }

  const baseStamps = Math.floor(amountIdr / state.catalog.stamp_rule_idr);
  const stampsEarned = baseStamps + bonusStamps;
  const pointsEarned = Math.floor(amountIdr / 1000);

  const now = new Date();
  const dateCompact = toIsoDateOnly(now).replace(/-/g, '');
  const seq = String(state.transactions.length + 1).padStart(3, '0');

  const tx: TransactionRecord = {
    tx_id: `TX-${dateCompact}-${seq}`,
    qr_token: `QR-${randomAlphaNum(8)}`,
    amount_idr: amountIdr,
    items_summary: summaryParts.join(', '),
    stamps_earned: stampsEarned,
    points_earned: pointsEarned,
    status: 'UNCLAIMED',
    claimed_by_phone: null,
    referral_payout: null,
    created_at: now.toISOString(),
    expires_at: addMinutesIso(now, QR_EXPIRY_MINUTES),
    claimed_at: null,
  };

  state.transactions.unshift(tx);
  persistState(state);

  return clone(tx);
}

/**
 * Claim a single-use POS QR transaction token.
 * Atomically updates user stamps, points, 3-day habit streak bonus (+20 pts),
 * 90-day points expiry, and 2-tier referral bonus (+25 Tier 1 / +5 Tier 2).
 */
export async function claimTransactionQR(
  input: ClaimTransactionQRInput,
): Promise<ClaimTransactionQRResult> {
  await delay(220);
  const state = loadState();
  const normalizedPhone = normalizeWhatsAppPhone(input.phone);
  const token = input.qr_token.trim().toUpperCase();

  if (!token) {
    throw new Error('Masukkan atau pindai token QR transaksi terlebih dahulu.');
  }

  const user = state.users[normalizedPhone];
  if (!user) {
    throw new Error('Silakan login dengan nomor WhatsApp terlebih dahulu.');
  }

  const tx = state.transactions.find(
    (item) => item.qr_token.toUpperCase() === token,
  );
  if (!tx) {
    throw new Error(`Token QR "${token}" tidak valid atau tidak ditemukan.`);
  }

  if (tx.status === 'CLAIMED') {
    throw new Error(
      'QR Transaksi ini sudah pernah diklaim (hanya berlaku sekali pakai).',
    );
  }

  const now = new Date();
  if (
    tx.status === 'EXPIRED' ||
    new Date(tx.expires_at).getTime() < now.getTime()
  ) {
    tx.status = 'EXPIRED';
    persistState(state);
    throw new Error(
      'QR Transaksi sudah kedaluwarsa (melewati batas 15 menit sejak diterbitkan).',
    );
  }

  // 1. Habit Streak Calculation (PRD §3B: 3 hari berturut-turut -> +20 poin)
  const todayStr = toIsoDateOnly(now);
  let streakBonusPoints = 0;

  if (!user.last_visit_date) {
    user.streak_days = 1;
  } else {
    const dayDiff = daysBetweenDateStrings(user.last_visit_date, todayStr);
    if (dayDiff === 1) {
      user.streak_days += 1;
      if (user.streak_days % STREAK_BONUS_THRESHOLD === 0) {
        streakBonusPoints = STREAK_BONUS_POINTS;
      }
    } else if (dayDiff > 1) {
      user.streak_days = 1;
    } else if (dayDiff === 0 && user.streak_days === 0) {
      user.streak_days = 1;
    }
  }
  user.last_visit_date = todayStr;

  // 2. Credit stamps & points + refresh 90-day expiry
  const totalAddedPoints = tx.points_earned + streakBonusPoints;
  user.stamps_count += tx.stamps_earned;
  user.points_balance += totalAddedPoints;
  user.lifetime_points += totalAddedPoints;
  user.points_expires_at = addDaysIso(now, POINTS_EXPIRY_DAYS);

  // 3. 2-Tier Referral Payout (Rule 2: max 2 tiers, anti self-referral)
  let referralPayout: ReferralPayout | null = null;
  const qualifiesForReferral = tx.amount_idr >= state.catalog.stamp_rule_idr;

  if (
    qualifiesForReferral &&
    user.referred_by_tier1 &&
    user.referred_by_tier1 !== user.phone
  ) {
    const tier1User = state.users[user.referred_by_tier1];
    let tier1Bonus = 0;
    let tier2Phone: string | null = null;
    let tier2Bonus = 0;

    if (tier1User) {
      tier1Bonus = TIER1_REFERRAL_BONUS;
      tier1User.points_balance += tier1Bonus;
      tier1User.lifetime_points += tier1Bonus;
      tier1User.squad_stats.total_bonus_earned += tier1Bonus;
    }

    if (
      user.referred_by_tier2 &&
      user.referred_by_tier2 !== user.phone &&
      user.referred_by_tier2 !== user.referred_by_tier1
    ) {
      const tier2User = state.users[user.referred_by_tier2];
      if (tier2User) {
        tier2Phone = tier2User.phone;
        tier2Bonus = TIER2_REFERRAL_BONUS;
        tier2User.points_balance += tier2Bonus;
        tier2User.lifetime_points += tier2Bonus;
        tier2User.squad_stats.total_bonus_earned += tier2Bonus;
      }
    }

    if (tier1Bonus > 0 || tier2Bonus > 0) {
      referralPayout = {
        tier1_phone: tier1User ? tier1User.phone : null,
        tier1_bonus: tier1Bonus,
        tier2_phone: tier2Phone,
        tier2_bonus: tier2Bonus,
      };
    }
  }

  // 4. Finalize transaction as CLAIMED (single-use)
  tx.status = 'CLAIMED';
  tx.claimed_by_phone = user.phone;
  tx.claimed_at = now.toISOString();
  tx.referral_payout = referralPayout;

  persistState(state);

  return {
    transaction: clone(tx),
    user: clone(user),
    streak_bonus_points: streakBonusPoints,
    referral_payout: referralPayout ? clone(referralPayout) : null,
  };
}

/**
 * Redeem a reward from `config/catalog` using Stamps or Points and issue an ACTIVE voucher.
 */
export async function redeemReward(
  input: RedeemRewardInput,
): Promise<RedeemRewardResult> {
  await delay(200);
  const state = loadState();
  const normalizedPhone = normalizeWhatsAppPhone(input.phone);

  const user = state.users[normalizedPhone];
  if (!user) {
    throw new Error('Silakan login dengan nomor WhatsApp terlebih dahulu.');
  }

  const reward = state.catalog.rewards.find((r) => r.id === input.reward_id);
  if (!reward) {
    throw new Error('Hadiah tidak ditemukan di katalog.');
  }

  if (reward.stock <= 0) {
    throw new Error('Maaf, stok hadiah ini sedang habis.');
  }

  if (reward.cost_type === 'STAMPS') {
    if (user.stamps_count < reward.cost_amount) {
      throw new Error(
        `Stamp belum cukup. Kamu punya ${user.stamps_count}/${reward.cost_amount} stamp.`,
      );
    }
    user.stamps_count -= reward.cost_amount;
  } else {
    if (user.points_balance < reward.cost_amount) {
      throw new Error(
        `Poin belum cukup. Kamu punya ${user.points_balance}/${reward.cost_amount} poin.`,
      );
    }
    user.points_balance -= reward.cost_amount;
  }

  if (reward.stock < 999) {
    reward.stock -= 1;
  }

  const now = new Date();
  const voucher: VoucherRecord = {
    voucher_id: `VCH-${randomAlphaNum(4)}`,
    owner_phone: user.phone,
    reward_id: reward.id,
    reward_title: reward.title,
    cost_type: reward.cost_type,
    cost_amount: reward.cost_amount,
    status: 'ACTIVE',
    created_at: now.toISOString(),
    expires_at: addDaysIso(now, VOUCHER_EXPIRY_DAYS),
    redeemed_at: null,
  };

  state.vouchers.unshift(voucher);
  persistState(state);

  return {
    voucher: clone(voucher),
    user: clone(user),
    reward: clone(reward),
  };
}

/**
 * Validate and redeem a customer's voucher at the POS counter.
 */
export async function redeemVoucherAtPos(
  input: RedeemVoucherAtPosInput,
): Promise<RedeemVoucherAtPosResult> {
  await delay(200);
  const state = loadState();
  const code = input.voucher_id.trim().toUpperCase();

  if (!code) {
    throw new Error('Masukkan kode voucher pelanggan terlebih dahulu.');
  }

  const voucher = state.vouchers.find(
    (v) => v.voucher_id.toUpperCase() === code,
  );
  if (!voucher) {
    throw new Error(`Voucher "${code}" tidak ditemukan.`);
  }

  if (voucher.status === 'REDEEMED') {
    throw new Error('Voucher ini sudah pernah ditukar sebelumnya.');
  }

  const now = new Date();
  if (
    voucher.status === 'EXPIRED' ||
    new Date(voucher.expires_at).getTime() < now.getTime()
  ) {
    voucher.status = 'EXPIRED';
    persistState(state);
    throw new Error('Voucher ini sudah melewati masa berlaku.');
  }

  voucher.status = 'REDEEMED';
  voucher.redeemed_at = now.toISOString();
  persistState(state);

  const owner = state.users[voucher.owner_phone];
  return {
    voucher: clone(voucher),
    owner_name: owner?.name ?? voucher.owner_phone,
  };
}

/**
 * Create a shareable Group Order ("Patungan Ngopi") link where the host earns
 * accumulated stamps & points from the collective order.
 */
export async function createGroupOrder(
  input: CreateGroupOrderInput,
): Promise<GroupOrderRecord> {
  await delay(200);
  const state = loadState();
  const normalizedPhone = normalizeWhatsAppPhone(input.host_phone);

  const host = state.users[normalizedPhone];
  if (!host) {
    throw new Error(
      'Login dengan WhatsApp terlebih dahulu untuk membuat Group Order.',
    );
  }

  const validItems = input.items.filter((i) => i.quantity > 0);
  if (validItems.length === 0) {
    throw new Error(
      'Tambahkan minimal 1 pesanan kopi untuk memulai Group Order.',
    );
  }

  const lineItems: GroupOrderLineItem[] = [];
  let totalAmount = 0;
  let bonusStamps = 0;

  for (const item of validItems) {
    const menu = state.catalog.menu_items.find((m) => m.id === item.menu_id);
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

  const estimatedStamps =
    Math.floor(totalAmount / state.catalog.stamp_rule_idr) + bonusStamps;
  const estimatedPoints = Math.floor(totalAmount / 1000);

  const now = new Date();
  const groupId = `GRP-${randomAlphaNum(6)}`;
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://kopisquad.app';

  const groupOrder: GroupOrderRecord = {
    group_id: groupId,
    title: input.title.trim() || `Ngopi Bareng ${host.name}`,
    share_link: `${origin}/?group=${groupId}&ref=${host.referral_code}`,
    host_phone: host.phone,
    host_name: host.name,
    items: lineItems,
    total_amount_idr: totalAmount,
    estimated_stamps: estimatedStamps,
    estimated_points: estimatedPoints,
    status: 'OPEN',
    created_at: now.toISOString(),
    expires_at: addMinutesIso(now, 60),
  };

  state.groupOrders.unshift(groupOrder);
  persistState(state);

  return clone(groupOrder);
}
