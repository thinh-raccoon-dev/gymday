import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SectionCard } from '../../components/SectionCard';
import { diagnoseCrossModuleHealth, diagnoseWeeklyWeighIns } from '../../domain/autoCoach';
import { formatVnDate } from '../../domain/dateUtils';
import { parseOptionalWaistInput } from '../../domain/stateHelpers';
import { buildWeighInMilestones, getPlannedWeightOnDate } from '../../domain/timeline';
import type { DateKey } from '../../domain/types';
import { useApp } from '../../state/AppContext';
import { HealthLogSection } from './HealthLogSection';
import { ProgressCharts } from './ProgressCharts';

export function ProgressTab() {
  const {
    state,
    todayKey,
    metrics,
    setActiveTab,
    upsertWeighIn,
    deleteWeighIn,
  } = useApp();

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customDate, setCustomDate] = useState(todayKey);
  const [customWeight, setCustomWeight] = useState('');
  const [customWaist, setCustomWaist] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [tableError, setTableError] = useState<string | null>(null);
  const [customFormError, setCustomFormError] = useState<string | null>(null);

  const milestones = useMemo(
    () => buildWeighInMilestones(state.profile, state.campaign),
    [state.profile, state.campaign]
  );

  const weeklyDiagnoses = useMemo(
    () => diagnoseWeeklyWeighIns(state, metrics),
    [state, metrics]
  );

  const crossAlerts = useMemo(
    () => diagnoseCrossModuleHealth(state, metrics, todayKey),
    [state, metrics, todayKey]
  );

  const diagByDate = useMemo(
    () => new Map(weeklyDiagnoses.map((d) => [d.date, d])),
    [weeklyDiagnoses]
  );

  const latestDiagnosis = useMemo(() => {
    const evaluated = weeklyDiagnoses.filter((d) => !d.skippedEvaluation);
    return evaluated[evaluated.length - 1] ?? weeklyDiagnoses[weeklyDiagnoses.length - 1] ?? null;
  }, [weeklyDiagnoses]);

  // Merge 11 campaign milestones + any custom ad-hoc weigh-in dates chronologically
  const unifiedRows = useMemo(() => {
    const milestoneMap = new Map(milestones.map((m) => [m.date, m]));
    const weighMap = new Map(state.weighIns.map((w) => [w.date, w]));
    const dateSet = new Set<DateKey>([
      ...milestones.map((m) => m.date),
      ...state.weighIns.map((w) => w.date),
    ]);

    return Array.from(dateSet)
      .sort((a, b) => a.localeCompare(b))
      .map((date) => {
        const ms = milestoneMap.get(date);
        const entry = weighMap.get(date);
        return {
          date,
          label: ms ? ms.label : 'Ghi thêm tự do',
          isMilestone: Boolean(ms),
          recommendWaist: ms?.recommendWaist ?? false,
          plannedWeightKg: ms?.plannedWeightKg ?? getPlannedWeightOnDate(date, state.profile, state.campaign),
          entry,
          diagnosis: diagByDate.get(date),
        };
      });
  }, [milestones, state.weighIns, state.profile, state.campaign, diagByDate]);

  const handleInlineWeightChange = (
    input: HTMLInputElement,
    date: DateKey,
    existingWeight?: number,
    existingWaist?: number,
    existingNote?: string,
    isMilestone?: boolean
  ) => {
    const trimmed = input.value.trim();
    if (!trimmed) {
      input.value = existingWeight !== undefined ? String(existingWeight) : '';
      setTableError(null);
      return;
    }
    const val = parseFloat(trimmed.replace(',', '.'));
    if (!Number.isFinite(val) || val < 30 || val > 300) {
      input.value = existingWeight !== undefined ? String(existingWeight) : '';
      setTableError('Cân nặng hợp lệ nằm trong khoảng 30 – 300 kg.');
      return;
    }
    setTableError(null);
    upsertWeighIn({
      date,
      weightKg: val,
      waistCm: existingWaist,
      note: existingNote,
      isMilestone,
    });
  };

  const handleInlineWaistChange = (
    input: HTMLInputElement,
    date: DateKey,
    existingWeight?: number,
    existingWaist?: number,
    existingNote?: string,
    isMilestone?: boolean
  ) => {
    const parsed = parseOptionalWaistInput(input.value, existingWeight);
    if (!parsed.ok) {
      input.value = existingWaist !== undefined ? String(existingWaist) : '';
      setTableError(parsed.error);
      return;
    }
    setTableError(null);
    upsertWeighIn({
      date,
      weightKg: existingWeight!,
      waistCm: parsed.value,
      note: existingNote,
      isMilestone,
    });
  };

  const handleAddCustomWeighIn = () => {
    const w = parseFloat(customWeight.replace(',', '.'));
    if (!customDate) {
      setCustomFormError('Vui lòng chọn ngày cân.');
      return;
    }
    if (!Number.isFinite(w) || w < 30 || w > 300) {
      setCustomFormError('Vui lòng nhập cân nặng hợp lệ từ 30 đến 300 kg.');
      return;
    }
    const waistRes = parseOptionalWaistInput(customWaist, w);
    if (!waistRes.ok) {
      setCustomFormError(waistRes.error);
      return;
    }
    setCustomFormError(null);
    upsertWeighIn({
      date: customDate,
      weightKg: w,
      waistCm: waistRes.value,
      note: customNote.trim() || undefined,
      isMilestone: false,
    });
    setCustomWeight('');
    setCustomWaist('');
    setCustomNote('');
    setShowCustomForm(false);
  };

  return (
    <div className="space-y-5">
      {/* Holistic Auto-Coach Panel */}
      <SectionCard
        title="Auto-Coach Toàn Diện"
        subtitle="Chẩn đoán tự động từ tốc độ giảm cân, số ngày ĐẠT và tín hiệu khớp gối / đau đầu / huyết áp"
        tone={
          latestDiagnosis?.severity === 'good'
            ? 'emerald'
            : latestDiagnosis?.severity === 'warn'
              ? 'gold'
              : 'default'
        }
      >
        {latestDiagnosis ? (
          <div className="rounded-2xl bg-white/90 p-4 dark:bg-[#12221B]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#135D43] dark:text-[#34D399]" />
                <span className="text-base font-bold">{latestDiagnosis.title}</span>
              </div>
              <span className="tabular-nums rounded-full bg-[#EEF7F3] px-3 py-1 text-xs font-semibold text-[#135D43] dark:bg-[#16362A] dark:text-[#6EE7B7]">
                Mốc gần nhất: {formatVnDate(latestDiagnosis.date, true)}
                {latestDiagnosis.deltaKg !== null &&
                  ` (${latestDiagnosis.deltaKg > 0 ? '+' : ''}${latestDiagnosis.deltaKg.toFixed(1)} kg)`}
              </span>
            </div>
            <p className="mt-2 text-sm text-[#394A43] dark:text-[#D1E0D9]">
              {latestDiagnosis.advice}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#C5D4CC] bg-white/70 p-4 text-sm text-[#51635B] dark:border-[#243B32] dark:bg-[#15221C] dark:text-[#94AAA0]">
            Chưa có dữ liệu cân nặng. Hãy nhập cân nặng buổi sáng sau khi đi vệ sinh vào bảng các mốc bên dưới (Tuần 0: <strong>{state.profile.startWeightKg.toFixed(1)} kg</strong>) để kích hoạt Auto-Coach!
          </div>
        )}

        {/* Cross-Module Early Alerts */}
        {crossAlerts.length > 0 && (
          <div className="mt-3 space-y-2">
            {crossAlerts.map((alert) => {
              const boxCls =
                alert.severity === 'danger'
                  ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] dark:border-[#5C2024] dark:bg-[#2A1315] dark:text-[#FCA5A5]'
                  : alert.severity === 'warn'
                    ? 'border-[#F0D58C] bg-[#FEF9EA] text-[#734E0E] dark:border-[#4A3B18] dark:bg-[#231D10] dark:text-[#F8D98A]'
                    : 'border-[#C5E2D4] bg-white text-[#135D43] dark:border-[#24513F] dark:bg-[#13261E] dark:text-[#86EFAC]';
              return (
                <div
                  key={alert.id}
                  className={`flex flex-col justify-between gap-2 rounded-xl border p-3 text-xs sm:flex-row sm:items-center ${boxCls}`}
                >
                  <div className="flex items-start gap-2.5">
                    {alert.severity === 'danger' || alert.severity === 'warn' ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <div>
                      <div className="font-bold">{alert.title}</div>
                      <p className="mt-0.5 opacity-90">{alert.detail}</p>
                    </div>
                  </div>
                  {alert.actionTab && alert.actionTab !== 'progress' && (
                    <button
                      type="button"
                      onClick={() => setActiveTab(alert.actionTab!)}
                      className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg bg-black/10 px-2.5 py-1.5 font-semibold hover:bg-black/15 dark:bg-white/10 sm:self-center"
                    >
                      Mở ngay
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Recharts Visualizations */}
      <ProgressCharts />

      {/* 11 Milestones + Custom Ad-Hoc Weigh-In Table */}
      <SectionCard
        title="Bảng 11 Mốc Cân Tuần & Ghi Cân Bất Kỳ Ngày Nào"
        subtitle="Cân sáng Chủ Nhật sau khi đi vệ sinh, trước ăn uống. Đo vòng bụng ngang rốn mỗi 2 tuần."
        action={
          <button
            type="button"
            onClick={() => {
              setCustomDate(todayKey);
              setShowCustomForm((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
          >
            <Plus className="h-3.5 w-3.5" />
            Ghi cân ngày bất kỳ
          </button>
        }
      >
        {showCustomForm && (
          <div className="mb-4 rounded-2xl border border-[#C5E2D4] bg-[#EEF7F3] p-4 dark:border-[#1E4738] dark:bg-[#10261E]">
            <div className="mb-2.5 text-xs font-bold text-[#135D43] dark:text-[#6EE7B7]">
              Thêm bản ghi cân nặng cho bất kỳ ngày nào (kể cả trước 01/12 hoặc sau Tết)
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <label className="space-y-1 text-xs">
                <span>Ngày cân</span>
                <input
                  type="date"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span>Cân nặng (kg)</span>
                <input
                  type="number"
                  step={0.1}
                  placeholder="VD: 113.5"
                  value={customWeight}
                  onChange={(e) => setCustomWeight(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span>Vòng bụng (cm)</span>
                <input
                  type="number"
                  step={0.5}
                  placeholder="Tùy chọn"
                  value={customWaist}
                  onChange={(e) => setCustomWaist(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span>Ghi chú</span>
                <input
                  type="text"
                  placeholder="Tùy chọn"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  className="w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
                />
              </label>
            </div>
            {customFormError && (
              <div className="mt-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B] dark:border-[#5C2024] dark:bg-[#2A1315] dark:text-[#FCA5A5]">
                {customFormError}
              </div>
            )}
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleAddCustomWeighIn}
                className="rounded-xl bg-[#135D43] px-4 py-2 text-xs font-semibold text-white"
              >
                Lưu cân nặng
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomFormError(null);
                  setShowCustomForm(false);
                }}
                className="rounded-xl border border-[#B7DFCE] px-3 py-2 text-xs font-medium"
              >
                Đóng
              </button>
            </div>
          </div>
        )}

        {tableError && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B] dark:border-[#5C2024] dark:bg-[#2A1315] dark:text-[#FCA5A5]">
            <span>{tableError}</span>
            <button type="button" onClick={() => setTableError(null)} className="underline">
              Ẩn
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#DFE7E2] text-[#51635B] dark:border-[#21352D] dark:text-[#94AAA0]">
                <th className="py-2.5 pr-3 font-semibold">Mốc & Ngày</th>
                <th className="px-2 py-2.5 font-semibold">Mục tiêu</th>
                <th className="px-2 py-2.5 font-semibold">Thực tế (kg)</th>
                <th className="px-2 py-2.5 font-semibold">Vòng bụng (cm)</th>
                <th className="px-2 py-2.5 font-semibold">Chẩn đoán Auto-Coach</th>
                <th className="py-2.5 pl-2 text-right font-semibold">Xóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F0] dark:divide-[#1C2D26]">
              {unifiedRows.map((row) => {
                const diag = row.diagnosis;
                const badgeCls =
                  diag?.severity === 'good'
                    ? 'bg-[#E5F2EC] text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]'
                    : diag?.severity === 'warn'
                      ? 'bg-[#FEF9EA] text-[#936112] dark:bg-[#2B2312] dark:text-[#F8D98A]'
                      : 'bg-[#F1F5F3] text-[#51635B] dark:bg-[#182620] dark:text-[#94AAA0]';

                return (
                  <tr key={row.date} className="align-middle">
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-[#14221C] dark:text-[#ECF3EF]">
                        {row.label}
                      </div>
                      <div className="tabular-nums text-[11px] text-[#51635B] dark:text-[#94AAA0]">
                        {formatVnDate(row.date, true)}
                        {row.recommendWaist && ' · Nên đo bụng'}
                      </div>
                    </td>
                    <td className="tabular-nums px-2 py-2.5 font-medium text-[#B97D19] dark:text-[#F0BA49]">
                      {row.plannedWeightKg.toFixed(1)} kg
                    </td>
                    <td className="px-2 py-2.5">
                      <input
                        type="number"
                        step={0.1}
                        min={30}
                        max={300}
                        key={`${row.date}-w-${row.entry?.weightKg ?? 'empty'}`}
                        defaultValue={row.entry?.weightKg ?? ''}
                        placeholder={row.date === state.campaign.startDate ? String(state.profile.startWeightKg) : '—'}
                        onBlur={(e) =>
                          handleInlineWeightChange(
                            e.currentTarget,
                            row.date,
                            row.entry?.weightKg,
                            row.entry?.waistCm,
                            row.entry?.note,
                            row.isMilestone
                          )
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                        className="tabular-nums w-20 rounded-lg border border-[#DFE7E2] bg-white px-2 py-1.5 text-xs font-semibold dark:border-[#263C33] dark:bg-[#15221C]"
                      />
                    </td>
                    <td className="px-2 py-2.5">
                      <input
                        type="number"
                        step={0.5}
                        min={40}
                        max={220}
                        disabled={!row.entry}
                        key={`${row.date}-waist-${row.entry?.waistCm ?? 'empty'}`}
                        defaultValue={row.entry?.waistCm ?? ''}
                        placeholder={
                          !row.entry
                            ? 'Nhập cân trước'
                            : row.recommendWaist
                              ? 'Đo cm'
                              : '—'
                        }
                        onBlur={(e) =>
                          handleInlineWaistChange(
                            e.currentTarget,
                            row.date,
                            row.entry?.weightKg,
                            row.entry?.waistCm,
                            row.entry?.note,
                            row.isMilestone
                          )
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                        className="tabular-nums w-24 rounded-lg border border-[#DFE7E2] bg-white px-2 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-55 dark:border-[#263C33] dark:bg-[#15221C]"
                      />
                    </td>
                    <td className="px-2 py-2.5">
                      {diag ? (
                        <div className="space-y-0.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeCls}`}
                          >
                            {diag.severity === 'good' && <CheckCircle2 className="h-3 w-3" />}
                            {diag.title}
                            {diag.deltaKg !== null && (
                              <span className="tabular-nums">
                                ({diag.deltaKg > 0 ? '+' : ''}
                                {diag.deltaKg.toFixed(1)} kg)
                              </span>
                            )}
                          </span>
                          {!diag.skippedEvaluation && diag.windowDays > 0 && (
                            <div className="tabular-nums text-[11px] text-[#51635B] dark:text-[#94AAA0]">
                              Tuân thủ: {diag.passDays}/{diag.windowDays} ngày ĐẠT
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-[#8CA097]">Chờ nhập cân</span>
                      )}
                    </td>
                    <td className="py-2.5 pl-2 text-right">
                      {row.entry && (
                        <button
                          type="button"
                          onClick={() => deleteWeighIn(row.date)}
                          aria-label={`Xóa cân ngày ${row.date}`}
                          className="rounded-lg p-1.5 text-[#8CA097] hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:hover:bg-[#2A1315]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Health Log */}
      <HealthLogSection />
    </div>
  );
}
