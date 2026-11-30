import {
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Flame,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Sparkles,
  Target,
  Timer,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import { useRef } from 'react';
import { SectionCard } from '../../components/SectionCard';
import { addDays, formatVnDate, formatVnd } from '../../domain/dateUtils';
import { computeStreakAndTotals, getDayContext } from '../../domain/timeline';
import { useApp } from '../../state/AppContext';
import { useMicroBreakTimer } from '../../state/TimerContext';
import { CheckInCard } from './CheckInCard';
import { HeatmapCard } from './HeatmapCard';
import { MealScheduleCard } from './MealScheduleCard';

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function DashboardTab() {
  const {
    state,
    todayKey,
    selectedDate,
    setSelectedDate,
    setActiveTab,
    metrics,
    latestWeightKg,
  } = useApp();

  const microBreak = useMicroBreakTimer();
  const checkInAnchorRef = useRef<HTMLDivElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);

  const todayCtx = getDayContext(todayKey, state.campaign);
  const selectedCtx = getDayContext(selectedDate, state.campaign);
  const streakStats = computeStreakAndTotals(state.dailyLogs, todayKey);

  const totalLostKg = Math.round((state.profile.startWeightKg - latestWeightKg) * 10) / 10;
  const targetLossKg = Math.max(0.5, state.profile.startWeightKg - state.profile.targetWeightKg);
  const progressPct = Math.max(0, Math.min(100, Math.round((totalLostKg / targetLossKg) * 100)));

  const hasBpLogged = state.healthLogs.some((h) => h.systolic && h.diastolic);
  const showWeek1BpReminder =
    !hasBpLogged && (state.profile.mildHeadache || metrics.currentBmi >= 30);

  const scrollToCheckIn = () => {
    checkInAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-5">
      {/* Hero Countdown Banner — Single Bold Focal Surface */}
      <section className="relative overflow-hidden rounded-3xl bg-[#135D43] p-5 text-white shadow-sm dark:bg-[#103E2E] sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#F0BA49]/15 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-medium text-[#FCE7A8]">
              <Sparkles className="h-3.5 w-3.5 text-[#F0BA49]" />
              <span>{state.campaign.name}</span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {todayCtx.daysUntilCelebration > 0 ? (
                <>
                  Còn <span className="tabular-nums text-[#F0BA49]">{todayCtx.daysUntilCelebration} ngày</span> đến Mùng 1 Tết
                </>
              ) : todayCtx.daysUntilCelebration === 0 ? (
                'Chúc Mừng Năm Mới — Mùng 1 Tết Đinh Mùi!'
              ) : (
                'Chế độ duy trì & tập luyện hằng ngày'
              )}
            </h1>

            <p className="mt-1.5 text-sm text-[#D5ECE2]">
              {todayCtx.status === 'before' ? (
                <>
                  Chuẩn bị khởi hành (còn <strong className="tabular-nums text-white">{todayCtx.daysUntilStart} ngày</strong> tới {formatVnDate(state.campaign.startDate, true)}) · Bạn vẫn có thể check-in ngay từ hôm nay · Mốc ngủ: <strong className="tabular-nums text-[#FCE7A8]">Trước {todayCtx.sleepTarget}</strong>
                </>
              ) : todayCtx.status === 'active' ? (
                <>
                  Ngày thứ <strong className="tabular-nums text-white">{todayCtx.dayNumber}/{todayCtx.totalCampaignDays}</strong> · {todayCtx.phase.shortName} · Mốc ngủ hôm nay: <strong className="tabular-nums text-[#FCE7A8]">Trước {todayCtx.sleepTarget}</strong>
                </>
              ) : (
                <>
                  Nhật ký không giới hạn ngày · Mốc đích: {formatVnDate(state.campaign.celebrationDate, true)} · Mốc ngủ ổn định: <strong className="tabular-nums text-[#FCE7A8]">Quanh 23:30</strong>
                </>
              )}
            </p>
          </div>

          {/* Date Switcher — always single crisp row */}
          <div className="flex shrink-0 flex-nowrap items-center gap-1 rounded-2xl bg-black/20 p-1.5 backdrop-blur-xs">
            <button
              type="button"
              onClick={() => setSelectedDate(addDays(selectedDate, -1))}
              aria-label="Ngày trước"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/90 hover:bg-white/15"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div
              onClick={() => dateInputRef.current?.showPicker?.()}
              className="relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-white/20"
            >
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#F0BA49]" />
              <span className="tabular-nums">
                {selectedDate === todayKey ? `Hôm nay (${formatVnDate(selectedDate)})` : formatVnDate(selectedDate, true)}
              </span>
              <input
                ref={dateInputRef}
                type="date"
                aria-label="Chọn ngày xem nhật ký"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
            <button
              type="button"
              onClick={() => setSelectedDate(addDays(selectedDate, 1))}
              aria-label="Ngày sau"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/90 hover:bg-white/15"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            {selectedDate !== todayKey && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayKey)}
                className="shrink-0 whitespace-nowrap rounded-xl bg-[#F0BA49] px-2.5 py-2 text-xs font-bold text-[#1A1305] hover:bg-[#F5CC6C]"
              >
                Hôm nay
              </button>
            )}
          </div>
        </div>

        {/* Phase focus bar */}
        <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-black/15 px-3.5 py-2.5 text-xs text-[#E5F2EC]">
          <span>
            <strong className="text-[#FCE7A8]">{selectedCtx.phase.name}:</strong>{' '}
            {selectedCtx.phase.focus}
          </span>
          {selectedCtx.specialMarker && (
            <span className="rounded-full bg-[#F0BA49] px-2.5 py-0.5 text-[11px] font-bold text-[#1A1305]">
              {selectedCtx.specialMarker.label}
            </span>
          )}
        </div>
      </section>

      {/* Week 1 Gentle Blood Pressure Reminder */}
      {showWeek1BpReminder && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F0D58C] bg-[#FEF9EA] px-4 py-3 text-sm dark:border-[#4A3B18] dark:bg-[#231D10]">
          <div className="flex items-start gap-2.5">
            <HeartPulse className="mt-0.5 h-5 w-5 shrink-0 text-[#B97D19] dark:text-[#F0BA49]" />
            <div className="text-xs sm:text-sm text-[#664106] dark:text-[#F8D98A]">
              <strong>Nhắc sức khỏe tuần đầu:</strong> Bạn có triệu chứng hơi đau đầu nhẹ — hãy đo thử{' '}
              <strong>huyết áp 1 lần</strong> ở nhà thuốc/phòng khám và lưu vào Sổ Sức Khỏe để theo dõi an toàn hơn.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className="shrink-0 rounded-xl bg-[#B97D19] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#936112] dark:bg-[#D49424] dark:text-[#1A1305]"
          >
            Ghi Sổ Sức Khỏe
          </button>
        </div>
      )}

      {/* 10-Second Daily Check-in */}
      <div ref={checkInAnchorRef}>
        <CheckInCard />
      </div>

      {/* 5 Live KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#DFE7E2] bg-white p-3.5 dark:border-[#21352D] dark:bg-[#121E19]">
          <div className="flex items-center justify-between text-xs text-[#51635B] dark:text-[#94AAA0]">
            <span>Cân nặng hiện tại</span>
            <Scale className="h-4 w-4 text-[#135D43] dark:text-[#34D399]" />
          </div>
          <div className="mt-2 tabular-nums text-xl font-bold">{latestWeightKg.toFixed(1)} kg</div>
          <div className="mt-0.5 tabular-nums text-xs text-[#51635B] dark:text-[#94AAA0]">
            BMI {metrics.currentBmi.toFixed(1)} · Calo ngầm ~{metrics.targetKcal}
          </div>
        </div>

        <div className="rounded-2xl border border-[#DFE7E2] bg-white p-3.5 dark:border-[#21352D] dark:bg-[#121E19]">
          <div className="flex items-center justify-between text-xs text-[#51635B] dark:text-[#94AAA0]">
            <span>Tổng đã giảm</span>
            <TrendingDown className="h-4 w-4 text-[#135D43] dark:text-[#34D399]" />
          </div>
          <div className="mt-2 tabular-nums text-xl font-bold text-[#135D43] dark:text-[#34D399]">
            {totalLostKg >= 0 ? `-${totalLostKg.toFixed(1)}` : `+${Math.abs(totalLostKg).toFixed(1)}`} kg
          </div>
          <div className="mt-0.5 tabular-nums text-xs text-[#51635B] dark:text-[#94AAA0]">
            Mục tiêu {state.profile.targetWeightKg.toFixed(1)} kg (-{targetLossKg.toFixed(1)} kg)
          </div>
        </div>

        <div className="col-span-2 rounded-2xl border border-[#DFE7E2] bg-white p-3.5 dark:border-[#21352D] dark:bg-[#121E19] lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-[#51635B] dark:text-[#94AAA0]">
            <span>Hoàn thành mục tiêu</span>
            <Target className="h-4 w-4 text-[#B97D19] dark:text-[#F0BA49]" />
          </div>
          <div className="mt-2 tabular-nums text-xl font-bold">{progressPct}%</div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EEF3F0] dark:bg-[#1D2F27]">
            <div
              className="h-full rounded-full bg-[#D49424] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#DFE7E2] bg-white p-3.5 dark:border-[#21352D] dark:bg-[#121E19]">
          <div className="flex items-center justify-between text-xs text-[#51635B] dark:text-[#94AAA0]">
            <span>Chuỗi ĐẠT (Streak)</span>
            <Flame className="h-4 w-4 text-[#D49424]" />
          </div>
          <div className="mt-2 tabular-nums text-xl font-bold">{streakStats.currentStreak} ngày</div>
          <div className="mt-0.5 tabular-nums text-xs text-[#51635B] dark:text-[#94AAA0]">
            Tổng ĐẠT: {streakStats.totalPassDays} ngày (Kỷ lục {streakStats.bestStreak})
          </div>
        </div>

        <div className="rounded-2xl border border-[#DFE7E2] bg-white p-3.5 dark:border-[#21352D] dark:bg-[#121E19]">
          <div className="flex items-center justify-between text-xs text-[#51635B] dark:text-[#94AAA0]">
            <span>Chi tiêu ăn TB/ngày</span>
            <Wallet className="h-4 w-4 text-[#135D43] dark:text-[#34D399]" />
          </div>
          <div
            className={`mt-2 tabular-nums text-xl font-bold ${
              streakStats.avgFoodSpendVnd !== null &&
              streakStats.avgFoodSpendVnd > state.profile.dailyBudgetVnd
                ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                : ''
            }`}
          >
            {streakStats.avgFoodSpendVnd !== null ? formatVnd(streakStats.avgFoodSpendVnd) : 'Chưa ghi'}
          </div>
          <div className="mt-0.5 tabular-nums text-xs text-[#51635B] dark:text-[#94AAA0]">
            Trần: {formatVnd(state.profile.dailyBudgetVnd)}/ngày
          </div>
        </div>
      </div>

      {/* Micro-break 60m Widget & Flexible Meal Schedule */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionCard
            title="Micro-break 60 phút chống mỏi gối"
            subtitle="Ngồi máy tính nhiều: cứ 60p đứng dậy 2p lấy nước, duỗi chân & xoay cổ chân"
            tone="emerald"
            className="h-full"
          >
            <div className="flex items-center justify-between rounded-2xl bg-white/85 p-4 dark:bg-[#12261E]">
              <div>
                <div className="text-xs text-[#51635B] dark:text-[#94AAA0]">
                  {microBreak.status === 'running'
                    ? 'Đang đếm ngược (chạy xuyên suốt mọi tab)'
                    : microBreak.status === 'paused'
                      ? 'Đang tạm dừng'
                      : microBreak.status === 'done'
                        ? 'Đã hết 60p — Đứng dậy 2 phút!'
                        : 'Sẵn sàng cho chu kỳ 60 phút'}
                </div>
                <div className="mt-1 tabular-nums text-3xl font-bold text-[#135D43] dark:text-[#34D399]">
                  {formatClock(microBreak.remainingSec)}
                </div>
              </div>
              <Timer className="h-9 w-9 text-[#135D43]/40 dark:text-[#34D399]/40" />
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2">
              {microBreak.status === 'running' ? (
                <button
                  type="button"
                  onClick={microBreak.pause}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
                >
                  <Pause className="h-4 w-4" />
                  Tạm dừng
                </button>
              ) : (
                <button
                  type="button"
                  onClick={
                    microBreak.status === 'done'
                      ? microBreak.acknowledgeBreakAndRestart
                      : microBreak.start
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
                >
                  <Play className="h-4 w-4" />
                  {microBreak.status === 'paused'
                    ? 'Tiếp tục'
                    : microBreak.status === 'done'
                      ? 'Xong 2p → Chạy lại'
                      : 'Bắt đầu 60 phút'}
                </button>
              )}

              <button
                type="button"
                onClick={microBreak.reset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#B7DFCE] bg-white px-3.5 py-2 text-xs font-medium text-[#135D43] hover:bg-[#F4F9F6] dark:border-[#24513F] dark:bg-[#132920] dark:text-[#6EE7B7]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Đặt lại
              </button>

              {!microBreak.notificationsEnabled && (
                <button
                  type="button"
                  onClick={() => void microBreak.requestNotificationPermission()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#B7DFCE] bg-white px-3 py-2 text-xs font-medium text-[#394A43] hover:bg-[#F4F9F6] dark:border-[#24513F] dark:bg-[#132920] dark:text-[#BFD1C9]"
                >
                  <Bell className="h-3.5 w-3.5" />
                  Bật thông báo
                </button>
              )}
            </div>

            <div className="mt-3 text-xs text-[#394A43] dark:text-[#9FC0B2]">
              Chu kỳ đã hoàn thành phiên này:{' '}
              <strong className="tabular-nums">{microBreak.completedCycles}</strong> lượt · Hết giờ sẽ
              phát chuông dịu nhẹ ngay cả khi bạn đang ở tab khác.
            </div>
          </SectionCard>
        </div>

        <div className="lg:col-span-7">
          <MealScheduleCard />
        </div>
      </div>

      {/* 67-Day & Monthly Calendar Heatmap */}
      <HeatmapCard onPickDate={scrollToCheckIn} />
    </div>
  );
}
