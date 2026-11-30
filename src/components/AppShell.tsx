import {
  Activity,
  CalendarCheck2,
  Dumbbell,
  Leaf,
  Moon,
  Settings,
  ShoppingBasket,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { formatVnDate } from '../domain/dateUtils';
import { getDayContext } from '../domain/timeline';
import type { TabKey } from '../domain/types';
import { useApp } from '../state/AppContext';
import { MicroBreakBar } from './MicroBreakBar';

const NAV_ITEMS: Array<{ key: TabKey; label: string; shortLabel: string; icon: typeof CalendarCheck2 }> = [
  { key: 'dashboard', label: 'Hôm nay & Tổng quan', shortLabel: 'Hôm nay', icon: CalendarCheck2 },
  { key: 'progress', label: 'Tiến độ & Auto-Coach', shortLabel: 'Tiến độ', icon: Activity },
  { key: 'meals', label: 'Thực đơn 0 tủ lạnh', shortLabel: 'Thực đơn', icon: UtensilsCrossed },
  { key: 'grocery', label: 'Đi chợ & Ngân sách', shortLabel: 'Đi chợ', icon: ShoppingBasket },
  { key: 'workout', label: 'Tập luyện & Giấc ngủ', shortLabel: 'Tập & Ngủ', icon: Dumbbell },
];

export function AppShell({ children }: { children: ReactNode }) {
  const {
    state,
    todayKey,
    activeTab,
    setActiveTab,
    setSettingsOpen,
    toggleTheme,
    resetAllData,
  } = useApp();

  const todayCtx = getDayContext(todayKey, state.campaign);

  const countdownBadge =
    todayCtx.daysUntilCelebration > 0
      ? `Còn ${todayCtx.daysUntilCelebration} ngày tới Tết`
      : todayCtx.daysUntilCelebration === 0
        ? 'Mùng 1 Tết 2027!'
        : `Duy trì ngày ${todayCtx.dayNumber ?? ''}`;

  return (
    <div className="min-h-dvh bg-[#F4F7F5] text-[#14221C] dark:bg-[#0B1310] dark:text-[#ECF3EF]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-[#DFE7E2] bg-white px-4 py-5 dark:border-[#21352D] dark:bg-[#101B16] lg:flex">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#135D43] text-[#F0BA49]">
            <Leaf className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-base font-bold tracking-tight">GymDay 2027</div>
            <div className="truncate text-xs text-[#51635B] dark:text-[#94AAA0]">
              Nhật ký giảm mỡ bền vững
            </div>
          </div>
        </div>

        {/* Mini Campaign Countdown Pill */}
        <div className="mt-5 rounded-2xl border border-[#F0D58C] bg-[#FEF9EA] p-3.5 dark:border-[#4A3B18] dark:bg-[#231D10]">
          <div className="text-xs font-medium text-[#936112] dark:text-[#F0BA49]">
            {state.campaign.name}
          </div>
          <div className="mt-1 tabular-nums text-lg font-bold text-[#664106] dark:text-[#FCE7A8]">
            {countdownBadge}
          </div>
          <div className="mt-1 text-xs text-[#7D5714] dark:text-[#DFC075]">
            Đích: {formatVnDate(state.campaign.celebrationDate, true)} · Mốc ngủ {todayCtx.sleepTarget}
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Điều hướng chính" className="mt-5 flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#135D43] text-white dark:bg-[#1F7A58] dark:text-white'
                    : 'text-[#394A43] hover:bg-[#EEF7F3] dark:text-[#BFD1C9] dark:hover:bg-[#172821]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="mt-4 space-y-1.5 border-t border-[#DFE7E2] pt-4 dark:border-[#21352D]">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#394A43] hover:bg-[#EEF7F3] dark:text-[#BFD1C9] dark:hover:bg-[#172821]"
          >
            {state.theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-[#F0BA49]" />
                <span>Chế độ Sáng</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#135D43]" />
                <span>Chế độ Tối ban đêm</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#394A43] hover:bg-[#EEF7F3] dark:text-[#BFD1C9] dark:hover:bg-[#172821]"
          >
            <Settings className="h-4 w-4" />
            <span>Cài đặt & Sao lưu</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sticky Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#DFE7E2] bg-white/95 px-4 py-3 backdrop-blur dark:border-[#21352D] dark:bg-[#101B16]/95 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#135D43] text-[#F0BA49]">
            <Leaf className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold leading-tight">GymDay 2027</div>
            <div className="truncate tabular-nums text-xs font-medium text-[#B97D19] dark:text-[#F0BA49]">
              {countdownBadge}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={state.theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DFE7E2] bg-[#F4F7F5] text-[#14221C] dark:border-[#21352D] dark:bg-[#162620] dark:text-[#ECF3EF]"
          >
            {state.theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#F0BA49]" />
            ) : (
              <Moon className="h-4 w-4 text-[#135D43]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Mở Cài đặt và Sao lưu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DFE7E2] bg-[#F4F7F5] text-[#14221C] dark:border-[#21352D] dark:bg-[#162620] dark:text-[#ECF3EF]"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="lg:pl-[264px]">
        {state.isDemoData && (
          <div className="border-b border-[#F0D58C] bg-[#FEF9EA] px-4 py-2.5 dark:border-[#4A3B18] dark:bg-[#261F10]">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-medium text-[#734E0E] dark:text-[#F8D98A]">
                Đang xem Dữ liệu mẫu (giả lập ngày 14/01/2027 — Tuần 7, 45 ngày đã ghi)
              </span>
              <button
                type="button"
                onClick={resetAllData}
                className="rounded-lg bg-[#B97D19] px-3 py-1 text-xs font-semibold text-white hover:bg-[#936112] dark:bg-[#D49424] dark:text-[#1A1305]"
              >
                Xóa về dữ liệu sạch
              </button>
            </div>
          </div>
        )}

        <main className="mx-auto max-w-5xl px-3.5 pb-28 pt-4 sm:px-6 sm:pt-6 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Persistent Floating Micro-break Timer */}
      <MicroBreakBar />

      {/* Mobile Bottom Navigation Bar (5 thumb-sized tabs) */}
      <nav
        aria-label="Điều hướng di động"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[#DFE7E2] bg-white/95 px-1 pt-1.5 backdrop-blur dark:border-[#21352D] dark:bg-[#101B16]/95 lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'text-[#135D43] dark:text-[#34D399]'
                    : 'text-[#61756C] dark:text-[#8CA298]'
                }`}
              >
                <span
                  className={`mb-0.5 flex h-7 w-11 items-center justify-center rounded-full ${
                    active ? 'bg-[#E5F2EC] dark:bg-[#16362A]' : ''
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
