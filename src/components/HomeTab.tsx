import {useState} from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Coffee,
  Flame,
  Gift,
  LogIn,
  QrCode,
  Receipt,
  Ticket,
} from 'lucide-react';
import {formatWhatsAppDisplay} from '../services/mockApi';
import type {
  AppTab,
  ClaimTransactionQRResult,
  TransactionRecord,
  UserProfile,
} from '../types/database';
import {ScanQRModal} from './ScanQRModal';

interface HomeTabProps {
  currentUser: UserProfile | null;
  transactions: TransactionRecord[];
  unclaimedTransactions: TransactionRecord[];
  activeVoucherCount: number;
  onOpenLogin: () => void;
  onNavigateTab: (tab: AppTab) => void;
  onDataRefresh: () => Promise<void>;
  onToast: (message: string) => void;
}

const STAMP_SLOTS = Array.from({length: 10}, (_, index) => index + 1);

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateShort(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatDateTimeShort(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function daysUntil(iso: string): number {
  const diff = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

export function HomeTab({
  currentUser,
  transactions,
  unclaimedTransactions,
  activeVoucherCount,
  onOpenLogin,
  onNavigateTab,
  onDataRefresh,
  onToast,
}: HomeTabProps) {
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);

  const handleClaimSuccess = (result: ClaimTransactionQRResult) => {
    void onDataRefresh();
    const bonusNote =
      result.streak_bonus_points > 0
        ? ` (+${result.streak_bonus_points} bonus streak!)`
        : '';
    onToast(
      `+${result.transaction.stamps_earned} Stamp & +${result.transaction.points_earned} Poin masuk${bonusNote}`,
    );
  };

  if (!currentUser) {
    return (
      <section aria-label="Beranda Tamu KopiSquad" className="space-y-4">
        <div className="rounded-2xl bg-[#2C1810] p-5 text-[#FAF7F2] shadow-md space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#D97706]">
            <Coffee className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              Kumpulkan 10 Stamp, Gratis Kopi Pilihanmu
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
              Masuk di bawah 10 detik cukup dengan nomor WhatsApp. Scan QR di
              kasir untuk mengumpulkan stamp, poin belanja, dan bonus Coffee
              Squad.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 text-sm font-semibold text-white hover:bg-amber-700 active:scale-[0.98] transition cursor-pointer"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Masuk via Nomor WhatsApp</span>
          </button>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
          <h2 className="text-sm font-bold text-stone-900">
            Keuntungan Member KopiSquad
          </h2>
          <ul className="space-y-2.5 text-xs text-stone-600">
            <li className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
              <span>Belanja minimal Rp25.000 dapat 1 Stamp (+1 bonus menu signature).</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
              <span>Setiap Rp1.000 = 1 Poin untuk tukar add-on atau merchandise.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
              <span>Ngopi 3 hari berturut-turut otomatis dapat bonus +20 Poin.</span>
            </li>
          </ul>
        </div>
      </section>
    );
  }

  const filledStamps = Math.min(10, currentUser.stamps_count);
  const surplusStamps = Math.max(0, currentUser.stamps_count - 10);
  const canRedeemFreeCoffee = currentUser.stamps_count >= 10;
  const expiryDaysLeft = daysUntil(currentUser.points_expires_at);
  const streakStep = currentUser.streak_days === 0 ? 0 : ((currentUser.streak_days - 1) % 3) + 1;
  const recentFiveTransactions = transactions.slice(0, 5);
  const activeQrCount = unclaimedTransactions.filter(
    (tx) =>
      tx.status === 'UNCLAIMED' &&
      new Date(tx.expires_at).getTime() > Date.now(),
  ).length;

  return (
    <section aria-label="Kartu Member KopiSquad" className="space-y-4">
      {/* Hero Digital Loyalty Card */}
      <div className="rounded-2xl bg-[#2C1810] p-5 text-[#FAF7F2] shadow-lg space-y-5">
        {/* Top Row: Identity + Points Balance */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-amber-300">
              Profil Akun · Peran: Pelanggan
            </p>
            <h1 className="mt-0.5 text-lg font-bold tracking-tight truncate">
              {currentUser.name}
            </h1>
            <p className="text-xs font-mono text-stone-300 tabular-nums">
              {formatWhatsAppDisplay(currentUser.phone)}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[11px] font-medium text-stone-300">Saldo Poin</p>
            <p className="text-2xl font-bold leading-tight text-[#D97706] tabular-nums">
              {currentUser.points_balance.toLocaleString('id-ID')}
            </p>
            <p className="mt-0.5 inline-flex items-center justify-end gap-1 text-[11px] text-stone-300 tabular-nums">
              <CalendarClock className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>
                s/d {formatDateShort(currentUser.points_expires_at)}
              </span>
            </p>
          </div>
        </div>

        {/* 10-Slot Digital Stamp Grid (5x2) */}
        <div className="rounded-2xl bg-white/8 p-4 border border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#FAF7F2] tabular-nums">
              Stamp Kopi: {filledStamps} / 10
              {surplusStamps > 0 ? ` (+${surplusStamps} ekstra)` : ''}
            </span>
            {canRedeemFreeCoffee ? (
              <button
                type="button"
                onClick={() => onNavigateTab('rewards')}
                className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
              >
                <span>Siap Tukar</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <span className="text-[11px] text-stone-300 tabular-nums">
                {10 - filledStamps} lagi gratis kopi
              </span>
            )}
          </div>

          <div
            className="grid grid-cols-5 gap-2.5"
            role="list"
            aria-label={`Progress ${filledStamps} dari 10 stamp`}
          >
            {STAMP_SLOTS.map((slot) => {
              const isFilled = slot <= filledStamps;
              const isRewardSlot = slot === 10;
              return (
                <div
                  key={slot}
                  role="listitem"
                  aria-label={
                    isFilled
                      ? `Stamp ${slot} terisi`
                      : isRewardSlot
                        ? 'Slot 10 hadiah kopi gratis'
                        : `Stamp ${slot} belum terisi`
                  }
                  className={`flex aspect-square flex-col items-center justify-center rounded-full border transition-all ${
                    isFilled
                      ? 'border-[#D97706] bg-[#D97706] text-white shadow-sm'
                      : isRewardSlot
                        ? 'border-dashed border-amber-400/70 bg-amber-500/10 text-amber-300'
                        : 'border-dashed border-white/25 bg-white/5 text-stone-400'
                  }`}
                >
                  {isFilled ? (
                    <Coffee className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                  ) : isRewardSlot ? (
                    <Gift className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <span className="text-xs font-semibold tabular-nums">
                      {slot}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Habit Streak + Expiry Notice */}
        <div className="flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Flame className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-[#FAF7F2] tabular-nums">
                Habit Streak: {currentUser.streak_days} Hari
              </p>
              <p className="text-[11px] text-stone-300 tabular-nums">
                {streakStep}/3 hari menuju bonus +20 poin
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={`h-2 w-5 rounded-full ${
                  step <= streakStep ? 'bg-[#D97706]' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Primary CTA: Scan QR Klaim */}
        <button
          type="button"
          onClick={() => setIsScanModalOpen(true)}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#D97706] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-amber-700 active:scale-[0.98] transition cursor-pointer"
        >
          <QrCode className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Scan QR Klaim</span>
          {activeQrCount > 0 && (
            <span className="ml-0.5 text-xs font-semibold text-amber-100 tabular-nums">
              ({activeQrCount} aktif)
            </span>
          )}
        </button>
      </div>

      {/* Compact Quick Links Row */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('rewards')}
          className="flex min-h-[56px] items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-3 text-left hover:border-amber-600/50 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-xs font-bold text-stone-900">Voucher Saya</p>
            <p className="text-[11px] font-semibold text-[#15803D] tabular-nums">
              {activeVoucherCount} siap pakai
            </p>
          </div>
          <Ticket
            className="h-5 w-5 shrink-0 text-[#15803D]"
            aria-hidden="true"
          />
        </button>

        <div className="flex min-h-[56px] items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-stone-900">Masa Poin</p>
            <p className="text-[11px] text-stone-500 tabular-nums">
              Sisa {expiryDaysLeft} hari
            </p>
          </div>
          <CalendarClock
            className="h-5 w-5 shrink-0 text-[#D97706]"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* 5 Riwayat Transaksi Terakhir */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-stone-500" aria-hidden="true" />
            <h2 className="text-sm font-bold text-stone-900">
              5 Transaksi Terakhir
            </h2>
          </div>
          <span className="text-[11px] text-stone-500 tabular-nums">
            Total {currentUser.lifetime_points.toLocaleString('id-ID')} pts
          </span>
        </div>

        {recentFiveTransactions.length === 0 ? (
          <div className="py-6 text-center space-y-2">
            <p className="text-xs font-medium text-stone-600">
              Belum ada riwayat transaksi yang diklaim.
            </p>
            <p className="text-[11px] text-stone-500">
              Tekan tombol <strong className="text-stone-700">Scan QR Klaim</strong> di atas setelah pesan kopi di kasir.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {recentFiveTransactions.map((tx) => (
              <li
                key={tx.tx_id}
                className="flex items-start justify-between gap-3 py-3 first:pt-3 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-stone-900 line-clamp-1">
                    {tx.items_summary}
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-500 tabular-nums">
                    {formatDateTimeShort(tx.claimed_at ?? tx.created_at)} ·{' '}
                    {formatRupiah(tx.amount_idr)}
                  </p>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <p className="text-xs font-bold text-[#15803D]">
                    +{tx.points_earned} pts
                  </p>
                  <p className="text-[11px] font-semibold text-[#D97706]">
                    +{tx.stamps_earned} stamp
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Scan QR Klaim Modal */}
      <ScanQRModal
        isOpen={isScanModalOpen}
        user={currentUser}
        unclaimedTransactions={unclaimedTransactions}
        onClose={() => setIsScanModalOpen(false)}
        onClaimSuccess={handleClaimSuccess}
        onDemoQrCreated={onDataRefresh}
      />
    </section>
  );
}
