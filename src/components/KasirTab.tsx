import {useState} from 'react';
import {
  CheckCircle2,
  Flame,
  IdCard,
  Minus,
  Plus,
  Receipt,
  Search,
  ShieldCheck,
  Store,
  TicketCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  processPosTransaction,
  redeemVoucherAtPos,
} from '../services/mockApi';
import type {
  CatalogConfig,
  ProcessPosTransactionResult,
  RedeemVoucherAtPosResult,
  TransactionRecord,
  UserProfile,
  VoucherRecord,
} from '../types/database';

interface KasirTabProps {
  mode: 'pos' | 'voucher';
  adminUser: UserProfile;
  catalog: CatalogConfig | null;
  customers: UserProfile[];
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

function formatDateTimeShort(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function normalizeSearchDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function KasirTab({
  mode,
  adminUser,
  catalog,
  customers,
  posTransactions,
  activeCustomerVouchers,
  onDataRefresh,
  onToast,
}: KasirTabProps) {
  // Member lookup + POS state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [posError, setPosError] = useState<string | null>(null);
  const [lastResult, setLastResult] =
    useState<ProcessPosTransactionResult | null>(null);

  // Voucher validator state
  const [voucherCodeInput, setVoucherCodeInput] = useState('');
  const [isValidatingVoucher, setIsValidatingVoucher] = useState(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [voucherSuccess, setVoucherSuccess] =
    useState<RedeemVoucherAtPosResult | null>(null);

  const menuItems = catalog?.menu_items ?? [];
  const stampRule = catalog?.stamp_rule_idr ?? 25000;
  const selectedCustomer = selectedPhone
    ? (customers.find((c) => c.phone === selectedPhone) ?? null)
    : null;

  const query = searchQuery.trim().toLowerCase();
  const queryDigits = normalizeSearchDigits(query);
  const filteredCustomers = (
    query
      ? customers.filter(
          (c) =>
            c.member_id.toLowerCase().includes(query) ||
            c.name.toLowerCase().includes(query) ||
            (queryDigits.length > 0 && c.phone.includes(queryDigits)),
        )
      : customers
  ).slice(0, 6);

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

  const handleSelectCustomer = (phone: string) => {
    setSelectedPhone(phone);
    setPosError(null);
    setLastResult(null);
  };

  const handleProcessTransaction = async () => {
    setPosError(null);
    if (!selectedCustomer) {
      setPosError('Cari dan pilih member terlebih dahulu.');
      return;
    }
    const items = Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([menu_id, quantity]) => ({menu_id, quantity}));

    if (items.length === 0) {
      setPosError('Pilih minimal 1 menu untuk menyimpan transaksi.');
      return;
    }

    setIsProcessing(true);
    setLastResult(null);
    try {
      const result = await processPosTransaction({
        phone: selectedCustomer.phone,
        items,
      });
      setCart({});
      setLastResult(result);
      await onDataRefresh();
      onToast(
        `Transaksi ${result.user.name} tersimpan: +${result.transaction.stamps_earned} stamp & +${result.transaction.points_earned} poin.`,
      );
    } catch (err) {
      setPosError(
        err instanceof Error ? err.message : 'Gagal menyimpan transaksi.',
      );
    } finally {
      setIsProcessing(false);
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

  return (
    <section aria-label="Kasir POV Admin" className="space-y-4">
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
                ? 'Kasir POS · Update Poin Member'
                : 'Validasi Voucher Pelanggan'}
            </h1>
          </div>
        </div>
      </div>

      {mode === 'pos' ? (
        <div className="space-y-4">
          {/* Member Lookup Card */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-900">
                <IdCard className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                <span>Cari Member</span>
              </h2>
              <span className="text-[11px] text-stone-500">
                ID Member / No. WA / Nama
              </span>
            </div>

            {selectedCustomer ? (
              <div className="rounded-2xl border border-amber-300 bg-[#FAF7F2] p-3.5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-stone-900 truncate">
                      {selectedCustomer.name}
                    </p>
                    <p className="font-mono text-base font-bold tracking-wider text-[#D97706]">
                      {selectedCustomer.member_id}
                    </p>
                    <p className="text-[11px] text-stone-500 tabular-nums">
                      {selectedCustomer.phone}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPhone(null);
                      setSearchQuery('');
                    }}
                    className="min-h-[36px] rounded-xl border border-stone-300 bg-white px-3 text-[11px] font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer shrink-0"
                  >
                    Ganti
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
                  <div className="rounded-xl bg-white border border-stone-200 py-2">
                    <p className="text-[10px] font-semibold text-stone-500">
                      Stamp
                    </p>
                    <p className="text-sm font-bold text-[#D97706]">
                      {selectedCustomer.stamps_count}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-stone-200 py-2">
                    <p className="text-[10px] font-semibold text-stone-500">
                      Poin
                    </p>
                    <p className="text-sm font-bold text-[#15803D]">
                      {selectedCustomer.points_balance.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-stone-200 py-2">
                    <p className="text-[10px] font-semibold text-stone-500">
                      Streak
                    </p>
                    <p className="text-sm font-bold text-stone-900">
                      {selectedCustomer.streak_days} hari
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Contoh: KS-7890 atau 0812..."
                    aria-label="Cari member"
                    className="w-full min-h-[46px] rounded-xl border border-stone-300 bg-white pl-9 pr-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/20"
                  />
                </div>

                {filteredCustomers.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    Member tidak ditemukan. Pastikan pelanggan sudah login di
                    aplikasi.
                  </p>
                ) : (
                  <ul className="divide-y divide-stone-100">
                    {filteredCustomers.map((cust) => (
                      <li key={cust.phone}>
                        <button
                          type="button"
                          onClick={() => handleSelectCustomer(cust.phone)}
                          className="w-full min-h-[52px] py-2 flex items-center justify-between gap-3 text-left hover:bg-stone-50 rounded-xl px-1 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-stone-900 truncate">
                              {cust.name}{' '}
                              <span className="font-mono text-[#D97706]">
                                · {cust.member_id}
                              </span>
                            </p>
                            <p className="text-[11px] text-stone-500 tabular-nums">
                              {cust.stamps_count} stamp ·{' '}
                              {cust.points_balance.toLocaleString('id-ID')} poin
                            </p>
                          </div>
                          <UserCheck
                            className="h-4 w-4 shrink-0 text-stone-400"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>

          {/* Mini POS Menu Builder */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-stone-900">
                Input Pesanan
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
              disabled={
                isProcessing ||
                !selectedCustomer ||
                cartSummary.totalItems === 0
              }
              onClick={handleProcessTransaction}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 text-sm font-bold text-white hover:bg-green-800 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {isProcessing
                  ? 'Menyimpan Transaksi...'
                  : selectedCustomer
                    ? `Simpan & Update Poin ${selectedCustomer.name}`
                    : 'Pilih Member Terlebih Dahulu'}
              </span>
            </button>
          </div>

          {/* Last Transaction Result */}
          {lastResult && (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-4 space-y-2 text-xs">
              <p className="inline-flex items-center gap-1.5 font-bold text-[#15803D]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Transaksi Tersimpan · Poin Langsung Masuk</span>
              </p>
              <p className="text-stone-700 tabular-nums">
                <strong>{lastResult.user.name}</strong> ({lastResult.user.member_id}):
                +{lastResult.transaction.stamps_earned} stamp &amp; +
                {lastResult.transaction.points_earned} poin
              </p>
              <p className="text-stone-700 tabular-nums">
                Saldo terbaru:{' '}
                <strong>{lastResult.user.stamps_count} Stamp</strong> ·{' '}
                <strong>
                  {lastResult.user.points_balance.toLocaleString('id-ID')} Poin
                </strong>
              </p>
              {lastResult.streak_bonus_points > 0 && (
                <p className="inline-flex items-center gap-1 font-semibold text-[#D97706] tabular-nums">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Bonus Streak {lastResult.user.streak_days} hari: +
                    {lastResult.streak_bonus_points} Poin
                  </span>
                </p>
              )}
              {lastResult.referral_payout && (
                <p className="inline-flex items-center gap-1 font-semibold text-[#15803D] tabular-nums">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Payout Referral: Tier 1 +
                    {lastResult.referral_payout.tier1_bonus} pts
                    {lastResult.referral_payout.tier2_bonus > 0
                      ? ` · Tier 2 +${lastResult.referral_payout.tier2_bonus} pts`
                      : ''}
                  </span>
                </p>
              )}
            </div>
          )}

          {/* Recent POS Transactions */}
          {posTransactions.length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2.5">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700">
                <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Riwayat Transaksi Kasir Terbaru</span>
              </h3>
              <ul className="divide-y divide-stone-100">
                {posTransactions.slice(0, 5).map((tx) => {
                  const owner = tx.claimed_by_phone
                    ? customers.find((c) => c.phone === tx.claimed_by_phone)
                    : null;
                  return (
                    <li
                      key={tx.tx_id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-stone-900 truncate">
                          {tx.items_summary}
                        </p>
                        <p className="text-[11px] text-stone-500 tabular-nums">
                          {formatDateTimeShort(tx.claimed_at ?? tx.created_at)}{' '}
                          ·{' '}
                          {owner
                            ? `${owner.name} (${owner.member_id})`
                            : tx.claimed_by_phone ?? '-'}
                        </p>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <p className="text-xs font-semibold text-stone-900">
                          {formatRupiah(tx.amount_idr)}
                        </p>
                        <p className="text-[10px] font-bold text-[#15803D]">
                          +{tx.points_earned} pts · +{tx.stamps_earned} stp
                        </p>
                      </div>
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
                Masukkan Kode Voucher Pelanggan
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
