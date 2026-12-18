import {useState} from 'react';
import {
  CheckCircle2,
  Coffee,
  Gift,
  LogIn,
  Package,
  QrCode,
  ShoppingBag,
  Ticket,
} from 'lucide-react';
import {redeemReward} from '../services/mockApi';
import type {
  CatalogConfig,
  RewardItem,
  UserProfile,
  VoucherRecord,
} from '../types/database';
import {VoucherQRModal} from './VoucherQRModal';

interface RewardsTabProps {
  currentUser: UserProfile | null;
  catalog: CatalogConfig | null;
  vouchers: VoucherRecord[];
  onOpenLogin: () => void;
  onDataRefresh: () => Promise<void>;
  onToast: (message: string) => void;
}

type RewardsViewMode = 'catalog' | 'vouchers';
type CategoryFilter = 'ALL' | 'Beverage' | 'Merchandise';

function formatDateShort(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

export function RewardsTab({
  currentUser,
  catalog,
  vouchers,
  onOpenLogin,
  onDataRefresh,
  onToast,
}: RewardsTabProps) {
  const [viewMode, setViewMode] = useState<RewardsViewMode>('catalog');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedVoucher, setSelectedVoucher] = useState<VoucherRecord | null>(
    null,
  );

  const activeVouchers = vouchers.filter((v) => v.status === 'ACTIVE');
  const pastVouchers = vouchers.filter((v) => v.status !== 'ACTIVE');

  const allRewards = catalog?.rewards ?? [];
  const filteredRewards =
    categoryFilter === 'ALL'
      ? allRewards
      : allRewards.filter((item) => item.category === categoryFilter);

  const canAfford = (reward: RewardItem): boolean => {
    if (!currentUser) return false;
    if (reward.stock <= 0) return false;
    return reward.cost_type === 'STAMPS'
      ? currentUser.stamps_count >= reward.cost_amount
      : currentUser.points_balance >= reward.cost_amount;
  };

  const getShortfallText = (reward: RewardItem): string | null => {
    if (!currentUser) return 'Masuk WA untuk menukar';
    if (reward.stock <= 0) return 'Stok habis';
    if (reward.cost_type === 'STAMPS') {
      const diff = reward.cost_amount - currentUser.stamps_count;
      return diff > 0 ? `Kurang ${diff} stamp` : null;
    }
    const diff = reward.cost_amount - currentUser.points_balance;
    return diff > 0
      ? `Kurang ${diff.toLocaleString('id-ID')} poin`
      : null;
  };

  const handleRedeem = async (reward: RewardItem) => {
    if (!currentUser) {
      onOpenLogin();
      return;
    }
    setErrorMessage(null);
    setRedeemingId(reward.id);
    try {
      const result = await redeemReward({
        phone: currentUser.phone,
        reward_id: reward.id,
      });
      await onDataRefresh();
      onToast(`Berhasil tukar! Voucher ${result.voucher.voucher_id} siap dipakai.`);
      setViewMode('vouchers');
      setSelectedVoucher(result.voucher);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal menukar hadiah.',
      );
    } finally {
      setRedeemingId(null);
    }
  };

  return (
    <section aria-label="Rewards dan Voucher Saya" className="space-y-4">
      {/* Compact Member Balance Header */}
      <div className="rounded-2xl bg-[#2C1810] p-4 text-[#FAF7F2] shadow-sm">
        {currentUser ? (
          <div className="grid grid-cols-2 divide-x divide-white/15">
            <div className="pr-3">
              <p className="text-[11px] text-stone-300">Stamp Tersedia</p>
              <p className="mt-0.5 text-xl font-bold text-[#D97706] tabular-nums">
                {currentUser.stamps_count}{' '}
                <span className="text-xs font-medium text-stone-300">Stamp</span>
              </p>
            </div>
            <div className="pl-4">
              <p className="text-[11px] text-stone-300">Poin Belanja</p>
              <p className="mt-0.5 text-xl font-bold text-[#FAF7F2] tabular-nums">
                {currentUser.points_balance.toLocaleString('id-ID')}{' '}
                <span className="text-xs font-medium text-stone-300">Poin</span>
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#FAF7F2]">
                Tukar Stamp &amp; Poin Jadi Hadiah
              </p>
              <p className="text-[11px] text-stone-300">
                Masuk WhatsApp untuk melihat saldo dan voucher aktif.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#D97706] px-3.5 text-xs font-semibold text-white hover:bg-amber-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Masuk</span>
            </button>
          </div>
        )}
      </div>

      {/* Primary View Segmented Control: Katalog vs Voucher Saya */}
      <div
        role="tablist"
        aria-label="Mode tampilan Rewards"
        className="grid grid-cols-2 rounded-2xl bg-stone-200/80 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'catalog'}
          onClick={() => setViewMode('catalog')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            viewMode === 'catalog'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Gift className="h-4 w-4" aria-hidden="true" />
          <span>Katalog Hadiah</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'vouchers'}
          onClick={() => setViewMode('vouchers')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            viewMode === 'vouchers'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Ticket className="h-4 w-4" aria-hidden="true" />
          <span className="tabular-nums">
            Voucher Saya ({activeVouchers.length})
          </span>
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {viewMode === 'catalog' ? (
        <div className="space-y-3">
          {/* Category Filter Buttons (Semua | Minuman | Merchandise) */}
          <div
            role="group"
            aria-label="Filter kategori hadiah"
            className="flex items-center gap-2"
          >
            {(
              [
                {id: 'ALL', label: 'Semua'},
                {id: 'Beverage', label: 'Minuman'},
                {id: 'Merchandise', label: 'Merchandise'},
              ] as const
            ).map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#2C1810] text-white'
                      : 'border border-stone-200 bg-white text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Reward Cards */}
          <div className="space-y-3">
            {filteredRewards.map((reward) => {
              const affordable = canAfford(reward);
              const shortfall = getShortfallText(reward);
              const isRedeeming = redeemingId === reward.id;
              const isMerch = reward.category === 'Merchandise';

              return (
                <article
                  key={reward.id}
                  className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        isMerch
                          ? 'bg-stone-100 text-[#2C1810]'
                          : 'bg-amber-50 text-[#D97706]'
                      }`}
                    >
                      {isMerch ? (
                        <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Coffee className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
                        <span>{isMerch ? 'Merchandise' : 'Minuman'}</span>
                        {reward.stock < 999 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              Sisa {reward.stock} unit
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-0.5 text-sm font-bold text-stone-900">
                        {reward.title}
                      </h3>
                      <p className="mt-1 text-xs font-bold text-[#D97706] tabular-nums">
                        {reward.cost_amount.toLocaleString('id-ID')}{' '}
                        {reward.cost_type === 'STAMPS' ? 'Stamp' : 'Poin'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-stone-100">
                    <span className="text-[11px] font-medium text-stone-500 tabular-nums">
                      {shortfall ?? 'Saldo mencukupi untuk ditukar'}
                    </span>
                    <button
                      type="button"
                      disabled={isRedeeming || (!!currentUser && !affordable)}
                      onClick={() => handleRedeem(reward)}
                      className={`inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
                        affordable || !currentUser
                          ? 'bg-[#D97706] text-white hover:bg-amber-700 active:scale-[0.98]'
                          : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      {isRedeeming
                        ? 'Menukar...'
                        : !currentUser
                          ? 'Masuk untuk Tukar'
                          : 'Tukar Hadiah'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        /* My Vouchers List */
        <div className="space-y-4">
          {!currentUser ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center space-y-3">
              <Ticket
                className="mx-auto h-8 w-8 text-stone-400"
                aria-hidden="true"
              />
              <p className="text-xs text-stone-600">
                Masuk dengan nomor WhatsApp untuk melihat daftar voucher aktifmu.
              </p>
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#D97706] px-4 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
              >
                Masuk via WhatsApp
              </button>
            </div>
          ) : (
            <>
              {/* Active Vouchers */}
              <div className="space-y-2.5">
                <h2 className="text-xs font-bold text-stone-700">
                  Voucher Aktif ({activeVouchers.length})
                </h2>

                {activeVouchers.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-5 text-center space-y-2.5">
                    <Package
                      className="mx-auto h-7 w-7 text-stone-400"
                      aria-hidden="true"
                    />
                    <p className="text-xs text-stone-600">
                      Belum ada voucher aktif. Tukarkan stamp atau poinmu di
                      Katalog Hadiah.
                    </p>
                    <button
                      type="button"
                      onClick={() => setViewMode('catalog')}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2C1810] px-4 text-xs font-semibold text-white hover:bg-[#3d2318] cursor-pointer"
                    >
                      Lihat Katalog Hadiah
                    </button>
                  </div>
                ) : (
                  activeVouchers.map((voucher) => (
                    <article
                      key={voucher.voucher_id}
                      className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#15803D]">
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>Siap Pakai</span>
                            <span aria-hidden="true" className="text-stone-300">
                              ·
                            </span>
                            <span className="font-mono text-stone-600">
                              {voucher.voucher_id}
                            </span>
                          </div>
                          <h3 className="mt-1 text-sm font-bold text-stone-900">
                            {voucher.reward_title}
                          </h3>
                          <p className="mt-0.5 text-[11px] text-stone-500 tabular-nums">
                            Berlaku s/d {formatDateShort(voucher.expires_at)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedVoucher(voucher)}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#2C1810] px-4 text-xs font-semibold text-white hover:bg-[#3d2318] active:scale-[0.98] transition cursor-pointer"
                      >
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                        <span>Tampilkan QR Voucher</span>
                      </button>
                    </article>
                  ))
                )}
              </div>

              {/* Redeemed / Expired History */}
              {pastVouchers.length > 0 && (
                <div className="space-y-2 pt-1">
                  <h2 className="text-xs font-bold text-stone-500">
                    Riwayat Voucher ({pastVouchers.length})
                  </h2>
                  <div className="rounded-2xl border border-stone-200 bg-white divide-y divide-stone-100">
                    {pastVouchers.map((voucher) => (
                      <div
                        key={voucher.voucher_id}
                        className="flex items-center justify-between gap-3 p-3.5 opacity-75"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-stone-800 truncate">
                            {voucher.reward_title}
                          </p>
                          <p className="text-[11px] font-mono text-stone-500 tabular-nums">
                            {voucher.voucher_id} ·{' '}
                            {voucher.redeemed_at
                              ? `Dipakai ${formatDateShort(voucher.redeemed_at)}`
                              : 'Kedaluwarsa'}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold text-stone-500 whitespace-nowrap shrink-0">
                          {voucher.status === 'REDEEMED'
                            ? 'Terpakai'
                            : 'Kedaluwarsa'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Scannable Voucher QR Modal */}
      <VoucherQRModal
        voucher={selectedVoucher}
        onClose={() => setSelectedVoucher(null)}
      />
    </section>
  );
}
