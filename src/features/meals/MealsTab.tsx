import {
  AlertTriangle,
  Check,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { SectionCard } from '../../components/SectionCard';
import {
  formatVnd,
  getWeekdayKey,
  WEEKDAY_LABELS_VI,
  WEEKDAY_ORDER,
  WEEKDAY_SHORT_VI,
} from '../../domain/dateUtils';
import { evaluateDayMenu, getNextRecipeSuggestion } from '../../domain/mealEngine';
import { createEmptyMealDiscipline } from '../../domain/storage';
import type { MealDisciplineChecks, MealSlotKey, WeekdayKey } from '../../domain/types';
import { useApp } from '../../state/AppContext';
import { PreTetGuide } from './PreTetGuide';
import { RecipeCard } from './RecipeCard';

const DISCIPLINE_ITEMS: Array<{ key: keyof MealDisciplineChecks; label: string }> = [
  { key: 'enoughProtein', label: 'Ăn hết sạch phần đạm ưu tiên trước khi ăn hết cơm' },
  { key: 'correctOrder', label: 'Đúng thứ tự: 250ml nước → Rau → Đạm → Cơm cuối cùng' },
  { key: 'lowOilNoSauce', label: 'Dầu ăn ≤ 1 đốt ngón cái, bỏ da/mỡ/nước kho béo & sốt ngọt' },
  { key: 'noLeftoverMeat', label: 'Đồ tươi mua lẻ nấu ăn hết ngay trong buổi (0 trữ thừa qua đêm)' },
  { key: 'stopBeforeSleep', label: 'Kết thúc bữa tối ≥ 2,5 giờ trước mốc ngủ hôm nay' },
];

export function MealsTab() {
  const {
    state,
    todayKey,
    selectedDate,
    metrics,
    setMealOverride,
    resetDayMeals,
    autoBalanceDay,
    toggleMealDiscipline,
    setStrictWeekendMode,
  } = useApp();

  const todayWeekday = getWeekdayKey(todayKey);
  const [activeWeekday, setActiveWeekday] = useState<WeekdayKey>(todayWeekday);
  const [includeLateSnack, setIncludeLateSnack] = useState(false);
  const [showWeekOverview, setShowWeekOverview] = useState(false);

  useEffect(() => {
    setActiveWeekday(todayWeekday);
  }, [todayWeekday, state.isDemoData]);

  const evaluation = evaluateDayMenu(
    activeWeekday,
    state.mealPlanOverrides[activeWeekday],
    metrics,
    state.profile,
    state.strictWeekendMode,
    includeLateSnack
  );

  const discipline =
    state.mealDisciplineByDate[selectedDate] ?? createEmptyMealDiscipline();
  const disciplineCount = Object.values(discipline).filter(Boolean).length;

  const handleSwap = (slot: MealSlotKey, currentId: string) => {
    const next = getNextRecipeSuggestion(slot, currentId);
    setMealOverride(activeWeekday, slot, next.id);
  };

  return (
    <div className="space-y-5">
      {/* Strict Nutrition Discipline Guardrail Banner */}
      <SectionCard
        title={`Thực đơn Kỷ luật cao — ${WEEKDAY_LABELS_VI[activeWeekday]}${activeWeekday === todayWeekday ? ' (Hôm nay)' : ''}`}
        subtitle={
          state.profile.hasFridge
            ? 'Tự căn khẩu phần theo hồ sơ, kèm công thức nấu ≤15p & video YouTube'
            : 'Chế độ 0 Tủ Lạnh: chỉ dùng đồ trữ phòng + đồ tươi mua lẻ nấu ăn ngay trong buổi'
        }
        tone={evaluation.isCompliant ? 'emerald' : 'danger'}
        action={
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => autoBalanceDay(activeWeekday)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Tự cân bằng chuẩn macro
            </button>
            <button
              type="button"
              onClick={() => resetDayMeals(activeWeekday)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#B7DFCE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#135D43] hover:bg-[#F4F9F6] dark:border-[#24513F] dark:bg-[#132920] dark:text-[#6EE7B7]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Gốc
            </button>
          </div>
        }
      >
        {/* 3 Live Guardrail Counters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/90 p-3.5 dark:bg-[#12221B]">
            <div className="text-xs text-[#51635B] dark:text-[#94AAA0]">Đạm ngày (Mục tiêu ~{metrics.targetProteinG}g)</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span
                className={`tabular-nums text-2xl font-bold ${
                  evaluation.totalProteinG < evaluation.minRequiredProteinG
                    ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                    : 'text-[#135D43] dark:text-[#34D399]'
                }`}
              >
                {evaluation.totalProteinG}g
              </span>
              <span className="tabular-nums text-xs text-[#51635B] dark:text-[#94AAA0]">
                Tối thiểu {evaluation.minRequiredProteinG}g
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 p-3.5 dark:bg-[#12221B]">
            <div className="text-xs text-[#51635B] dark:text-[#94AAA0]">
              Calo ({includeLateSnack ? '3 bữa + cứu đói' : '3 bữa chính'})
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span
                className={`tabular-nums text-2xl font-bold ${
                  evaluation.totalKcal > evaluation.maxAllowedKcal
                    ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                    : 'text-[#14221C] dark:text-[#ECF3EF]'
                }`}
              >
                {evaluation.totalKcal}
              </span>
              <span className="tabular-nums text-xs text-[#51635B] dark:text-[#94AAA0]">
                Trần {evaluation.maxAllowedKcal} kcal
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 p-3.5 dark:bg-[#12221B]">
            <div className="text-xs text-[#51635B] dark:text-[#94AAA0]">
              Chi phí ước tính (Trần {formatVnd(evaluation.maxBudgetVnd)})
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span
                className={`tabular-nums text-2xl font-bold ${
                  evaluation.totalCostVnd > evaluation.maxBudgetVnd
                    ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                    : 'text-[#B97D19] dark:text-[#F0BA49]'
                }`}
              >
                {formatVnd(evaluation.totalCostVnd)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold">
                {evaluation.isCompliant ? (
                  <span className="inline-flex items-center gap-1 text-[#135D43] dark:text-[#6EE7B7]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Đạt chuẩn
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#DC2626] dark:text-[#FCA5A5]">
                    <AlertTriangle className="h-3.5 w-3.5" /> Cần chỉnh
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Alerts & Custom Profile Portion Hints */}
        {evaluation.alerts.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {evaluation.alerts.map((al, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B] dark:bg-[#2E1416] dark:text-[#FCA5A5]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{al.message}</span>
              </div>
            ))}
          </div>
        )}

        {evaluation.portionHints.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {evaluation.portionHints.map((hint, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-xl bg-white/85 px-3 py-2 text-xs text-[#394A43] dark:bg-[#142720] dark:text-[#C5D6CE]"
              >
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B97D19]" />
                <span>{hint}</span>
              </div>
            ))}
          </div>
        )}

        {/* Controls: Late snack toggle & Saturday Release Valve */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#14221C] dark:text-[#ECF3EF]">
            <input
              type="checkbox"
              checked={includeLateSnack}
              onChange={(e) => setIncludeLateSnack(e.target.checked)}
              className="accent-[#135D43]"
            />
            <span>Cộng thêm món cứu đói khuya vào tổng hôm nay</span>
          </label>

          {activeWeekday === 'sat' && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#F0D58C] bg-[#FEF9EA] px-3 py-1 font-semibold text-[#734E0E] dark:border-[#5D4A1D] dark:bg-[#2B2312] dark:text-[#F8D98A]">
              <input
                type="checkbox"
                checked={state.strictWeekendMode}
                onChange={(e) => setStrictWeekendMode(e.target.checked)}
                className="accent-[#B97D19]"
              />
              <span>
                {state.strictWeekendMode
                  ? 'Đang bật: Siết chặt 100% cả Thứ 7'
                  : 'Van xả Thứ 7: +≤300 kcal (1 món/ly yêu thích)'}
              </span>
            </label>
          )}
        </div>
      </SectionCard>

      {/* Visual Plate & Hand Rule + Daily Strict Discipline Checklist */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SectionCard
          title="Quy tắc Đĩa Ăn & Bàn Tay (Không cần đếm calo)"
          subtitle="Thứ tự ăn bắt buộc: 1. Nước → 2. Rau → 3. Đạm → 4. Cơm cuối cùng"
          className="lg:col-span-6"
        >
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            {/* Visual Plate Diagram */}
            <div className="relative h-36 w-36 shrink-0 rounded-full border-4 border-[#135D43]/20 bg-white p-1 dark:border-[#34D399]/30 dark:bg-[#101B16]">
              <svg viewBox="0 0 120 120" className="h-full w-full">
                {/* 50% Left: Rau (2 nắm tay) */}
                <path d="M60,60 L60,4 A56,56 0 0,0 60,116 Z" fill="#1E825F" fillOpacity="0.88" />
                {/* 30% Top-right: Đạm (1.5-2 lòng bàn tay) */}
                <path d="M60,60 L60,4 A56,56 0 0,1 113,77 Z" fill="#D49424" fillOpacity="0.9" />
                {/* 20% Bottom-right: Tinh bột (1 nắm tay gọn) */}
                <path d="M60,60 L113,77 A56,56 0 0,1 60,116 Z" fill="#8FA89D" fillOpacity="0.85" />
                <circle cx="60" cy="60" r="56" fill="none" stroke="white" strokeWidth="2.5" />
                <text x="33" y="64" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">
                  RAU 50%
                </text>
                <text x="86" y="45" textAnchor="middle" fill="white" fontSize="9.5" fontWeight="700">
                  ĐẠM 30%
                </text>
                <text x="80" y="95" textAnchor="middle" fill="white" fontSize="8.5" fontWeight="700">
                  CƠM 20%
                </text>
              </svg>
            </div>

            <ul className="flex-1 space-y-2 text-xs">
              <li className="rounded-xl bg-[#E5F2EC] px-3 py-2 text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]">
                <strong>Rau xanh (50% đĩa):</strong> 2 nắm tay đầy (bắp cải, bí đao, su su, cải thảo, dưa leo).
              </li>
              <li className="rounded-xl bg-[#FEF9EA] px-3 py-2 text-[#734E0E] dark:bg-[#2B2312] dark:text-[#F8D98A]">
                <strong>Đạm nạc (30% đĩa):</strong> 1,5–2 lòng bàn tay (200g ức gà/thăn nạc/cá/tôm hoặc trứng + đậu).
              </li>
              <li className="rounded-xl bg-[#F1F5F3] px-3 py-2 text-[#394A43] dark:bg-[#1B2D25] dark:text-[#D1E0D9]">
                <strong>Tinh bột (20% đĩa):</strong> 1 nắm tay gọn (~130–150g cơm hoặc 1 củ khoai) · <strong>Dầu:</strong> ≤ 1 đốt ngón cái.
              </li>
            </ul>
          </div>
        </SectionCard>

        <SectionCard
          title="Khóa Kỷ Luật Bữa Ăn Hôm Nay"
          subtitle={`Đánh dấu hoàn thành các nguyên tắc cứng (${disciplineCount}/5)`}
          className="lg:col-span-6"
          action={
            <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-[#EEF7F3] px-2.5 py-1 text-xs font-bold text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {disciplineCount}/5
            </span>
          }
        >
          <div className="space-y-1.5">
            {DISCIPLINE_ITEMS.map((item) => {
              const checked = discipline[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleMealDiscipline(selectedDate, item.key)}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                    checked
                      ? 'border-[#86CBB0] bg-[#EEF7F3] font-semibold text-[#135D43] dark:border-[#1E5641] dark:bg-[#112A21] dark:text-[#6EE7B7]'
                      : 'border-[#DFE7E2] bg-white text-[#394A43] dark:border-[#21352D] dark:bg-[#15221C] dark:text-[#C5D6CE]'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? 'border-[#135D43] bg-[#135D43] text-white'
                        : 'border-[#B9C9C1] text-transparent dark:border-[#345045]'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </SectionCard>
      </div>

      {/* 7-Day Selector + Meal Cards */}
      <SectionCard
        title="Thực Đơn Xoay Vòng 7 Ngày (Tự nổi bật hôm nay)"
        subtitle="Bấm vào từng món để xem nguyên liệu theo gam, hướng dẫn nấu ≤15p, đổi món hoặc mở video YouTube"
        action={
          <button
            type="button"
            onClick={() => setShowWeekOverview((v) => !v)}
            className="rounded-xl border border-[#DFE7E2] px-3 py-1.5 text-xs font-semibold hover:bg-[#F4F7F5] dark:border-[#263C33] dark:hover:bg-[#182B23]"
          >
            {showWeekOverview ? 'Ẩn bảng tổng quan tuần' : 'Xem tóm tắt cả 7 ngày'}
          </button>
        }
      >
        {/* Weekday Tabs */}
        <div className="mb-4 grid grid-cols-7 gap-1.5">
          {WEEKDAY_ORDER.map((wd) => {
            const isActive = activeWeekday === wd;
            const isToday = wd === todayWeekday;
            return (
              <button
                key={wd}
                type="button"
                onClick={() => setActiveWeekday(wd)}
                className={`relative rounded-xl border py-2 text-center text-xs font-bold transition-colors ${
                  isActive
                    ? 'border-[#135D43] bg-[#135D43] text-white dark:border-[#2BB682] dark:bg-[#2BB682] dark:text-[#082218]'
                    : isToday
                      ? 'border-[#D49424] bg-[#FEF9EA] text-[#734E0E] dark:border-[#7B5A18] dark:bg-[#231D10] dark:text-[#F8D98A]'
                      : 'border-[#DFE7E2] bg-[#F8FAF8] text-[#394A43] hover:bg-[#EEF7F3] dark:border-[#21352D] dark:bg-[#15221C] dark:text-[#BFD1C9]'
                }`}
              >
                <div>{WEEKDAY_SHORT_VI[wd]}</div>
                {isToday && (
                  <span className="mt-0.5 block text-[9px] font-semibold opacity-90">Nay</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Optional 7-Day Overview Table */}
        {showWeekOverview && (
          <div className="mb-4 overflow-x-auto rounded-2xl border border-[#DFE7E2] dark:border-[#21352D]">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead className="bg-[#F4F7F5] text-[#51635B] dark:bg-[#16251F] dark:text-[#94AAA0]">
                <tr>
                  <th className="px-3 py-2">Ngày</th>
                  <th className="px-3 py-2">Sáng (Trữ phòng)</th>
                  <th className="px-3 py-2">Trưa (Chọn lọc)</th>
                  <th className="px-3 py-2">Tối (Nấu ngay)</th>
                  <th className="px-3 py-2 text-right">Tổng 3 bữa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0] dark:divide-[#1D2F27]">
                {WEEKDAY_ORDER.map((wd) => {
                  const ev = evaluateDayMenu(
                    wd,
                    state.mealPlanOverrides[wd],
                    metrics,
                    state.profile,
                    state.strictWeekendMode,
                    false
                  );
                  return (
                    <tr
                      key={wd}
                      onClick={() => setActiveWeekday(wd)}
                      className={`cursor-pointer hover:bg-[#EEF7F3]/70 dark:hover:bg-[#162C23] ${
                        wd === activeWeekday ? 'bg-[#EEF7F3] dark:bg-[#132920]' : ''
                      }`}
                    >
                      <td className="px-3 py-2 font-bold">{WEEKDAY_SHORT_VI[wd]}</td>
                      <td className="px-3 py-2">{ev.breakfast.name}</td>
                      <td className="px-3 py-2">{ev.lunch.name}</td>
                      <td className="px-3 py-2">{ev.dinner.name}</td>
                      <td className="tabular-nums px-3 py-2 text-right font-semibold">
                        {ev.totalProteinG}g · {ev.totalKcal} kcal · {formatVnd(ev.totalCostVnd)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 4 Meal Slot Cards */}
        <div className="space-y-3">
          <RecipeCard
            slotLabel="Bữa sáng"
            slotHint="Đồ trữ phòng (~15–20k)"
            recipe={evaluation.breakfast}
            hasFridge={state.profile.hasFridge}
            onSwap={() => handleSwap('breakfast', evaluation.breakfast.id)}
          />
          <RecipeCard
            slotLabel="Bữa trưa"
            slotHint="Quán chọn lọc hoặc nấu nhanh (~25–35k)"
            recipe={evaluation.lunch}
            hasFridge={state.profile.hasFridge}
            onSwap={() => handleSwap('lunch', evaluation.lunch.id)}
          />
          <RecipeCard
            slotLabel="Bữa tối"
            slotHint="Mua lẻ chiều về nấu ngay (~25–30k)"
            recipe={evaluation.dinner}
            hasFridge={state.profile.hasFridge}
            onSwap={() => handleSwap('dinner', evaluation.dinner.id)}
          />
          <RecipeCard
            slotLabel="Cứu đói khuya (< 150 kcal)"
            slotHint="Chỉ dùng khi đói thật — 0 tủ lạnh"
            recipe={evaluation.lateSnack}
            hasFridge={state.profile.hasFridge}
            isOptional
            onSwap={() => handleSwap('lateSnack', evaluation.lateSnack.id)}
          />
        </div>
      </SectionCard>

      {/* Smart Swaps & Pre-Tet Guide */}
      <PreTetGuide />
    </div>
  );
}
