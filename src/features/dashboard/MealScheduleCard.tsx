import { Clock, Coffee } from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { buildFlexibleMealSchedule } from '../../domain/mealSchedule';
import { useApp } from '../../state/AppContext';

const WAKE_PRESETS = ['06:30', '08:00', '10:30'];

export function MealScheduleCard() {
  const { state, updateSchedulePrefs } = useApp();
  const { wakeTime, sleepTime } = state.schedulePrefs;
  const plan = buildFlexibleMealSchedule(wakeTime, sleepTime);

  return (
    <SectionCard
      title="Lịch ăn linh hoạt theo giờ dậy hôm nay"
      subtitle={
        plan.mode === 'late_wake_bridge'
          ? 'Dậy muộn — tự gộp Bữa 1 + Bữa đệm giàu đạm + Bữa tối cách giờ ngủ ≥ 2,5h'
          : 'Dậy sớm/vừa — chia chuẩn 3 bữa cách đều, không bỏ bữa gây đau đầu'
      }
      action={
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9EA] px-3 py-1 text-xs font-semibold text-[#936112] ring-1 ring-[#F0D58C] dark:bg-[#2B2312] dark:text-[#F8D98A] dark:ring-[#5D4A1D]">
          <Coffee className="h-3.5 w-3.5" />
          Cắt caffeine {plan.caffeineCutoff}
        </div>
      }
    >
      {/* Controls */}
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <span className="mb-1.5 block text-xs font-medium text-[#51635B] dark:text-[#94AAA0]">
            Chọn nhanh giờ dậy
          </span>
          <div className="flex gap-1.5">
            {WAKE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => updateSchedulePrefs(preset, sleepTime)}
                className={`tabular-nums rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  wakeTime === preset
                    ? 'bg-[#135D43] text-white dark:bg-[#2BB682] dark:text-[#082218]'
                    : 'bg-[#EEF3F0] text-[#394A43] hover:bg-[#DFEBE5] dark:bg-[#1A2C24] dark:text-[#BFD1C9]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <label className="space-y-1 text-xs">
          <span className="block font-medium text-[#51635B] dark:text-[#94AAA0]">Giờ dậy</span>
          <input
            type="time"
            value={wakeTime}
            onChange={(e) => e.target.value && updateSchedulePrefs(e.target.value, sleepTime)}
            className="tabular-nums rounded-xl border border-[#DFE7E2] bg-white px-3 py-1.5 text-sm font-semibold dark:border-[#263C33] dark:bg-[#15221C]"
          />
        </label>

        <label className="space-y-1 text-xs">
          <span className="block font-medium text-[#51635B] dark:text-[#94AAA0]">Giờ dự kiến ngủ</span>
          <input
            type="time"
            value={sleepTime}
            onChange={(e) => e.target.value && updateSchedulePrefs(wakeTime, e.target.value)}
            className="tabular-nums rounded-xl border border-[#DFE7E2] bg-white px-3 py-1.5 text-sm font-semibold dark:border-[#263C33] dark:bg-[#15221C]"
          />
        </label>
      </div>

      {/* Generated Meals Timeline */}
      <div className="mt-4 space-y-2">
        {plan.meals.map((meal) => (
          <div
            key={meal.title}
            className={`flex flex-col gap-1 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between ${
              meal.isOptional
                ? 'border-dashed border-[#D3DDD7] bg-[#F8FAF8] dark:border-[#273C33] dark:bg-[#14201B]'
                : 'border-[#DFE7E2] bg-white dark:border-[#21352D] dark:bg-[#15231D]'
            }`}
          >
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#14221C] dark:text-[#ECF3EF]">
                {meal.title}
              </div>
              <p className="mt-0.5 text-xs text-[#51635B] dark:text-[#94AAA0]">{meal.focus}</p>
            </div>
            <div className="tabular-nums inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#EEF7F3] px-2.5 py-1 text-xs font-bold text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]">
              <Clock className="h-3.5 w-3.5" />
              {meal.timeRange}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-[#51635B] dark:text-[#94AAA0]">
        {plan.caffeineNote} Hạn chót kết thúc bữa tối:{' '}
        <strong className="tabular-nums text-[#14221C] dark:text-[#ECF3EF]">
          {plan.lastMealCutoff}
        </strong>
        .
      </p>
    </SectionCard>
  );
}
