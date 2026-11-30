import { ArrowRight, Check, PartyPopper, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { SectionCard } from '../../components/SectionCard';
import { FAMILY_MEAL_TIPS, PRE_TET_CHECKLIST, SMART_SWAPS } from '../../data/recipes';

export function PreTetGuide() {
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-5">
      {/* Smart Swaps Table */}
      <SectionCard
        title='Bảng "Đổi món thông minh" (Smart Swaps)'
        subtitle="Cắt rò rỉ hàng trăm kcal mỗi ngày mà không cần chịu đói"
      >
        <div className="space-y-2.5">
          {SMART_SWAPS.map((swap) => (
            <div
              key={swap.id}
              className="rounded-2xl border border-[#DFE7E2] bg-[#FAFCFB] p-3.5 dark:border-[#21352D] dark:bg-[#15221C]"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  <span className="rounded-lg bg-[#FEF2F2] px-2.5 py-1 font-medium text-[#991B1B] line-through decoration-[#DC2626]/60 dark:bg-[#2A1315] dark:text-[#FCA5A5]">
                    {swap.oldHabit} ({swap.oldKcal} kcal)
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#135D43] dark:text-[#34D399]" />
                  <span className="rounded-lg bg-[#E5F2EC] px-2.5 py-1 font-semibold text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]">
                    {swap.smartSwap} ({swap.newKcal} kcal)
                  </span>
                </div>
                <span className="tabular-nums shrink-0 rounded-full bg-[#FEF9EA] px-3 py-1 text-xs font-bold text-[#936112] ring-1 ring-[#F0D58C] dark:bg-[#2B2312] dark:text-[#F8D98A] dark:ring-[#5D4A1D]">
                  Tiết kiệm -{swap.savedKcal} kcal
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#51635B] dark:text-[#94AAA0]">{swap.note}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 1.5-Week Pre-Tet Party & Family Meal Guide */}
      <SectionCard
        title="Cẩm nang 1,5 Tuần Cận Tết (Tất niên & Mâm cơm về quê)"
        subtitle="Giai đoạn 4 (26/01 – 05/02/2027): Mục tiêu vàng là GIỮ CÂN 0 tăng ngược qua Ông Công Ông Táo & tiệc tất niên"
        tone="gold"
      >
        <div className="space-y-4">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-sm font-bold text-[#664106] dark:text-[#FCE7A8]">
              <PartyPopper className="h-4 w-4 text-[#B97D19]" />
              <span>Checklist 3 bước đi tiệc tất niên không bị phá vỡ kỷ luật</span>
            </div>
            <div className="space-y-2">
              {PRE_TET_CHECKLIST.map((item) => {
                const done = Boolean(checkedSteps[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleStep(item.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                      done
                        ? 'border-[#86CBB0] bg-[#EEF7F3] dark:border-[#1E5641] dark:bg-[#10261E]'
                        : 'border-[#EBD494] bg-white/90 dark:border-[#4A3B18] dark:bg-[#1E190E]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        done
                          ? 'border-[#135D43] bg-[#135D43] text-white'
                          : 'border-[#C9A85B] bg-white text-transparent dark:bg-[#1E190E]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[#14221C] dark:text-[#ECF3EF]">
                        {item.step}
                      </div>
                      <p className="mt-0.5 text-xs text-[#51635B] dark:text-[#C5B99B]">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white/85 p-4 dark:bg-[#1E190E]">
            <div className="mb-2 flex items-center gap-1.5 text-sm font-bold text-[#664106] dark:text-[#FCE7A8]">
              <Sparkles className="h-4 w-4 text-[#B97D19]" />
              <span>5 mẹo ăn gọn trên mâm cơm gia đình mà không bị ép ăn</span>
            </div>
            <ul className="space-y-1.5 text-xs text-[#394A43] dark:text-[#DFD5BC]">
              {FAMILY_MEAL_TIPS.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B97D19]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
