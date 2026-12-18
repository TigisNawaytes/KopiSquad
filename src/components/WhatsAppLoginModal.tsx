import {useEffect, useState} from 'react';
import {
  ArrowRight,
  CheckCircle2,
  LogOut,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import {
  formatWhatsAppDisplay,
  getDemoAccounts,
  loginWithWhatsApp,
  logoutWhatsApp,
  normalizeWhatsAppPhone,
} from '../services/mockApi';
import type {UserProfile, VoucherRecord} from '../types/database';

interface WhatsAppLoginModalProps {
  isOpen: boolean;
  currentUser: UserProfile | null;
  onClose: () => void;
  onAuthSuccess: (
    user: UserProfile | null,
    meta?: {isNewUser?: boolean; welcomeVoucher?: VoucherRecord | null},
  ) => void;
}

export function WhatsAppLoginModal({
  isOpen,
  currentUser,
  onClose,
  onAuthSuccess,
}: WhatsAppLoginModalProps) {
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [referralInput, setReferralInput] = useState('');
  const [showNewMemberFields, setShowNewMemberFields] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const demoAccounts = getDemoAccounts();

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const normalizedPreview = normalizeWhatsAppPhone(phoneInput);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result = await loginWithWhatsApp({
        phone: phoneInput,
        name: nameInput || undefined,
        referral_code: referralInput || undefined,
      });
      setPhoneInput('');
      setNameInput('');
      setReferralInput('');
      setShowNewMemberFields(false);
      onAuthSuccess(result.user, {
        isNewUser: result.is_new_user,
        welcomeVoucher: result.welcome_voucher,
      });
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal memproses login WhatsApp.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickSwitch = async (phone: string) => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const result = await loginWithWhatsApp({phone});
      onAuthSuccess(result.user, {isNewUser: false});
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal berpindah akun demo.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setIsSubmitting(true);
    try {
      await logoutWhatsApp();
      onAuthSuccess(null);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C1810]/55 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-login-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] rounded-t-3xl sm:rounded-2xl bg-white border border-stone-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="h-1.5 w-10 rounded-full bg-stone-300" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 border-b border-stone-200">
          <div>
            <h2
              id="wa-login-modal-title"
              className="text-lg font-bold tracking-tight text-stone-900"
            >
              Pilih POV Akun / Login WA
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Bandingkan tampilan Pelanggan dan Admin, atau masuk pakai nomor WA.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal login"
            className="inline-flex min-h-[44px] min-w-[44px] -mt-2 -mr-2 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-4 space-y-5">
          {currentUser && (
            <div className="rounded-2xl border border-stone-200 bg-[#FAF7F2] p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#D97706]">
                  Aktif sebagai:{' '}
                  {currentUser.role === 'admin' ? 'Admin' : 'Pelanggan'}
                </p>
                <p className="text-sm font-bold text-stone-900 truncate">
                  {currentUser.name}
                </p>
                <p className="text-xs font-mono text-stone-500 tabular-nums">
                  {formatWhatsAppDisplay(currentUser.phone)}
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleLogout}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>
          )}

          {/* Primary 2 POV Accounts Switcher */}
          <div>
            <p className="text-xs font-bold text-stone-700 mb-2.5 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
              <span>Akun Prototipe (2 POV: Pelanggan &amp; Admin)</span>
            </p>
            <div className="space-y-2">
              {demoAccounts.map((account) => {
                const isActive = currentUser?.phone === account.phone;
                const isAdmin = account.role === 'admin';
                return (
                  <button
                    key={account.phone}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleQuickSwitch(account.phone)}
                    className={`w-full min-h-[56px] rounded-xl border px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isActive
                        ? 'border-green-700 bg-green-50/70'
                        : 'border-stone-200 bg-white hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isAdmin
                            ? 'bg-[#2C1810] text-amber-300'
                            : 'bg-amber-100 text-[#D97706]'
                        }`}
                      >
                        {isAdmin ? (
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <User className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-stone-900 truncate">
                          {account.name}{' '}
                          <span className="text-xs font-semibold text-[#D97706]">
                            · {isAdmin ? 'Sebagai Admin' : 'Sebagai Pelanggan'}
                          </span>
                        </p>
                        <p className="text-[11px] text-stone-500 truncate">
                          {isAdmin
                            ? 'Akses Kasir POS, Update Poin Member, Validasi & Data Pelanggan'
                            : 'Akses Kartu Stamp, ID Member, Rewards & Coffee Squad'}
                        </p>
                      </div>
                    </div>
                    {isActive ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-green-700"
                        aria-hidden="true"
                      />
                    ) : (
                      <UserCheck
                        className="h-4 w-4 shrink-0 text-stone-400"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom WhatsApp Login Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 pt-3 border-t border-stone-200"
          >
            <div>
              <label
                htmlFor="wa-phone-input"
                className="block text-xs font-semibold text-stone-700 mb-1.5"
              >
                Atau Daftar / Masuk dengan Nomor WhatsApp Lain
              </label>
              <div className="relative">
                <MessageCircle
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-green-700"
                  aria-hidden="true"
                />
                <input
                  id="wa-phone-input"
                  type="tel"
                  inputMode="tel"
                  required
                  value={phoneInput}
                  onChange={(event) => setPhoneInput(event.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full min-h-[46px] rounded-xl border border-stone-300 bg-white pl-10 pr-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/20 tabular-nums"
                />
              </div>
              {normalizedPreview && (
                <p className="mt-1 text-[11px] text-stone-500 tabular-nums">
                  Format tersimpan:{' '}
                  <span className="font-mono text-stone-700">
                    {normalizedPreview}
                  </span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowNewMemberFields((prev) => !prev)}
              className="text-xs font-medium text-[#D97706] hover:text-amber-700 transition-colors cursor-pointer"
            >
              {showNewMemberFields
                ? 'Sembunyikan nama & kode referral'
                : '+ Member baru? Isi nama & kode referral (opsional)'}
            </button>

            {showNewMemberFields && (
              <div className="space-y-3 rounded-2xl border border-stone-200 bg-[#FAF7F2] p-3.5">
                <div>
                  <label
                    htmlFor="wa-name-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Nama Panggilan
                  </label>
                  <input
                    id="wa-name-input"
                    type="text"
                    value={nameInput}
                    onChange={(event) => setNameInput(event.target.value)}
                    placeholder="Contoh: Sari Kusuma"
                    className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="wa-referral-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Kode Referral Teman (Dapat Voucher Rp5.000)
                  </label>
                  <input
                    id="wa-referral-input"
                    type="text"
                    value={referralInput}
                    onChange={(event) =>
                      setReferralInput(event.target.value.toUpperCase())
                    }
                    placeholder="Contoh: PELA90 atau RINA10"
                    className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 font-mono text-sm uppercase text-stone-900 placeholder:normal-case placeholder:font-sans placeholder:text-stone-400 focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/20"
                  />
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !phoneInput.trim()}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-amber-700 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
            >
              <span>
                {isSubmitting ? 'Memverifikasi WhatsApp...' : 'Lanjut via WhatsApp'}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
