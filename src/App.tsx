/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useState} from 'react';
import {Coffee, LogIn, ShieldCheck, User} from 'lucide-react';
import {AdminDashboardTab} from './components/AdminDashboardTab';
import {BottomNav} from './components/BottomNav';
import {HomeTab} from './components/HomeTab';
import {KasirTab} from './components/KasirTab';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {RewardsTab} from './components/RewardsTab';
import {SquadTab} from './components/SquadTab';
import {WhatsAppLoginModal} from './components/WhatsAppLoginModal';
import {
  DEMO_ADMIN_PHONE,
  DEMO_CUSTOMER_PHONE,
  getAllActiveVouchers,
  getAllCustomers,
  getCatalog,
  getCurrentUser,
  getGroupOrders,
  getPosTransactions,
  getUserTransactions,
  getUserVouchers,
  loginWithWhatsApp,
} from './services/mockApi';
import type {
  AppTab,
  CatalogConfig,
  GroupOrderRecord,
  TransactionRecord,
  UserProfile,
  VoucherRecord,
} from './types/database';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [catalog, setCatalog] = useState<CatalogConfig | null>(null);
  const [vouchers, setVouchers] = useState<VoucherRecord[]>([]);
  const [allActiveVouchers, setAllActiveVouchers] = useState<
    Array<VoucherRecord & {owner_name: string}>
  >([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [posTransactions, setPosTransactions] = useState<TransactionRecord[]>(
    [],
  );
  const [groupOrders, setGroupOrders] = useState<GroupOrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSwitchingPov, setIsSwitchingPov] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const hydrateData = useCallback(async (showSkeleton = false) => {
    if (showSkeleton) setIsLoading(true);
    try {
      const [user, catalogDoc, posTxs, allCusts, allActVouchers] =
        await Promise.all([
          getCurrentUser(),
          getCatalog(),
          getPosTransactions(10),
          getAllCustomers(),
          getAllActiveVouchers(),
        ]);

      setCurrentUser(user);
      setCatalog(catalogDoc);
      setPosTransactions(posTxs);
      setCustomers(allCusts);
      setAllActiveVouchers(allActVouchers);

      if (user) {
        const [userTxs, userVouchers, userGroups] = await Promise.all([
          getUserTransactions(user.phone, 10),
          getUserVouchers(user.phone),
          getGroupOrders(user.phone),
        ]);
        setTransactions(userTxs);
        setVouchers(userVouchers);
        setGroupOrders(userGroups);
      } else {
        setTransactions([]);
        setVouchers([]);
        setGroupOrders([]);
      }
    } finally {
      if (showSkeleton) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void hydrateData(true);
  }, [hydrateData]);

  // Keep activeTab aligned with active account role
  useEffect(() => {
    if (!currentUser) {
      if (
        activeTab === 'kasir-pos' ||
        activeTab === 'kasir-voucher' ||
        activeTab === 'admin-overview'
      ) {
        setActiveTab('home');
      }
      return;
    }

    if (
      currentUser.role === 'admin' &&
      (activeTab === 'home' || activeTab === 'rewards' || activeTab === 'squad')
    ) {
      setActiveTab('kasir-pos');
    } else if (
      currentUser.role === 'customer' &&
      (activeTab === 'kasir-pos' ||
        activeTab === 'kasir-voucher' ||
        activeTab === 'admin-overview')
    ) {
      setActiveTab('home');
    }
  }, [currentUser, activeTab]);

  const handleAuthSuccess = (
    user: UserProfile | null,
    meta?: {isNewUser?: boolean; welcomeVoucher?: VoucherRecord | null},
  ) => {
    if (user) {
      setActiveTab(user.role === 'admin' ? 'kasir-pos' : 'home');
    } else {
      setActiveTab('home');
    }
    void hydrateData(false);

    if (!user) {
      showToast('Berhasil keluar dari sesi.');
      return;
    }
    if (meta?.welcomeVoucher) {
      showToast(
        `Selamat datang ${user.name}! Voucher diskon Rp5.000 sudah masuk.`,
      );
    } else if (meta?.isNewUser) {
      showToast(`Akun Pelanggan untuk ${user.name} berhasil dibuat.`);
    } else {
      showToast(
        `Masuk sebagai ${user.name} (${user.role === 'admin' ? 'Admin' : 'Pelanggan'}).`,
      );
    }
  };

  const handleSwitchPov = async (targetRole: 'customer' | 'admin') => {
    if (currentUser?.role === targetRole) return;
    setIsSwitchingPov(true);
    try {
      const targetPhone =
        targetRole === 'admin' ? DEMO_ADMIN_PHONE : DEMO_CUSTOMER_PHONE;
      const result = await loginWithWhatsApp({phone: targetPhone});
      setActiveTab(targetRole === 'admin' ? 'kasir-pos' : 'home');
      await hydrateData(false);
      showToast(
        `Beralih ke POV ${result.user.role === 'admin' ? 'Admin' : 'Pelanggan'} (${result.user.name}).`,
      );
    } finally {
      setIsSwitchingPov(false);
    }
  };

  const activeRole = currentUser?.role ?? 'customer';
  const activeCustomerVouchers = vouchers.filter((v) => v.status === 'ACTIVE');
  const unclaimedTransactions = posTransactions.filter(
    (tx) => tx.status === 'UNCLAIMED',
  );

  return (
    <div className="min-h-screen bg-[#EDE7DF]">
      {/* Mobile-First Frame per .agent/design.md */}
      <div className="relative mx-auto flex min-h-screen w-full max-w-[430px] flex-col border-x border-stone-200 bg-[#FAF7F2] shadow-2xl">
        {/* Top Espresso App Bar */}
        <header className="sticky top-0 z-30 bg-[#2C1810] text-[#FAF7F2]">
          <div className="flex h-14 items-center justify-between gap-2 px-4">
            <button
              type="button"
              onClick={() =>
                setActiveTab(activeRole === 'admin' ? 'kasir-pos' : 'home')
              }
              className="inline-flex min-h-[44px] items-center gap-2 font-display text-lg font-bold tracking-tight text-[#FAF7F2] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Coffee className="h-5 w-5 text-[#D97706]" aria-hidden="true" />
              <span>KopiSquad</span>
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton variant="header-dark" />
              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="inline-flex min-h-[44px] max-w-[175px] items-center gap-1.5 rounded-xl bg-[#D97706] px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
              >
                {currentUser ? (
                  <>
                    {currentUser.role === 'admin' ? (
                      <ShieldCheck
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <User
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{currentUser.name}</span>
                  </>
                ) : (
                  <>
                    <LogIn
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Masuk WA</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 1-Tap POV Switcher Bar (Pelanggan vs Admin) */}
          <div className="border-t border-white/10 bg-[#22120B] px-4 py-2">
            <div
              role="group"
              aria-label="Pilih sudut pandang prototipe"
              className="grid grid-cols-2 gap-1.5 rounded-xl bg-white/10 p-1"
            >
              <button
                type="button"
                disabled={isSwitchingPov}
                onClick={() => void handleSwitchPov('customer')}
                className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activeRole === 'customer'
                    ? 'bg-[#FAF7F2] text-[#2C1810] shadow-xs'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>POV Pelanggan</span>
              </button>

              <button
                type="button"
                disabled={isSwitchingPov}
                onClick={() => void handleSwitchPov('admin')}
                className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activeRole === 'admin'
                    ? 'bg-[#D97706] text-white shadow-xs'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <ShieldCheck
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>POV Admin</span>
              </button>
            </div>
          </div>
        </header>

        {/* Contextual Toast Notification */}
        {toastMessage && (
          <div className="px-4 pt-3">
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl bg-[#15803D] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm"
            >
              {toastMessage}
            </div>
          </div>
        )}

        {/* Main Scrollable Viewport */}
        <main className="flex-1 px-4 py-4 pb-6 space-y-4">
          {isLoading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-56 rounded-2xl bg-stone-200/80" />
              <div className="h-20 rounded-2xl bg-stone-200/70" />
              <div className="h-32 rounded-2xl bg-stone-200/60" />
            </div>
          ) : activeRole === 'admin' && currentUser ? (
            /* ADMIN POV SCREENS */
            <>
              {activeTab === 'kasir-pos' && (
                <KasirTab
                  mode="pos"
                  adminUser={currentUser}
                  catalog={catalog}
                  posTransactions={posTransactions}
                  activeCustomerVouchers={allActiveVouchers}
                  onDataRefresh={() => hydrateData(false)}
                  onToast={showToast}
                />
              )}

              {activeTab === 'kasir-voucher' && (
                <KasirTab
                  mode="voucher"
                  adminUser={currentUser}
                  catalog={catalog}
                  posTransactions={posTransactions}
                  activeCustomerVouchers={allActiveVouchers}
                  onDataRefresh={() => hydrateData(false)}
                  onToast={showToast}
                />
              )}

              {activeTab === 'admin-overview' && (
                <AdminDashboardTab
                  adminUser={currentUser}
                  customers={customers}
                  catalog={catalog}
                  posTransactions={posTransactions}
                  activeVoucherCount={allActiveVouchers.length}
                />
              )}
            </>
          ) : (
            /* CUSTOMER POV SCREENS */
            <>
              {activeTab === 'home' && (
                <HomeTab
                  currentUser={currentUser}
                  transactions={transactions}
                  unclaimedTransactions={unclaimedTransactions}
                  activeVoucherCount={activeCustomerVouchers.length}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  onNavigateTab={setActiveTab}
                  onDataRefresh={() => hydrateData(false)}
                  onToast={showToast}
                />
              )}

              {activeTab === 'rewards' && (
                <RewardsTab
                  currentUser={currentUser}
                  catalog={catalog}
                  vouchers={vouchers}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  onDataRefresh={() => hydrateData(false)}
                  onToast={showToast}
                />
              )}

              {activeTab === 'squad' && (
                <SquadTab
                  currentUser={currentUser}
                  catalog={catalog}
                  groupOrders={groupOrders}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  onDataRefresh={() => hydrateData(false)}
                  onToast={showToast}
                />
              )}
            </>
          )}
        </main>

        {/* Role-Specific Bottom Navigation Bar */}
        <BottomNav
          role={activeRole}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          activeVoucherCount={
            activeRole === 'admin'
              ? allActiveVouchers.length
              : activeCustomerVouchers.length
          }
        />

        {/* Quick WhatsApp Login & Account Switcher Modal */}
        <WhatsAppLoginModal
          isOpen={isLoginModalOpen}
          currentUser={currentUser}
          onClose={() => setIsLoginModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />

        <OfflineIndicator />
      </div>
    </div>
  );
}
