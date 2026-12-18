import {
  Award,
  Coffee,
  Database,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {formatWhatsAppDisplay} from '../services/mockApi';
import type {
  CatalogConfig,
  TransactionRecord,
  UserProfile,
} from '../types/database';

interface AdminDashboardTabProps {
  adminUser: UserProfile;
  customers: UserProfile[];
  catalog: CatalogConfig | null;
  posTransactions: TransactionRecord[];
  activeVoucherCount: number;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function AdminDashboardTab({
  adminUser,
  customers,
  catalog,
  posTransactions,
  activeVoucherCount,
}: AdminDashboardTabProps) {
  const claimedTxs = posTransactions.filter((tx) => tx.status === 'CLAIMED');
  const totalRevenue = claimedTxs.reduce((sum, tx) => sum + tx.amount_idr, 0);

  return (
    <section aria-label="Dashboard Profil Admin" className="space-y-4">
      {/* Explicit Admin Profile Card */}
      <div className="rounded-2xl bg-[#2C1810] p-5 text-[#FAF7F2] shadow-md space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Profil Akun · Peran: Admin</span>
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight">
              {adminUser.name}
            </h1>
            <p className="text-xs font-mono text-stone-300 tabular-nums">
              {formatWhatsAppDisplay(adminUser.phone)}
            </p>
          </div>
          <span className="text-[11px] font-bold text-[#FAF7F2] bg-white/12 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0">
            POV Admin
          </span>
        </div>

        <p className="text-xs leading-relaxed text-stone-300">
          Akun ini memiliki akses khusus pengelola kedai: kasir lookup member & update poin POS
          dinamis, memvalidasi voucher pelanggan, memantau pelanggan paling
          loyal, dan mengelola dokumen katalog tunggal.
        </p>
      </div>

      {/* Store Summary Metrics */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-stone-200 bg-white p-3.5 text-center">
          <p className="text-lg font-bold text-stone-900 tabular-nums">
            {customers.length}
          </p>
          <p className="text-[11px] text-stone-500">Pelanggan</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-3.5 text-center">
          <p className="text-lg font-bold text-[#15803D] tabular-nums">
            {activeVoucherCount}
          </p>
          <p className="text-[11px] text-stone-500">Voucher Aktif</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-3.5 text-center">
          <p className="text-sm font-bold text-[#D97706] tabular-nums pt-0.5">
            {formatRupiah(totalRevenue)}
          </p>
          <p className="mt-0.5 text-[11px] text-stone-500">Omzet Klaim</p>
        </div>
      </div>

      {/* Loyal Customers List */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-stone-900">
              Daftar Pelanggan Loyal
            </h2>
          </div>
          <span className="text-[11px] text-stone-500">Koleksi users</span>
        </div>

        <ul className="divide-y divide-stone-100">
          {customers.map((cust) => (
            <li
              key={cust.phone}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-stone-900 truncate">
                  {cust.name}{' '}
                  <span className="font-normal text-stone-500">
                    (Pelanggan)
                  </span>
                </p>
                <p className="text-[11px] font-mono text-stone-500 tabular-nums">
                  {cust.phone} · Streak {cust.streak_days} hr
                </p>
              </div>
              <div className="text-right shrink-0 tabular-nums">
                <p className="text-xs font-bold text-[#D97706]">
                  {cust.stamps_count} Stamp
                </p>
                <p className="text-[11px] font-semibold text-[#15803D]">
                  {cust.points_balance.toLocaleString('id-ID')} pts
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Single Catalog Document Overview */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#2C1810]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-stone-900">
              Katalog Tunggal (config/catalog)
            </h2>
          </div>
          <span className="text-[11px] text-stone-500">1 Firestore Read</span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-[#FAF7F2] border border-stone-200 p-3 flex items-center gap-2.5">
            <Coffee className="h-4 w-4 text-[#D97706] shrink-0" />
            <div className="tabular-nums">
              <p className="font-bold text-stone-900">
                {catalog?.menu_items.length ?? 0} Menu POS
              </p>
              <p className="text-[11px] text-stone-500">
                1 stp / {formatRupiah(catalog?.stamp_rule_idr ?? 25000)}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF7F2] border border-stone-200 p-3 flex items-center gap-2.5">
            <Award className="h-4 w-4 text-[#15803D] shrink-0" />
            <div className="tabular-nums">
              <p className="font-bold text-stone-900">
                {catalog?.rewards.length ?? 0} Hadiah
              </p>
              <p className="text-[11px] text-stone-500">Minuman &amp; Merch</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
