import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Plus,
  Trash2,
  Youtube,
} from 'lucide-react';
import { useState } from 'react';
import { SectionCard } from '../../components/SectionCard';
import { ACTIVITY_LIBRARY } from '../../data/activities';
import { getYoutubeRecipeUrl } from '../../data/recipes';
import { formatVnDate } from '../../domain/dateUtils';
import { clampNumericDraft } from '../../domain/stateHelpers';
import type { ActivityCategory, ActivityItem, KneeFeeling } from '../../domain/types';
import { useApp } from '../../state/AppContext';

const CATEGORY_TABS: Array<{ key: 'all' | Exclude<ActivityCategory, 'calisthenics' | 'custom'>; label: string }> = [
  { key: 'all', label: 'Tất cả (14)' },
  { key: 'cardio', label: 'Đi bộ & Cardio êm khớp' },
  { key: 'strength', label: 'Kháng lực tại nhà' },
  { key: 'mobility', label: 'Giãn cơ & Giảm đau đầu' },
  { key: 'neat', label: 'Vận động đời thường (NEAT)' },
];

export function ActivityLibrary() {
  const { state, selectedDate, addWorkoutLog, deleteWorkoutLog } = useApp();
  const [filter, setFilter] = useState<'all' | Exclude<ActivityCategory, 'calisthenics' | 'custom'>>('all');
  const [justLoggedId, setJustLoggedId] = useState<string | null>(null);

  // Custom activity form
  const [showCustom, setShowCustom] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customMinutesDraft, setCustomMinutesDraft] = useState('20');
  const [customKnee, setCustomKnee] = useState<KneeFeeling>('ok');
  const [customNote, setCustomNote] = useState('');

  const filteredActivities =
    filter === 'all'
      ? ACTIVITY_LIBRARY
      : ACTIVITY_LIBRARY.filter((a) => a.category === filter);

  const handleQuickLog = (item: ActivityItem) => {
    addWorkoutLog({
      date: selectedDate,
      title: item.title,
      category: item.category,
      durationMin: item.durationMin,
      kneeFeeling: 'ok',
    });
    setJustLoggedId(item.id);
    window.setTimeout(() => setJustLoggedId(null), 2200);
  };

  const handleCustomSubmit = () => {
    if (!customTitle.trim()) return;
    const durationMin = clampNumericDraft(customMinutesDraft, 5, 240, 20, true);
    addWorkoutLog({
      date: selectedDate,
      title: customTitle.trim(),
      category: 'custom',
      durationMin,
      kneeFeeling: customKnee,
      note: customNote.trim() || undefined,
    });
    setCustomTitle('');
    setCustomMinutesDraft('20');
    setCustomKnee('ok');
    setCustomNote('');
    setShowCustom(false);
  };

  const totalMinutesLogged = state.workoutLogs.reduce((s, w) => s + w.durationMin, 0);

  return (
    <div className="space-y-5">
      {/* Multi-Discipline Safe Activity Library */}
      <SectionCard
        title="Thư Viện Gợi Ý Hoạt Động Đa Dạng Cho Mọi Người (An Toàn Gối)"
        subtitle="Không gò bó 1 bộ môn — tự do chọn hoạt động phù hợp sức và hoàn cảnh mỗi ngày, bấm 1 chạm để ghi nhận"
        action={
          <button
            type="button"
            onClick={() => setShowCustom((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
          >
            <Plus className="h-3.5 w-3.5" />
            Tự ghi hoạt động tùy ý
          </button>
        }
      >
        {/* Custom Activity Form */}
        {showCustom && (
          <div className="mb-4 rounded-2xl border border-[#C5E2D4] bg-[#EEF7F3] p-4 dark:border-[#1E4738] dark:bg-[#10261E]">
            <div className="mb-2.5 text-xs font-bold text-[#135D43] dark:text-[#6EE7B7]">
              Tự ghi bất kỳ bài tập hoặc hoạt động thể chất nào cho ngày {formatVnDate(selectedDate, true)}
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <label className="space-y-1 text-xs sm:col-span-2">
                <span>Tên hoạt động / bài tập</span>
                <input
                  type="text"
                  placeholder="VD: Tập máy kéo xô phòng gym, Cầu lông nhẹ, Đạp xe..."
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span>Thời lượng (5–240 phút)</span>
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={customMinutesDraft}
                  onChange={(e) => setCustomMinutesDraft(e.target.value)}
                  onBlur={() =>
                    setCustomMinutesDraft(
                      String(clampNumericDraft(customMinutesDraft, 5, 240, 20, true))
                    )
                  }
                  className="tabular-nums w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span>Cảm giác khớp gối</span>
                <select
                  value={customKnee}
                  onChange={(e) => setCustomKnee(e.target.value as KneeFeeling)}
                  className="w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
                >
                  <option value="ok">Ổn</option>
                  <option value="mild_fatigue">Hơi mỏi nhẹ</option>
                  <option value="sharp_pain">Nhói khớp gối</option>
                </select>
              </label>
              <label className="space-y-1 text-xs sm:col-span-4">
                <span>Chi tiết hiệp / rep / ghi chú (tùy chọn)</span>
                <input
                  type="text"
                  placeholder="VD: 3 hiệp × 12 lần, nhịp tim êm..."
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  className="w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
                />
              </label>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleCustomSubmit}
                className="rounded-xl bg-[#135D43] px-4 py-2 text-xs font-semibold text-white"
              >
                Lưu & Cộng phút vào Hôm Nay
              </button>
              <button
                type="button"
                onClick={() => setShowCustom(false)}
                className="rounded-xl border border-[#B7DFCE] px-3 py-2 text-xs"
              >
                Hủy
              </button>
            </div>
          </div>
        )}

        {/* Filter Pills */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.key
                  ? 'bg-[#135D43] text-white dark:bg-[#2BB682] dark:text-[#082218]'
                  : 'bg-[#EEF3F0] text-[#394A43] hover:bg-[#DFEBE5] dark:bg-[#1A2C24] dark:text-[#BFD1C9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Activity Grid */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredActivities.map((item) => {
            const logged = justLoggedId === item.id;
            const loadCls =
              item.kneeLoad === 'zero'
                ? 'bg-[#E5F2EC] text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]'
                : 'bg-[#FEF9EA] text-[#936112] dark:bg-[#2B2312] dark:text-[#F8D98A]';

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DFE7E2] bg-[#FAFCFB] p-4 dark:border-[#21352D] dark:bg-[#15221C]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${loadCls}`}>
                      {item.kneeLoadLabel}
                    </span>
                    <span className="tabular-nums inline-flex items-center gap-1 text-xs font-semibold text-[#51635B] dark:text-[#94AAA0]">
                      <Clock className="h-3.5 w-3.5" />
                      {item.durationMin} phút
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-[#14221C] dark:text-[#ECF3EF]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#51635B] dark:text-[#94AAA0]">{item.benefit}</p>
                  <ul className="mt-2 space-y-1 text-xs text-[#394A43] dark:text-[#C5D6CE]">
                    {item.steps.map((s, idx) => (
                      <li key={idx}>• {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#DFE7E2] pt-3 dark:border-[#21352D]">
                  <button
                    type="button"
                    onClick={() => handleQuickLog(item)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                      logged
                        ? 'bg-[#2BB682] text-[#082218]'
                        : 'bg-[#135D43] text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {logged ? `Đã ghi +${item.durationMin}p!` : `Ghi nhanh (+${item.durationMin}p)`}
                  </button>
                  <a
                    href={getYoutubeRecipeUrl(item.youtubeQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] dark:border-[#5C2024] dark:bg-[#2A1315] dark:text-[#FCA5A5]"
                  >
                    <Youtube className="h-3.5 w-3.5" />
                    Video mẫu
                    <ExternalLink className="h-3 w-3 opacity-75" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* Workout Journal History */}
      <SectionCard
        title={`Nhật Ký Tập Luyện (${state.workoutLogs.length} buổi · ${totalMinutesLogged} phút)`}
        subtitle="Tự động lưu lịch sử tất cả buổi Calisthenics, đi bộ và hoạt động tự ghi"
      >
        {state.workoutLogs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#CBD8D1] p-4 text-center text-xs text-[#51635B] dark:border-[#243B32] dark:text-[#94AAA0]">
            Chưa có buổi tập nào được lưu. Bấm <strong>"Bắt đầu tập 15 phút"</strong> hoặc <strong>"Ghi nhanh"</strong> một hoạt động ở trên để bắt đầu!
          </p>
        ) : (
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {state.workoutLogs.map((wk) => {
              const kneeBadge =
                wk.kneeFeeling === 'sharp_pain'
                  ? 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-[#2A1315] dark:text-[#FCA5A5]'
                  : wk.kneeFeeling === 'mild_fatigue'
                    ? 'bg-[#FEF9EA] text-[#936112] dark:bg-[#2B2312] dark:text-[#F8D98A]'
                    : 'bg-[#E5F2EC] text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]';
              const kneeLabel =
                wk.kneeFeeling === 'sharp_pain'
                  ? 'Nhói gối'
                  : wk.kneeFeeling === 'mild_fatigue'
                    ? 'Hơi mỏi gối'
                    : 'Gối êm';

              return (
                <div
                  key={wk.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#DFE7E2] bg-white px-3.5 py-2.5 text-xs dark:border-[#21352D] dark:bg-[#15221C]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-nums font-semibold text-[#51635B] dark:text-[#94AAA0]">
                        {formatVnDate(wk.date, true)}
                      </span>
                      <span className="font-bold text-[#14221C] dark:text-[#ECF3EF]">
                        {wk.title}
                      </span>
                      <span className="tabular-nums rounded-md bg-[#EEF3F0] px-2 py-0.5 font-semibold dark:bg-[#1C2E26]">
                        {wk.durationMin}p
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${kneeBadge}`}>
                        {kneeLabel}
                      </span>
                    </div>
                    {(wk.pushupReps || wk.sitToStandReps || wk.plankSeconds) && (
                      <div className="mt-1 tabular-nums text-[11px] text-[#51635B] dark:text-[#94AAA0]">
                        {wk.pushupReps ? `Chống đẩy: ${wk.pushupReps} lần · ` : ''}
                        {wk.sitToStandReps ? `Ngồi-đứng: ${wk.sitToStandReps} lần · ` : ''}
                        {wk.plankSeconds ? `Plank: ${wk.plankSeconds}s` : ''}
                      </div>
                    )}
                    {wk.note && (
                      <p className="mt-0.5 text-[11px] text-[#51635B] dark:text-[#94AAA0]">
                        {wk.note}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteWorkoutLog(wk.id)}
                    aria-label="Xóa buổi tập"
                    className="shrink-0 rounded-lg p-1.5 text-[#8CA097] hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:hover:bg-[#2A1315]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
