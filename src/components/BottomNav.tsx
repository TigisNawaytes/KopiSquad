import {Gift, Home, LayoutDashboard, Store, TicketCheck, Users} from 'lucide-react';
import type {AppTab, UserRole} from '../types/database';

interface BottomNavProps {
  role: UserRole;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  activeVoucherCount?: number;
}

const CUSTOMER_NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: typeof Home;
}> = [
  {id: 'home', label: 'Home', icon: Home},
  {id: 'rewards', label: 'Rewards', icon: Gift},
  {id: 'squad', label: 'Squad', icon: Users},
];

const ADMIN_NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: typeof Store;
}> = [
  {id: 'kasir-pos', label: 'Kasir POS', icon: Store},
  {id: 'kasir-voucher', label: 'Validasi', icon: TicketCheck},
  {id: 'admin-overview', label: 'Admin', icon: LayoutDashboard},
];

export function BottomNav({
  role,
  activeTab,
  onSelectTab,
  activeVoucherCount = 0,
}: BottomNavProps) {
  const items = role === 'admin' ? ADMIN_NAV_ITEMS : CUSTOMER_NAV_ITEMS;

  return (
    <nav
      aria-label={
        role === 'admin'
          ? 'Navigasi Admin & Kasir KopiSquad'
          : 'Navigasi Pelanggan KopiSquad'
      }
      className="sticky bottom-0 z-30 h-16 w-full border-t border-stone-200 bg-white/95 backdrop-blur-md"
    >
      <div className="grid h-full grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const showBadge =
            (item.id === 'rewards' || item.id === 'kasir-voucher') &&
            activeVoucherCount > 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D97706] ${
                isActive
                  ? 'text-[#D97706]'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 h-0.5 w-10 -translate-x-1/2 rounded-full bg-[#D97706]"
                />
              )}
              <span className="relative inline-flex">
                <Icon
                  className="h-5 w-5"
                  strokeWidth={isActive ? 2.25 : 1.85}
                  aria-hidden="true"
                />
                {showBadge && (
                  <span
                    aria-label={`${activeVoucherCount} voucher aktif`}
                    className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#15803D] px-1 text-[10px] font-bold text-white tabular-nums"
                  >
                    {activeVoucherCount}
                  </span>
                )}
              </span>
              <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
