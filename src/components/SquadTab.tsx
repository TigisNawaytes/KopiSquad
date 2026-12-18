import {useState} from 'react';
import {
  Check,
  Coffee,
  Copy,
  Gift,
  Link2,
  LogIn,
  Minus,
  Plus,
  Share2,
  Users,
} from 'lucide-react';
import {createGroupOrder} from '../services/mockApi';
import type {
  CatalogConfig,
  GroupOrderRecord,
  UserProfile,
} from '../types/database';

interface SquadTabProps {
  currentUser: UserProfile | null;
  catalog: CatalogConfig | null;
  groupOrders: GroupOrderRecord[];
  onOpenLogin: () => void;
  onDataRefresh: () => Promise<void>;
  onToast: (message: string) => void;
}

type SquadSection = 'referral' | 'group-order';

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function SquadTab({
  currentUser,
  catalog,
  groupOrders,
  onOpenLogin,
  onDataRefresh,
  onToast,
}: SquadTabProps) {
  const [section, setSection] = useState<SquadSection>('referral');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Group Order form state
  const [groupTitle, setGroupTitle] = useState('');
  const [selectedQty, setSelectedQty] = useState<Record<string, number>>({});
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [groupError, setGroupError] = useState<string | null>(null);

  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://kopisquad.app';

  const copyText = async (text: string, key: string, toastText: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onToast(toastText);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      onToast('Gagal menyalin otomatis. Silakan salin manual.');
    }
  };

  if (!currentUser) {
    return (
      <section aria-label="Coffee Squad" className="space-y-4">
        <div className="rounded-2xl bg-[#2C1810] p-5 text-[#FAF7F2] shadow-md space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#D97706]">
            <Users className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">
              Ajak Coffee Squad, Traktir &amp; Ditraktir
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
              Masuk dengan WhatsApp untuk mendapatkan kode referral pribadimu
              (+25 poin Tier 1, +5 poin Tier 2) dan membuat tautan patungan
              Group Order bersama teman kantor.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 text-sm font-semibold text-white hover:bg-amber-700 cursor-pointer"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Masuk via Nomor WhatsApp</span>
          </button>
        </div>
      </section>
    );
  }

  const referralLink = `${origin}/?ref=${currentUser.referral_code}`;
  const menuItems = catalog?.menu_items ?? [];
  const stampRule = catalog?.stamp_rule_idr ?? 25000;

  const updateItemQty = (menuId: string, delta: number) => {
    setSelectedQty((prev) => {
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

  const draftSummary = menuItems.reduce(
    (acc, item) => {
      const qty = selectedQty[item.id] ?? 0;
      if (qty > 0) {
        acc.totalItems += qty;
        acc.totalAmount += item.price * qty;
        acc.bonusStamps += item.bonus_stamp * qty;
      }
      return acc;
    },
    {totalItems: 0, totalAmount: 0, bonusStamps: 0},
  );

  const estimatedStamps =
    Math.floor(draftSummary.totalAmount / stampRule) + draftSummary.bonusStamps;
  const estimatedPoints = Math.floor(draftSummary.totalAmount / 1000);

  const handleCreateGroupOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    setGroupError(null);
    const items = Object.entries(selectedQty)
      .filter(([, qty]) => qty > 0)
      .map(([menu_id, quantity]) => ({
        menu_id,
        quantity,
        ordered_by: currentUser.name,
      }));

    if (items.length === 0) {
      setGroupError('Pilih minimal 1 menu kopi untuk membuat tautan Group Order.');
      return;
    }

    setIsCreatingGroup(true);
    try {
      const created = await createGroupOrder({
        host_phone: currentUser.phone,
        title: groupTitle.trim() || `Patungan Kopi ${currentUser.name.split(' ')[0]}`,
        items,
      });
      setGroupTitle('');
      setSelectedQty({});
      await onDataRefresh();
      onToast(`Link Group Order ${created.group_id} siap dibagikan!`);
    } catch (err) {
      setGroupError(
        err instanceof Error ? err.message : 'Gagal membuat Group Order.',
      );
    } finally {
      setIsCreatingGroup(false);
    }
  };

  return (
    <section aria-label="Coffee Squad dan Group Order" className="space-y-4">
      {/* Segmented Switcher */}
      <div
        role="tablist"
        aria-label="Bagian Coffee Squad"
        className="grid grid-cols-2 rounded-2xl bg-stone-200/80 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={section === 'referral'}
          onClick={() => setSection('referral')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            section === 'referral'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Referral 2-Tier</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={section === 'group-order'}
          onClick={() => setSection('group-order')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            section === 'group-order'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Coffee className="h-4 w-4" aria-hidden="true" />
          <span className="tabular-nums">
            Group Order ({groupOrders.length})
          </span>
        </button>
      </div>

      {section === 'referral' ? (
        <div className="space-y-4">
          {/* Referral Code & Share Hero Card */}
          <div className="rounded-2xl bg-[#2C1810] p-5 text-[#FAF7F2] shadow-md space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium text-stone-300">
                  Kode Referral Coffee Squad
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-[#D97706]">
                  {currentUser.referral_code}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    currentUser.referral_code,
                    'ref-code',
                    'Kode referral berhasil disalin!',
                  )
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white/12 px-3.5 text-xs font-semibold text-[#FAF7F2] hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedKey === 'ref-code' ? (
                  <>
                    <Check className="h-4 w-4 text-amber-300" aria-hidden="true" />
                    <span>Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Salin Kode</span>
                  </>
                )}
              </button>
            </div>

            <div className="rounded-xl bg-white/8 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-stone-200 truncate">
                {referralLink}
              </span>
              <Link2
                className="h-4 w-4 shrink-0 text-stone-400"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                copyText(
                  `Yuk ngopi bareng di KopiSquad! Pakai kode referral ${currentUser.referral_code} lewat ${referralLink} biar langsung dapat voucher diskon Rp5.000 untuk kopi pertamamu.`,
                  'ref-link',
                  'Teks & tautan ajak teman siap ditempel di WhatsApp!',
                )
              }
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 text-sm font-bold text-white hover:bg-amber-700 active:scale-[0.98] transition cursor-pointer"
            >
              {copiedKey === 'ref-link' ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Link Ajakan Tersalin!</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span>Salin Link Ajak Teman (WhatsApp)</span>
                </>
              )}
            </button>
          </div>

          {/* 2-Tier Squad Stats */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-stone-200 bg-white p-3.5 text-center">
              <p className="text-xl font-bold text-stone-900 tabular-nums">
                {currentUser.squad_stats.tier1_count}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-stone-600">
                Teman Tier 1
              </p>
              <p className="text-[10px] text-[#D97706] font-medium tabular-nums">
                +25 pts / tx
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-3.5 text-center">
              <p className="text-xl font-bold text-stone-900 tabular-nums">
                {currentUser.squad_stats.tier2_count}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-stone-600">
                Squad Tier 2
              </p>
              <p className="text-[10px] text-[#D97706] font-medium tabular-nums">
                +5 pts / tx
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-3.5 text-center">
              <p className="text-xl font-bold text-[#15803D] tabular-nums">
                +{currentUser.squad_stats.total_bonus_earned.toLocaleString('id-ID')}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-stone-600">
                Total Komisi
              </p>
              <p className="text-[10px] text-stone-500">Poin masuk</p>
            </div>
          </div>

          {/* How 2-Tier Traktir & Ditraktir Works */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Gift className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-stone-900">
                Skema Traktir &amp; Ditraktir (Maks. 2 Tier)
              </h2>
            </div>

            <ul className="space-y-2.5 text-xs leading-relaxed text-stone-600">
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-[11px] font-bold text-[#D97706] pt-0.5">
                  T1
                </span>
                <span>
                  <strong className="text-stone-900">Ajak Langsung:</strong>{' '}
                  Temanmu dapat voucher diskon <strong className="text-stone-900">Rp5.000</strong>{' '}
                  saat daftar, dan kamu dapat <strong className="text-[#15803D]">+25 Poin</strong>{' '}
                  saat mereka belanja min. Rp25.000.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-[11px] font-bold text-[#D97706] pt-0.5">
                  T2
                </span>
                <span>
                  <strong className="text-stone-900">Bonus Jaringan:</strong>{' '}
                  Saat temanmu mengajak teman lainnya ngopi, kamu menerima{' '}
                  <strong className="text-[#15803D]">+5 Poin</strong>. Dibatasi
                  2 tingkat &amp; anti self-referral.
                </span>
              </li>
            </ul>
          </div>
        </div>
      ) : (
        /* Group Order Builder & Active Links */
        <div className="space-y-4">
          <form
            onSubmit={handleCreateGroupOrder}
            className="rounded-2xl border border-stone-200 bg-white p-4 space-y-4"
          >
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                Buat Link Patungan Ngopi (Group Order)
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Bagikan ke grup kantor/tongkrongan — seluruh stamp &amp; poin
                dari pesanan grup otomatis masuk ke akunmu sebagai host.
              </p>
            </div>

            <div>
              <label
                htmlFor="group-order-title"
                className="block text-xs font-semibold text-stone-700 mb-1.5"
              >
                Nama Sesi Patungan
              </label>
              <input
                id="group-order-title"
                type="text"
                value={groupTitle}
                onChange={(event) => setGroupTitle(event.target.value)}
                placeholder="Contoh: Kopi Sore Tim Desain"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/20"
              />
            </div>

            {/* Menu Picker */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-stone-700">
                Pilih Menu Awal Grup
              </p>
              <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200">
                {menuItems.map((item) => {
                  const qty = selectedQty[item.id] ?? 0;
                  return (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-stone-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-stone-500 tabular-nums">
                          {formatRupiah(item.price)}
                          {item.bonus_stamp > 0
                            ? ` · +${item.bonus_stamp} bonus stamp`
                            : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateItemQty(item.id, -1)}
                          disabled={qty === 0}
                          aria-label={`Kurangi ${item.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 disabled:opacity-35 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-stone-900 tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateItemQty(item.id, 1)}
                          aria-label={`Tambah ${item.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#2C1810] text-white hover:bg-[#3d2318] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {draftSummary.totalItems > 0 && (
              <div className="rounded-xl bg-[#FAF7F2] border border-stone-200 p-3 flex items-center justify-between gap-3 text-xs tabular-nums">
                <div>
                  <p className="text-stone-500">
                    Estimasi Total ({draftSummary.totalItems} item)
                  </p>
                  <p className="font-bold text-stone-900 text-sm">
                    {formatRupiah(draftSummary.totalAmount)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#D97706]">
                    +{estimatedStamps} Stamp
                  </p>
                  <p className="font-bold text-[#15803D]">
                    +{estimatedPoints} Poin Host
                  </p>
                </div>
              </div>
            )}

            {groupError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {groupError}
              </div>
            )}

            <button
              type="submit"
              disabled={isCreatingGroup || draftSummary.totalItems === 0}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 text-sm font-bold text-white hover:bg-amber-700 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
            >
              <Link2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {isCreatingGroup
                  ? 'Membuat Link...'
                  : 'Buat Link Group Order'}
              </span>
            </button>
          </form>

          {/* Active Group Orders List */}
          {groupOrders.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-stone-700">
                Link Group Order Aktif ({groupOrders.length})
              </h3>
              {groupOrders.map((group) => (
                <article
                  key={group.group_id}
                  className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold text-[#D97706]">
                        {group.group_id} · {group.status}
                      </p>
                      <h4 className="mt-0.5 text-sm font-bold text-stone-900 truncate">
                        {group.title}
                      </h4>
                      <p className="mt-0.5 text-[11px] text-stone-500">
                        {group.items
                          .map((i) => `${i.quantity}x ${i.name}`)
                          .join(', ')}
                      </p>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <p className="text-xs font-bold text-stone-900">
                        {formatRupiah(group.total_amount_idr)}
                      </p>
                      <p className="text-[11px] font-semibold text-[#15803D]">
                        +{group.estimated_stamps} stp · +{group.estimated_points} pts
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `Yuk ikut patungan "${group.title}" di KopiSquad! Tambahkan pesananmu di sini: ${group.share_link}`,
                        group.group_id,
                        `Link ${group.group_id} berhasil disalin!`,
                      )
                    }
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2C1810] px-3.5 text-xs font-semibold text-white hover:bg-[#3d2318] cursor-pointer"
                  >
                    {copiedKey === group.group_id ? (
                      <>
                        <Check className="h-4 w-4 text-amber-300" aria-hidden="true" />
                        <span>Link Group Order Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Salin Link Group Order</span>
                      </>
                    )}
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
