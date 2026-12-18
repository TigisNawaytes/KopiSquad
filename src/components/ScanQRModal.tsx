import {useEffect, useState} from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  QrCode,
  ScanLine,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {claimTransactionQR, createPosTransaction} from '../services/mockApi';
import type {
  ClaimTransactionQRResult,
  TransactionRecord,
  UserProfile,
} from '../types/database';

interface ScanQRModalProps {
  isOpen: boolean;
  user: UserProfile | null;
  unclaimedTransactions: TransactionRecord[];
  onClose: () => void;
  onClaimSuccess: (result: ClaimTransactionQRResult) => void;
  onDemoQrCreated: () => Promise<void>;
}

function formatCountdown(expiresAt: string, nowMs: number): string {
  const diffSec = Math.max(
    0,
    Math.floor((new Date(expiresAt).getTime() - nowMs) / 1000),
  );
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ScanQRModal({
  isOpen,
  user,
  unclaimedTransactions,
  onClose,
  onClaimSuccess,
  onDemoQrCreated,
}: ScanQRModalProps) {
  const [tokenInput, setTokenInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreatingDemo, setIsCreatingDemo] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [claimResult, setClaimResult] =
    useState<ClaimTransactionQRResult | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setClaimResult(null);
    setNowMs(Date.now());

    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const activeQrList = unclaimedTransactions.filter(
    (tx) =>
      tx.status === 'UNCLAIMED' && new Date(tx.expires_at).getTime() > nowMs,
  );

  const executeClaim = async (rawToken: string) => {
    if (!user) {
      setErrorMessage('Masuk dengan nomor WhatsApp terlebih dahulu.');
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const result = await claimTransactionQR({
        qr_token: rawToken,
        phone: user.phone,
      });
      setClaimResult(result);
      setTokenInput('');
      onClaimSuccess(result);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal mengklaim QR transaksi.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await executeClaim(tokenInput);
  };

  const handleGenerateSampleQr = async () => {
    setErrorMessage(null);
    setIsCreatingDemo(true);
    try {
      const newTx = await createPosTransaction({
        items: [
          {menu_id: 'MN-02', quantity: 1},
          {menu_id: 'MN-01', quantity: 1},
        ],
      });
      setTokenInput(newTx.qr_token);
      await onDemoQrCreated();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal membuat QR contoh.',
      );
    } finally {
      setIsCreatingDemo(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C1810]/60 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-qr-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] rounded-t-3xl sm:rounded-2xl bg-white border border-stone-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Mobile grab bar */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="h-1.5 w-10 rounded-full bg-stone-300" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 border-b border-stone-200">
          <div>
            <h2
              id="scan-qr-modal-title"
              className="text-lg font-bold tracking-tight text-stone-900"
            >
              Scan QR Klaim Transaksi
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Pindai atau masukkan token QR dari layar Kasir (berlaku 15 menit).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal scan QR"
            className="inline-flex min-h-[44px] min-w-[44px] -mt-2 -mr-2 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-4 space-y-4">
          {claimResult ? (
            /* Success Summary View */
            <div className="space-y-4 py-1">
              <div className="rounded-2xl border border-green-200 bg-green-50/70 p-4 text-center space-y-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#15803D] text-white">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-stone-900">
                  Klaim QR Berhasil!
                </h3>
                <p className="text-xs text-stone-600">
                  {claimResult.transaction.items_summary}
                </p>
                <div className="pt-2 flex items-center justify-center gap-4 text-sm font-bold tabular-nums">
                  <span className="text-[#D97706]">
                    +{claimResult.transaction.stamps_earned} Stamp
                  </span>
                  <span aria-hidden="true" className="text-stone-300">
                    ·
                  </span>
                  <span className="text-[#15803D]">
                    +{claimResult.transaction.points_earned} Poin
                  </span>
                </div>
              </div>

              {claimResult.streak_bonus_points > 0 && (
                <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-stone-800">
                  <Flame
                    className="h-5 w-5 shrink-0 text-[#D97706]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold text-stone-900 tabular-nums">
                      Bonus Habit Streak {claimResult.user.streak_days} Hari!
                    </p>
                    <p className="text-stone-600 tabular-nums">
                      Tambahan +{claimResult.streak_bonus_points} poin masuk ke
                      saldomu.
                    </p>
                  </div>
                </div>
              )}

              {claimResult.referral_payout && (
                <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-[#FAF7F2] p-3.5 text-xs text-stone-700">
                  <Users
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <p className="font-semibold text-stone-900">
                      Bonus Coffee Squad Terkirim
                    </p>
                    <p className="tabular-nums text-stone-600">
                      Tier 1 (+{claimResult.referral_payout.tier1_bonus} pts)
                      {claimResult.referral_payout.tier2_bonus > 0
                        ? ` · Tier 2 (+${claimResult.referral_payout.tier2_bonus} pts)`
                        : ''}
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#2C1810] px-4 text-sm font-semibold text-white hover:bg-[#3d2318] cursor-pointer"
              >
                Selesai &amp; Lihat Kartu Stamp
              </button>
            </div>
          ) : (
            <>
              {/* Simulated Viewfinder */}
              <div className="relative overflow-hidden rounded-2xl bg-[#2C1810] p-5 text-center text-[#FAF7F2]">
                <div className="mx-auto flex h-28 w-28 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D97706]/80 bg-white/5">
                  <ScanLine
                    className="h-9 w-9 text-[#D97706]"
                    aria-hidden="true"
                  />
                  <span className="mt-1.5 text-[11px] font-medium text-stone-300">
                    Mode Simulasi Kamera
                  </span>
                </div>
                <p className="mt-3 text-xs text-stone-300">
                  Ketik token QR dari kasir atau pilih QR aktif di bawah untuk
                  simulasi pemindaian instan.
                </p>
              </div>

              {/* Manual Token Form */}
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="qr-token-input"
                    className="block text-xs font-semibold text-stone-700 mb-1.5"
                  >
                    Token QR Transaksi
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="qr-token-input"
                      type="text"
                      value={tokenInput}
                      onChange={(event) =>
                        setTokenInput(event.target.value.toUpperCase())
                      }
                      placeholder="Contoh: QR-KOPI2026"
                      className="min-h-[46px] flex-1 rounded-xl border border-stone-300 bg-white px-3.5 font-mono text-sm uppercase text-stone-900 placeholder:normal-case placeholder:font-sans placeholder:text-stone-400 focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/20"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting || !tokenInput.trim()}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#D97706] px-4 text-sm font-semibold text-white hover:bg-amber-700 active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? 'Klaim...' : 'Klaim'}
                    </button>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                  >
                    {errorMessage}
                  </div>
                )}
              </form>

              {/* Active Unclaimed POS QR Simulation List */}
              <div className="pt-2 border-t border-stone-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                    <Sparkles
                      className="h-3.5 w-3.5 text-[#D97706]"
                      aria-hidden="true"
                    />
                    <span>QR Aktif dari Kasir (Siap Simulasi Scan)</span>
                  </p>
                </div>

                {activeQrList.length > 0 ? (
                  <div className="space-y-2">
                    {activeQrList.slice(0, 3).map((tx) => (
                      <div
                        key={tx.tx_id}
                        className="rounded-2xl border border-stone-200 bg-[#FAF7F2] p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-bold text-stone-900">
                              {tx.qr_token}
                            </p>
                            <p className="mt-0.5 text-xs text-stone-600 line-clamp-1">
                              {tx.items_summary}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D97706] tabular-nums whitespace-nowrap shrink-0">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatCountdown(tx.expires_at, nowMs)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-stone-600 tabular-nums">
                          <span>
                            {formatRupiah(tx.amount_idr)} · +{tx.stamps_earned}{' '}
                            Stamp · +{tx.points_earned} Poin
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => executeClaim(tx.qr_token)}
                          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2C1810] px-3.5 text-xs font-semibold text-white hover:bg-[#3d2318] active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
                        >
                          <QrCode className="h-4 w-4" aria-hidden="true" />
                          <span>Simulasikan Scan QR Ini</span>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-stone-300 bg-[#FAF7F2] p-4 text-center space-y-2.5">
                    <p className="text-xs text-stone-500">
                      Belum ada QR aktif yang belum diklaim saat ini.
                    </p>
                    <button
                      type="button"
                      disabled={isCreatingDemo}
                      onClick={handleGenerateSampleQr}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 text-xs font-semibold text-stone-800 hover:bg-stone-50 cursor-pointer disabled:opacity-50"
                    >
                      <QrCode
                        className="h-4 w-4 text-[#D97706]"
                        aria-hidden="true"
                      />
                      <span>
                        {isCreatingDemo
                          ? 'Membuat QR...'
                          : 'Buat QR Transaksi Contoh'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
