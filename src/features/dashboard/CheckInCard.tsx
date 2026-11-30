import {
  AlertCircle,
  Check,
  Coffee,
  Droplets,
  Footprints,
  MoonStar,
  Plus,
  Utensils,
  Wallet,
} from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { computeGrocerySummary } from '../../data/groceryDefaults';
import { formatVnDateWithWeekday, formatVnd, isWeekend } from '../../domain/dateUtils';
import { getDayContext, scoreDailyLog } from '../../domain/timeline';
import type { BodyStatus, HabitChecks } from '../../domain/types';
import { useApp } from '../../state/AppContext';

const BODY_STATUS_OPTIONS: Array<{ key: BodyStatus; label: string; tone: string }> = [
  { key: 'ok', label: 'Ổn', tone: 'emerald' },
  { key: 'knee_mild', label: 'Hơi mỏi gối', tone: 'amber' },
  { key: 'headache_mild', label: 'Hơi đau đầu', tone: 'amber' },
  { key: 'tired_rest', label: 'Mệt / Cần nghỉ', tone: 'rose' },
];

export function CheckInCard() {
  const {
    state,
    selectedDate,
    todayKey,
    metrics,
    getDailyLog,
    toggleHabit,
    adjustWater,
    setHadLiquidCalories,
    setExerciseMinutes,
    setFoodSpend,
    setBodyStatus,
    setDailyNote,
  } = useApp();

  const log = getDailyLog(selectedDate);
  const scored = scoreDailyLog(log);
  const dayCtx = getDayContext(selectedDate, state.campaign);
  const weekend = isWeekend(selectedDate);
  const grocerySummary = computeGrocerySummary(state.grocery, state.profile.dailyBudgetVnd);
  const waterPct = Math.min(100, Math.round((log.waterMl / Math.max(1, metrics.targetWaterMl)) * 100));
  const syncedWorkouts = state.workoutLogs.filter((w) => w.date === selectedDate);
  const isOverBudget =
    log.foodSpendVnd !== null && log.foodSpendVnd > state.profile.dailyBudgetVnd;

  const badgeStyle =
    scored.status === 'pass'
      ? 'bg-[#E5F2EC] text-[#135D43] border-[#B7DFCE] dark:bg-[#133529] dark:text-[#6EE7B7] dark:border-[#1E5641]'
      : scored.status === 'near'
        ? 'bg-[#FEF9EA] text-[#936112] border-[#F0D58C] dark:bg-[#2B2312] dark:text-[#F8D98A] dark:border-[#5D4A1D]'
        : scored.status === 'fail'
          ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-[#2A1315] dark:text-[#FCA5A5] dark:border-[#5C2024]'
          : 'bg-[#F1F5F3] text-[#51635B] border-[#DFE7E2] dark:bg-[#182620] dark:text-[#94AAA0] dark:border-[#24382F]';

  const habitsConfig: Array<{
    key: keyof HabitChecks;
    title: string;
    desc: string;
    icon: typeof Droplets;
    badge?: string;
  }> = [
    {
      key: 'noLiquidAndWater',
      title: `Không calo lỏng & đủ ${metrics.targetWaterL}L nước`,
      desc: 'Chỉ nước lọc, trà/cà phê đen không đường hoặc nước ngọt 0 calo.',
      icon: Droplets,
    },
    {
      key: 'plateRule',
      title: 'Ăn chuẩn Quy tắc Đĩa Ăn',
      desc: `Đạm ~${metrics.targetProteinG}g + 2 nắm rau + tinh bột gọn 1 nắm tay.`,
      icon: Utensils,
    },
    {
      key: 'noLateJunk',
      title: 'Không ăn vặt rác ban đêm',
      desc: 'Ngưng ăn ≥ 2,5h trước ngủ hoặc chỉ dùng món cứu đói < 150 kcal.',
      icon: MoonStar,
    },
    {
      key: 'walkOrWorkout',
      title: `Đi bộ ${dayCtx.walkTargetMin} phút${weekend ? ' + Tập nhẹ' : ''}`,
      desc: weekend
        ? `Cuối tuần ưu tiên thêm 15p Calisthenics hạ cấp độ (${dayCtx.recommendedRounds} vòng) an toàn gối.`
        : 'Có thể tách 2×10 phút mặt phẳng êm, không chạy nhảy.',
      icon: Footprints,
      badge: weekend
        ? `+ 15p Calisthenics (${dayCtx.recommendedRounds} vòng)`
        : syncedWorkouts.length > 0
          ? `Đã đồng bộ ${syncedWorkouts.length} buổi tập`
          : undefined,
    },
    {
      key: 'caffeineAndSleep',
      title: `Không caffeine sau 15:00 & ngủ trước ${dayCtx.sleepTarget}`,
      desc: 'Kéo giấc ngủ đều dần theo 4 nấc giúp hết đau đầu & giảm thèm ăn đêm.',
      icon: Coffee,
    },
  ];

  return (
    <SectionCard
      title={`Check-in nhanh 10 giây — ${selectedDate === todayKey ? 'Hôm nay' : formatVnDateWithWeekday(selectedDate)}`}
      subtitle={formatVnDateWithWeekday(selectedDate, true)}
      action={
        <div
          className={`tabular-nums inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badgeStyle}`}
        >
          <span>{scored.score}/5</span>
          <span>·</span>
          <span>{scored.label}</span>
        </div>
      }
    >
      {/* 5 Core Habit Toggles */}
      <div className="space-y-2.5">
        {habitsConfig.map((h) => {
          const Icon = h.icon;
          const checked = log.habits[h.key];
          return (
            <div
              key={h.key}
              className={`rounded-2xl border transition-colors ${
                checked
                  ? 'border-[#86CBB0] bg-[#EEF7F3] dark:border-[#1F5C44] dark:bg-[#112A21]'
                  : 'border-[#DFE7E2] bg-[#FAFCFB] dark:border-[#21352D] dark:bg-[#15221C]'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleHabit(selectedDate, h.key)}
                aria-pressed={checked}
                className="flex w-full items-start gap-3 p-3.5 text-left"
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                    checked
                      ? 'border-[#135D43] bg-[#135D43] text-white dark:border-[#2BB682] dark:bg-[#2BB682] dark:text-[#082218]'
                      : 'border-[#C6D4CD] bg-white text-transparent dark:border-[#304A40] dark:bg-[#121E19]'
                  }`}
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#14221C] dark:text-[#ECF3EF]">
                      {h.title}
                    </span>
                    {h.badge && (
                      <span className="rounded-full bg-[#FEF9EA] px-2 py-0.5 text-[11px] font-semibold text-[#936112] ring-1 ring-[#F0D58C] dark:bg-[#2B2312] dark:text-[#F8D98A] dark:ring-[#5D4A1D]">
                        {h.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#51635B] dark:text-[#94AAA0]">{h.desc}</p>
                </div>
                <Icon
                  className={`mt-1 h-4 w-4 shrink-0 ${
                    checked
                      ? 'text-[#135D43] dark:text-[#34D399]'
                      : 'text-[#8FA39A] dark:text-[#5C7369]'
                  }`}
                />
              </button>

              {/* Integrated Water Quick-Tracker inside Habit 1 */}
              {h.key === 'noLiquidAndWater' && (
                <div className="border-t border-[#DFE7E2]/80 px-3.5 pb-3.5 pt-2.5 dark:border-[#21352D]">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#394A43] dark:text-[#BFD1C9]">
                      Tiến độ nước hôm nay
                    </span>
                    <span className="tabular-nums font-bold text-[#135D43] dark:text-[#34D399]">
                      {(log.waterMl / 1000).toFixed(2).replace(/\.00$/, '')}L / {metrics.targetWaterL}L ({waterPct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#DFE7E2] dark:bg-[#21352D]">
                    <div
                      className="h-full rounded-full bg-[#135D43] transition-all duration-300 dark:bg-[#34D399]"
                      style={{ width: `${waterPct}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustWater(selectedDate, 250)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#135D43] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        250ml
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustWater(selectedDate, 500)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#135D43] bg-white px-3 py-1.5 text-xs font-semibold text-[#135D43] hover:bg-[#EEF7F3] dark:border-[#34D399] dark:bg-[#121E19] dark:text-[#34D399]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        500ml
                      </button>
                      {log.waterMl > 0 && (
                        <button
                          type="button"
                          onClick={() => adjustWater(selectedDate, -250)}
                          className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#51635B] hover:bg-[#E5ECE8] dark:text-[#94AAA0] dark:hover:bg-[#1E3129]"
                        >
                          -250ml
                        </button>
                      )}
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#734E0E] dark:text-[#E7CA7F]">
                      <input
                        type="checkbox"
                        checked={log.hadLiquidCalories}
                        onChange={(e) => setHadLiquidCalories(selectedDate, e.target.checked)}
                        className="accent-[#B97D19]"
                      />
                      <span>Lỡ uống đồ ngọt / calo lỏng</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Daily Metrics Inputs */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 border-t border-[#DFE7E2] pt-4 dark:border-[#21352D] sm:grid-cols-2">
        {/* Exercise Minutes */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#394A43] dark:text-[#BFD1C9]">
            Phút vận động hôm nay
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={600}
              value={log.exerciseMinutes}
              onChange={(e) => setExerciseMinutes(selectedDate, Number(e.target.value) || 0)}
              className="tabular-nums w-24 rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm font-semibold dark:border-[#263C33] dark:bg-[#15221C]"
            />
            <div className="flex flex-wrap gap-1">
              {[0, 15, 20, 35].map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => setExerciseMinutes(selectedDate, min)}
                  className={`tabular-nums rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    log.exerciseMinutes === min
                      ? 'bg-[#135D43] text-white dark:bg-[#2BB682] dark:text-[#082218]'
                      : 'bg-[#EEF3F0] text-[#394A43] hover:bg-[#DFEBE5] dark:bg-[#1A2C24] dark:text-[#BFD1C9]'
                  }`}
                >
                  {min}p
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Daily Food Spend */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#394A43] dark:text-[#BFD1C9]">
              <Wallet className="h-3.5 w-3.5" />
              Chi tiêu ăn hôm nay (VNĐ)
            </label>
            {isOverBudget && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#DC2626] dark:text-[#FCA5A5]">
                <AlertCircle className="h-3.5 w-3.5" />
                Vượt trần {formatVnd(state.profile.dailyBudgetVnd)}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              step={5000}
              min={0}
              placeholder="VD: 80000"
              value={log.foodSpendVnd ?? ''}
              onChange={(e) =>
                setFoodSpend(
                  selectedDate,
                  e.target.value === '' ? null : Number(e.target.value) || 0
                )
              }
              className={`tabular-nums w-32 rounded-xl border px-3 py-2 text-sm font-semibold ${
                isOverBudget
                  ? 'border-[#F87171] bg-[#FEF2F2] text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A1315] dark:text-[#FCA5A5]'
                  : 'border-[#DFE7E2] bg-white dark:border-[#263C33] dark:bg-[#15221C]'
              }`}
            />
            <div className="flex flex-wrap gap-1">
              {[
                { label: '60k', val: 60000 },
                { label: '75k', val: 75000 },
                { label: '90k', val: 90000 },
                {
                  label: `TB giỏ (~${Math.round(grocerySummary.dailyAvgVnd / 1000)}k)`,
                  val: grocerySummary.dailyAvgVnd,
                },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => setFoodSpend(selectedDate, chip.val)}
                  className="tabular-nums rounded-lg bg-[#EEF3F0] px-2 py-1.5 text-xs font-medium text-[#394A43] hover:bg-[#DFEBE5] dark:bg-[#1A2C24] dark:text-[#BFD1C9]"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Body Status */}
        <div className="space-y-1.5 sm:col-span-2">
          <span className="block text-xs font-semibold text-[#394A43] dark:text-[#BFD1C9]">
            Tình trạng khớp gối & đầu hôm nay
          </span>
          <div className="flex flex-wrap gap-2">
            {BODY_STATUS_OPTIONS.map((opt) => {
              const active = log.bodyStatus === opt.key;
              const activeClass =
                opt.tone === 'emerald'
                  ? 'border-[#135D43] bg-[#135D43] text-white dark:border-[#2BB682] dark:bg-[#2BB682] dark:text-[#082218]'
                  : opt.tone === 'amber'
                    ? 'border-[#D49424] bg-[#FEF9EA] text-[#734E0E] dark:border-[#936112] dark:bg-[#2B2312] dark:text-[#F8D98A]'
                    : 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] dark:border-[#7F1D1D] dark:bg-[#2A1315] dark:text-[#FCA5A5]';
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setBodyStatus(selectedDate, opt.key)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? activeClass
                      : 'border-[#DFE7E2] bg-white text-[#51635B] hover:bg-[#F4F7F5] dark:border-[#263C33] dark:bg-[#15221C] dark:text-[#94AAA0]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Short Note */}
        <div className="space-y-1.5 sm:col-span-2">
          <label className="block text-xs font-semibold text-[#394A43] dark:text-[#BFD1C9]">
            Ghi chú ngắn (tùy chọn)
          </label>
          <input
            type="text"
            placeholder="VD: Hôm nay đi bộ 2×10p thấy đầu gối nhẹ, ăn tối lúc 19h30..."
            value={log.note}
            onChange={(e) => setDailyNote(selectedDate, e.target.value)}
            className="w-full rounded-xl border border-[#DFE7E2] bg-white px-3.5 py-2.5 text-sm placeholder:text-[#8CA097] dark:border-[#263C33] dark:bg-[#15221C]"
          />
        </div>
      </div>
    </SectionCard>
  );
}
