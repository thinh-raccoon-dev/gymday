import { Coffee, MoonStar, Sparkles } from 'lucide-react';
import { SectionCard } from '../../components/SectionCard';
import { HEADACHE_TIPS, SLEEP_STEPS } from '../../data/activities';
import { getDayContext } from '../../domain/timeline';
import { useApp } from '../../state/AppContext';

export function SleepGuide() {
  const { state, todayKey } = useApp();
  const todayCtx = getDayContext(todayKey, state.campaign);

  const activeStep =
    todayCtx.sleepTarget === '01:00'
      ? 1
      : todayCtx.sleepTarget === '00:30'
        ? 2
        : todayCtx.sleepTarget === '00:00'
          ? 3
          : 4;

  return (
    <SectionCard
      title="Lộ Trình Chỉnh Giấc Ngủ 4 Nấc & Giảm Đau Đầu Nhẹ"
      subtitle="Kéo giờ ngủ sớm dần từ 01:00–02:00 về 23:30 để giảm hormone đói đêm (ghrelin) và hết đau đầu sáng"
      action={
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9EA] px-3 py-1 text-xs font-bold text-[#936112] ring-1 ring-[#F0D58C] dark:bg-[#2B2312] dark:text-[#F8D98A] dark:ring-[#5D4A1D]">
          <Coffee className="h-3.5 w-3.5" />
          Cắt caffeine sau 15:00
        </span>
      }
    >
      {/* 4-Step Sleep Progression */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {SLEEP_STEPS.map((st) => {
          const isCurrent = st.step === activeStep;
          return (
            <div
              key={st.step}
              className={`rounded-2xl border p-3.5 transition-colors ${
                isCurrent
                  ? 'border-[#135D43] bg-[#EEF7F3] dark:border-[#2BB682] dark:bg-[#112A21]'
                  : 'border-[#DFE7E2] bg-[#FAFCFB] dark:border-[#21352D] dark:bg-[#15221C]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#135D43] dark:text-[#34D399]">
                  Nấc {st.step}
                </span>
                {isCurrent && (
                  <span className="rounded-full bg-[#135D43] px-2 py-0.5 text-[10px] font-bold text-white dark:bg-[#2BB682] dark:text-[#082218]">
                    Đang áp dụng
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-base font-bold">
                <MoonStar className="h-4 w-4 text-[#B97D19] dark:text-[#F0BA49]" />
                <span className="tabular-nums">{st.target}</span>
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#51635B] dark:text-[#94AAA0]">
                {st.phaseLabel}
              </div>
              <p className="mt-1.5 text-xs text-[#394A43] dark:text-[#C5D6CE]">{st.tip}</p>
            </div>
          );
        })}
      </div>

      {/* 3 Practical Headache Prevention Tips */}
      <div className="mt-4 rounded-2xl border border-[#DFE7E2] bg-[#F8FAF8] p-4 dark:border-[#21352D] dark:bg-[#15221C]">
        <div className="mb-2.5 flex items-center gap-1.5 text-sm font-bold text-[#14221C] dark:text-[#ECF3EF]">
          <Sparkles className="h-4 w-4 text-[#B97D19]" />
          <span>3 mẹo thực tế giảm đau đầu nhẹ khi ngồi máy tính nhiều</span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {HEADACHE_TIPS.map((tip) => (
            <div
              key={tip.title}
              className="rounded-xl bg-white p-3 text-xs dark:bg-[#101B16]"
            >
              <div className="font-bold text-[#135D43] dark:text-[#6EE7B7]">{tip.title}</div>
              <p className="mt-1 text-[#51635B] dark:text-[#94AAA0]">{tip.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}
