import {useEffect, useState} from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  Minus,
  Plus,
  QrCode,
  ScanLine,
  ShieldCheck,
  Store,
  TicketCheck,
  Users,
} from 'lucide-react';
import {
  claimTransactionQR,
  createPosTransaction,
  DEMO_CUSTOMER_PHONE,
  redeemVoucherAtPos,
} from '../services/mockApi';
import type {
  CatalogConfig,
  ClaimTransactionQRResult,
  RedeemVoucherAtPosResult,
  TransactionRecord,
  UserProfile,
  VoucherRecord,
} from '../types/database';
import {QrCodeMatrix} from './QrCodeMatrix';

interface KasirTabProps {
  mode: 'pos' | 'voucher';
  adminUser: UserProfile;
  catalog: CatalogConfig | null;
  posTransactions: TransactionRecord[];
  activeCustomerVouchers: Array<VoucherRecord & {owner_name: string}>;
  onDataRefresh: () => Promise<void>;
  onToast: (message: string) => void;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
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

export function KasirTab({
  mode,
  adminUser,
  catalog,
  posTransactions,
  activeCustomerVouchers,
  onDataRefresh,
  onToast,
}: KasirTabProps) {
  // POS cart & QR state
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeTxId, setActiveTxId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSimulatingScan, setIsSimulatingScan] = useState(false);
  const [posError, setPosError] = useState<string | null>(null);
  const [lastClaimResult, setLastClaimResult] =
    useState<ClaimTransactionQRResult | null>(null);

