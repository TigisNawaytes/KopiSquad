/**
 * Single Source of Truth — KopiSquad Data Schema & API Contracts
 * Synchronized 100% with `.agents/data_schema.md`
 */

export type UserRole = 'customer' | 'admin';

export interface UserSquadStats {
  tier1_count: number;
  tier2_count: number;
  total_bonus_earned: number;
}

/** Collection: `users/{phone}` */
export interface UserProfile {
  phone: string;
  member_id: string;
  name: string;
  role: UserRole;
  referral_code: string;
  referred_by_tier1: string | null;
  referred_by_tier2: string | null;
  stamps_count: number;
  points_balance: number;
  lifetime_points: number;
  streak_days: number;
  last_visit_date: string | null;
  points_expires_at: string;
  squad_stats: UserSquadStats;
  created_at: string;
}

export type TransactionStatus = 'CLAIMED';

export interface ReferralPayout {
  tier1_phone: string | null;
  tier1_bonus: number;
  tier2_phone: string | null;
  tier2_bonus: number;
}

/** Collection: `transactions/{tx_id}` — langsung tercatat CLAIMED saat kasir menyimpan */
export interface TransactionRecord {
  tx_id: string;
  amount_idr: number;
  items_summary: string;
  stamps_earned: number;
  points_earned: number;
  status: TransactionStatus;
  claimed_by_phone: string | null;
  referral_payout: ReferralPayout | null;
  created_at: string;
  claimed_at: string | null;
}

export type RewardCostType = 'STAMPS' | 'POINTS';
export type VoucherStatus = 'ACTIVE' | 'REDEEMED' | 'EXPIRED';

/** Collection: `vouchers/{voucher_id}` */
export interface VoucherRecord {
  voucher_id: string;
  owner_phone: string;
  reward_id: string;
  reward_title: string;
  cost_type: RewardCostType;
  cost_amount: number;
  status: VoucherStatus;
  created_at: string;
  expires_at: string;
  redeemed_at: string | null;
}

export type RewardCategory = 'Beverage' | 'Merchandise';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  bonus_stamp: number;
}

export interface RewardItem {
  id: string;
  title: string;
  category: RewardCategory;
  cost_type: RewardCostType;
  cost_amount: number;
  stock: number;
}

/** Single Document: `config/catalog` */
export interface CatalogConfig {
  updated_at: string;
  stamp_rule_idr: number;
  menu_items: MenuItem[];
  rewards: RewardItem[];
}

/** Group Order (Patungan Ngopi) */
export interface GroupOrderLineItem {
  menu_id: string;
  name: string;
  price: number;
  quantity: number;
  bonus_stamp: number;
  ordered_by?: string;
}

export type GroupOrderStatus = 'OPEN' | 'PAID' | 'CANCELLED';

export interface GroupOrderRecord {
  group_id: string;
  title: string;
  share_link: string;
  host_phone: string;
  host_name: string;
  items: GroupOrderLineItem[];
  total_amount_idr: number;
  estimated_stamps: number;
  estimated_points: number;
  status: GroupOrderStatus;
  created_at: string;
  expires_at: string;
}

/** API Request & Response Payloads (Firebase-swappable contracts) */
export interface LoginWithWhatsAppInput {
  phone: string;
  name?: string;
  referral_code?: string;
}

export interface LoginWithWhatsAppResult {
  user: UserProfile;
  is_new_user: boolean;
  welcome_voucher: VoucherRecord | null;
}

export interface PosOrderItemInput {
  menu_id: string;
  quantity: number;
}

/** Kasir memilih member lalu menyimpan transaksi + kredit poin dalam 1 langkah */
export interface ProcessPosTransactionInput {
  phone: string;
  items: PosOrderItemInput[];
}

export interface ProcessPosTransactionResult {
  transaction: TransactionRecord;
  user: UserProfile;
  streak_bonus_points: number;
  referral_payout: ReferralPayout | null;
}

export interface RedeemRewardInput {
  phone: string;
  reward_id: string;
}

export interface RedeemRewardResult {
  voucher: VoucherRecord;
  user: UserProfile;
  reward: RewardItem;
}

export interface RedeemVoucherAtPosInput {
  voucher_id: string;
}

export interface RedeemVoucherAtPosResult {
  voucher: VoucherRecord;
  owner_name: string;
}

export interface CreateGroupOrderItemInput {
  menu_id: string;
  quantity: number;
  ordered_by?: string;
}

export interface CreateGroupOrderInput {
  host_phone: string;
  title: string;
  items: CreateGroupOrderItemInput[];
}

export type CustomerTab = 'home' | 'rewards' | 'squad';
export type AdminTab = 'kasir-pos' | 'kasir-voucher' | 'admin-overview';
export type AppTab = CustomerTab | AdminTab;
