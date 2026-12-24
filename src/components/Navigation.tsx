import { BellOff, Clock, LineChart, Moon } from 'lucide-react';
import { NavTab } from '../types';

interface NavigationProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onStartWindDown: () => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: typeof Moon;
}> = [
  { id: 'tonight', label: '今晚', icon: Moon },
  { id: 'ritual', label: '儀式', icon: Clock },
  { id: 'focus', label: '專注', icon: BellOff },
  { id: 'insights', label: '紀錄', icon: LineChart },
];

export function DesktopTopBar({
  activeTab,
  onSelectTab,
  onStartWindDown,
}: NavigationProps) {
  return (
    <header className="hidden lg:block sticky top-0 z-30 border-b border-outline bg-surface/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-8 h-[68px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('tonight')}
          className="text-[20px] font-semibold tracking-tight text-primary whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md px-1"
        >
          OffNight
        </button>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav aria-label="主要導覽" className="flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-2 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-primary rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onStartWindDown}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          開始睡前緩衝
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  activeTab,
  onSelectTab,
}: Pick<NavigationProps, 'activeTab' | 'onSelectTab'>) {
  return (
    <nav
      aria-label="主要導覽"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container-low/95 backdrop-blur-md border-t border-outline pb-safe"
    >
      <div className="grid grid-cols-4 h-[64px] px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 text-[12px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Icon
                className="w-[21px] h-[21px]"
                strokeWidth={active ? 2.2 : 1.8}
                fill={active && item.id === 'tonight' ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