  // Voucher validator state
  const [voucherCodeInput, setVoucherCodeInput] = useState('');
  const [isValidatingVoucher, setIsValidatingVoucher] = useState(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [voucherSuccess, setVoucherSuccess] =
    useState<RedeemVoucherAtPosResult | null>(null);

  // Live 1s countdown ticker
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const menuItems = catalog?.menu_items ?? [];
  const stampRule = catalog?.stamp_rule_idr ?? 25000;

  const displayedTx =
    posTransactions.find((tx) => tx.tx_id === activeTxId) ??
    posTransactions.find((tx) => tx.status === 'UNCLAIMED') ??
    posTransactions[0] ??
    null;

  const updateCart = (menuId: string, delta: number) => {
    setCart((prev) => {
      const nextVal = Math.max(0, (prev[menuId] ?? 0) + delta);
      const next = {...prev};
      if (nextVal === 0) {
        delete next[menuId];
      } else {
        next[menuId] = nextVal;
      }
      return next;
    });
  };

  const cartSummary = menuItems.reduce(
    (acc, item) => {
      const qty = cart[item.id] ?? 0;
      if (qty > 0) {
        acc.totalItems += qty;
        acc.totalAmount += item.price * qty;
        acc.bonusStamps += item.bonus_stamp * qty;
      }
      return acc;
    },
    {totalItems: 0, totalAmount: 0, bonusStamps: 0},
  );

  const previewStamps =
    Math.floor(cartSummary.totalAmount / stampRule) + cartSummary.bonusStamps;
  const previewPoints = Math.floor(cartSummary.totalAmount / 1000);

  const handleCreateTransaction = async () => {
    setPosError(null);
    setLastClaimResult(null);
    const items = Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([menu_id, quantity]) => ({menu_id, quantity}));

    if (items.length === 0) {
      setPosError('Pilih minimal 1 menu untuk membuat QR transaksi.');
      return;
    }

    setIsGenerating(true);
    try {
      const createdTx = await createPosTransaction({items});
      setCart({});
      setActiveTxId(createdTx.tx_id);
      await onDataRefresh();
      onToast(`QR Transaksi ${createdTx.qr_token} diterbitkan (15 menit).`);
    } catch (err) {
      setPosError(
        err instanceof Error ? err.message : 'Gagal membuat QR transaksi.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSimulateCustomerScan = async (tx: TransactionRecord) => {
    setPosError(null);
    setIsSimulatingScan(true);
    try {
      const result = await claimTransactionQR({
        qr_token: tx.qr_token,
        phone: DEMO_CUSTOMER_PHONE,
      });
      setLastClaimResult(result);
      await onDataRefresh();
      onToast(
        `Simulasi scan sukses! Akun Pelanggan dapat +${result.transaction.stamps_earned} stamp & +${result.transaction.points_earned} poin.`,
      );
    } catch (err) {
      setPosError(
        err instanceof Error ? err.message : 'Simulasi scan QR gagal.',
      );
    } finally {
      setIsSimulatingScan(false);
    }
  };

  const handleValidateVoucher = async (event: React.FormEvent) => {
    event.preventDefault();
    setVoucherError(null);
    setVoucherSuccess(null);
    setIsValidatingVoucher(true);
    try {
      const res = await redeemVoucherAtPos({voucher_id: voucherCodeInput});
      setVoucherSuccess(res);
      setVoucherCodeInput('');
      await onDataRefresh();
      onToast(`Voucher ${res.voucher.voucher_id} berhasil divalidasi!`);
    } catch (err) {
      setVoucherError(
        err instanceof Error ? err.message : 'Gagal memvalidasi voucher.',
      );
    } finally {
      setIsValidatingVoucher(false);
    }
  };

  const isDisplayedTxExpired =
    displayedTx !== null &&
    (displayedTx.status === 'EXPIRED' ||
      (displayedTx.status === 'UNCLAIMED' &&
        new Date(displayedTx.expires_at).getTime() <= nowMs));

  return (
    <section aria-label="Kasir Simulator POV Admin" className="space-y-4">
      {/* Explicit Admin Role Header */}
      <div className="rounded-2xl bg-[#2C1810] p-4 text-[#FAF7F2] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#D97706]">
            {mode === 'pos' ? (
              <Store className="h-5 w-5" aria-hidden="true" />
            ) : (
              <TicketCheck className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{adminUser.name} · Peran: Admin</span>
            </p>
            <h1 className="text-sm font-bold tracking-tight truncate">
              {mode === 'pos'
                ? 'Kasir POS & QR Dinamis'
                : 'Validasi Voucher Pelanggan'}
            </h1>
          </div>
        </div>
      </div>

      {mode === 'pos' ? (
        <div className="space-y-4">
          {/* Active Dynamic QR Display Card */}
          {displayedTx && (
            <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-stone-500">
                    QR Transaksi Dinamis · {displayedTx.tx_id}
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-stone-900">
                    {displayedTx.items_summary}
                  </p>
                </div>
                <span
                  className={`text-[11px] font-bold whitespace-nowrap shrink-0 ${
                    displayedTx.status === 'CLAIMED'
                      ? 'text-[#15803D]'
                      : isDisplayedTxExpired
                        ? 'text-red-600'
                        : 'text-[#D97706]'
                  }`}
                >
                  {displayedTx.status === 'CLAIMED'
                    ? 'Sudah Diklaim'
                    : isDisplayedTxExpired
                      ? 'Kedaluwarsa'
                      : 'Siap Dipindai'}
                </span>
              </div>

              {/* White Padded QR Display per .agent/design.md */}
              <div className="flex flex-col items-center rounded-2xl bg-[#FAF7F2] py-5 px-4 border border-stone-200 space-y-3">
                <QrCodeMatrix
                  value={displayedTx.qr_token}
                  size={172}
                  label={`QR Transaksi ${displayedTx.qr_token}`}
                />
                <div className="text-center space-y-1">
                  <p className="font-mono text-lg font-bold tracking-wider text-stone-900">
                    {displayedTx.qr_token}
                  </p>
                  <p className="text-xs text-stone-600 tabular-nums">
                    {formatRupiah(displayedTx.amount_idr)} · +
                    {displayedTx.stamps_earned} Stamp · +
                    {displayedTx.points_earned} Poin
                  </p>
                  {displayedTx.status === 'UNCLAIMED' &&
                    !isDisplayedTxExpired && (
                      <p className="inline-flex items-center gap-1 text-xs font-bold text-[#D97706] tabular-nums">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Berlaku {formatCountdown(displayedTx.expires_at, nowMs)}
                        </span>
                      </p>
                    )}
                </div>
              </div>

              {/* Simulate Customer Scan Button */}
              {displayedTx.status === 'UNCLAIMED' && !isDisplayedTxExpired ? (
                <button
                  type="button"
                  disabled={isSimulatingScan}
                  onClick={() => handleSimulateCustomerScan(displayedTx)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 text-sm font-bold text-white hover:bg-amber-700 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
                >
                  <ScanLine className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSimulatingScan
                      ? 'Memproses Klaim...'
                      : 'Simulasikan Pelanggan Scan QR Ini'}
                  </span>
                </button>
              ) : (
                <div className="rounded-xl bg-green-50 border border-green-200 px-3.5 py-2.5 text-xs text-stone-700 flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#15803D]"
                    aria-hidden="true"
                  />
                  <span>
                    {displayedTx.status === 'CLAIMED'
                      ? `QR sekali pakai ini telah diklaim oleh akun Pelanggan (${displayedTx.claimed_by_phone}).`
                      : 'QR sudah melewati batas 15 menit. Buat transaksi baru di bawah.'}
                  </span>
                </div>
              )}

              {/* Live Feedback after Simulation */}
              {lastClaimResult &&
                lastClaimResult.transaction.tx_id === displayedTx.tx_id && (
                  <div className="rounded-xl bg-[#FAF7F2] border border-stone-200 p-3 space-y-1.5 text-xs">
                    <p className="font-bold text-[#15803D]">
                      Ledger Pelanggan Terupdate:
                    </p>
                    <p className="text-stone-700 tabular-nums">
                      • {lastClaimResult.user.name} (Pelanggan):{' '}
                      <strong>{lastClaimResult.user.stamps_count} Stamp</strong>{' '}
                      &amp;{' '}
                      <strong>
                        {lastClaimResult.user.points_balance.toLocaleString('id-ID')}{' '}
                        Poin
                      </strong>
                    </p>
                    {lastClaimResult.streak_bonus_points > 0 && (
                      <p className="inline-flex items-center gap-1 text-[#D97706] font-semibold tabular-nums">
                        <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Bonus Streak {lastClaimResult.user.streak_days} hari: +
                          {lastClaimResult.streak_bonus_points} Poin
                        </span>
                      </p>
                    )}
                    {lastClaimResult.referral_payout && (
                      <p className="inline-flex items-center gap-1 text-[#15803D] font-semibold tabular-nums">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Payout Referral: Tier 1 +
                          {lastClaimResult.referral_payout.tier1_bonus} pts
                          {lastClaimResult.referral_payout.tier2_bonus > 0
                            ? ` · Tier 2 +${lastClaimResult.referral_payout.tier2_bonus} pts`
                            : ''}
                        </span>
                      </p>
                    )}
                  </div>
                )}
            </div>
          )}

          {/* Mini POS Menu Builder */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-stone-900">
                Input Pesanan Baru (Mini POS)
              </h2>
              <span className="text-[11px] text-stone-500 tabular-nums">
                1 Stamp / {formatRupiah(stampRule)}
              </span>
            </div>

            <ul className="divide-y divide-stone-100">
              {menuItems.map((item) => {
                const qty = cart[item.id] ?? 0;
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-stone-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-stone-500 tabular-nums">
                        {formatRupiah(item.price)}
                        {item.bonus_stamp > 0 ? (
                          <span className="font-semibold text-[#D97706]">
                            {' '}
                            · +{item.bonus_stamp} bonus stamp
                          </span>
                        ) : null}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCart(item.id, -1)}
                        disabled={qty === 0}
                        aria-label={`Kurangi ${item.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 disabled:opacity-35 cursor-pointer"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-stone-900 tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCart(item.id, 1)}
                        aria-label={`Tambah ${item.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#2C1810] text-white hover:bg-[#3d2318] cursor-pointer"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            {cartSummary.totalItems > 0 && (
              <div className="rounded-xl bg-[#FAF7F2] border border-stone-200 p-3 flex items-center justify-between gap-3 text-xs tabular-nums">
                <div>
                  <p className="text-stone-500">
                    Total ({cartSummary.totalItems} item)
                  </p>
                  <p className="text-sm font-bold text-stone-900">
                    {formatRupiah(cartSummary.totalAmount)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#D97706]">
                    +{previewStamps} Stamp
                  </p>
                  <p className="font-bold text-[#15803D]">
                    +{previewPoints} Poin
                  </p>
                </div>
              </div>
            )}

            {posError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {posError}
              </div>
            )}

            <button
              type="button"
              disabled={isGenerating || cartSummary.totalItems === 0}
              onClick={handleCreateTransaction}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#2C1810] px-4 text-sm font-bold text-white hover:bg-[#3d2318] active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              <span>
                {isGenerating ? 'Menerbitkan QR...' : 'Generate QR Transaksi'}
              </span>
            </button>
          </div>

          {/* Recent POS Transactions Selector */}
          {posTransactions.length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-stone-700">
                Riwayat QR Kasir Terbaru
              </h3>
              <ul className="divide-y divide-stone-100">
                {posTransactions.slice(0, 5).map((tx) => {
                  const selected = displayedTx?.tx_id === tx.tx_id;
                  return (
                    <li key={tx.tx_id} className="py-2 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setActiveTxId(tx.tx_id)}
                        className={`w-full min-h-[44px] rounded-xl px-2.5 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          selected ? 'bg-[#FAF7F2]' : 'hover:bg-stone-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-bold text-stone-900">
                            {tx.qr_token}
                          </p>
                          <p className="text-[11px] text-stone-500 truncate">
                            {tx.items_summary}
                          </p>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <p className="text-xs font-semibold text-stone-900">
                            {formatRupiah(tx.amount_idr)}
                          </p>
                          <p
                            className={`text-[10px] font-bold ${
                              tx.status === 'CLAIMED'
                                ? 'text-[#15803D]'
                                : tx.status === 'EXPIRED'
                                  ? 'text-red-600'
                                  : 'text-[#D97706]'
                            }`}
                          >
                            {tx.status}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      ) : (
        /* Voucher Validator at POS */
        <div className="space-y-4">
          <form
            onSubmit={handleValidateVoucher}
            className="rounded-2xl border border-stone-200 bg-white p-4 space-y-4"
          >
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                Scan / Input Kode Voucher Pelanggan
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Validasi kode voucher dari layar Pelanggan sebelum menyerahkan
                minuman atau merchandise.
              </p>
            </div>

            <div>
              <label
                htmlFor="kasir-voucher-input"
                className="block text-xs font-semibold text-stone-700 mb-1.5"
              >
                Kode Voucher
              </label>
              <input
                id="kasir-voucher-input"
                type="text"
                value={voucherCodeInput}
                onChange={(event) =>
                  setVoucherCodeInput(event.target.value.toUpperCase())
                }
                placeholder="Contoh: VCH-7721"
                className="w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3.5 font-mono text-sm uppercase text-stone-900 placeholder:normal-case placeholder:font-sans placeholder:text-stone-400 focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/20"
              />
            </div>

            {voucherError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {voucherError}
              </div>
            )}

            {voucherSuccess && (
              <div
                role="status"
                className="rounded-2xl border border-green-200 bg-green-50 p-4 space-y-1.5"
              >
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Voucher Sah &amp; Berhasil Ditukar!</span>
                </p>
                <p className="text-sm font-bold text-stone-900">
                  {voucherSuccess.voucher.reward_title}
                </p>
                <p className="text-xs text-stone-600">
                  Pemilik: <strong>{voucherSuccess.owner_name}</strong> · Kode{' '}
                  <span className="font-mono font-semibold">
                    {voucherSuccess.voucher.voucher_id}
                  </span>
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isValidatingVoucher || !voucherCodeInput.trim()}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 text-sm font-bold text-white hover:bg-green-800 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
            >
              <TicketCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {isValidatingVoucher
                  ? 'Memvalidasi...'
                  : 'Validasi & Tukar Voucher'}
              </span>
            </button>
          </form>

          {/* Active Customer Vouchers Quick-Fill */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2.5">
            <h3 className="text-xs font-bold text-stone-700">
              Voucher Aktif Milik Pelanggan (Siap Uji Validasi)
            </h3>
            {activeCustomerVouchers.length === 0 ? (
              <p className="text-xs text-stone-500">
                Belum ada voucher aktif. Beralih ke POV Pelanggan lalu tukarkan
                hadiah di tab Rewards untuk mencoba validator ini.
              </p>
            ) : (
              <div className="space-y-2">
                {activeCustomerVouchers.map((voucher) => (
                  <button
                    key={voucher.voucher_id}
                    type="button"
                    onClick={() => {
                      setVoucherCodeInput(voucher.voucher_id);
                      setVoucherError(null);
                      setVoucherSuccess(null);
                    }}
                    className="w-full min-h-[48px] rounded-xl border border-stone-200 bg-[#FAF7F2] px-3.5 py-2.5 text-left flex items-center justify-between gap-3 hover:border-amber-600/60 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-stone-900">
                        {voucher.voucher_id}{' '}
                        <span className="font-sans font-normal text-stone-500">
                          · {voucher.owner_name}
                        </span>
                      </p>
                      <p className="text-[11px] text-stone-600 truncate">
                        {voucher.reward_title}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#D97706] whitespace-nowrap shrink-0">
                      Isi Kode
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
