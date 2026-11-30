import { HeartPulse, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SectionCard } from '../../components/SectionCard';
import { formatVnDate } from '../../domain/dateUtils';
import type { HealthLogEntry } from '../../domain/types';
import { useApp } from '../../state/AppContext';

function classifyBp(sys?: number, dia?: number): { label: string; cls: string } {
  if (!sys || !dia) {
    return {
      label: 'Chưa đo',
      cls: 'bg-[#EEF3F0] text-[#51635B] dark:bg-[#1B2D25] dark:text-[#94AAA0]',
    };
  }
  if (sys >= 140 || dia >= 90) {
    return {
      label: 'Cao (≥140/90 — nên kiểm tra y tế)',
      cls: 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-[#2A1315] dark:text-[#FCA5A5]',
    };
  }
  if (sys >= 130 || dia >= 85) {
    return {
      label: 'Hơi cao — theo dõi thêm',
      cls: 'bg-[#FEF9EA] text-[#936112] dark:bg-[#2B2312] dark:text-[#F8D98A]',
    };
  }
  return {
    label: 'Bình thường ổn định',
    cls: 'bg-[#E5F2EC] text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]',
  };
}

export function HealthLogSection() {
  const { state, todayKey, upsertHealthLog, deleteHealthLog } = useApp();
  const [showAdd, setShowAdd] = useState(false);

  const [label, setLabel] = useState('Lần đo bổ sung');
  const [date, setDate] = useState(todayKey);
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [kneeFatigue, setKneeFatigue] = useState(3);
  const [headachePerWeek, setHeadachePerWeek] = useState(1);
  const [note, setNote] = useState('');

  const slot1 = state.healthLogs.find((h) => h.id === 'slot-round-1' || h.label.includes('Lần 1'));
  const slot2 = state.healthLogs.find((h) => h.id === 'slot-round-2' || h.label.includes('Lần 2'));
  const otherEntries = state.healthLogs.filter((h) => h !== slot1 && h !== slot2);

  const startPresetEdit = (presetId: string, presetLabel: string, existing?: HealthLogEntry) => {
    setShowAdd(true);
    setLabel(existing?.label ?? presetLabel);
    setDate(existing?.date ?? todayKey);
    setSystolic(existing?.systolic ? String(existing.systolic) : '');
    setDiastolic(existing?.diastolic ? String(existing.diastolic) : '');
    setKneeFatigue(existing?.kneeFatigue ?? 3);
    setHeadachePerWeek(existing?.headachePerWeek ?? 1);
    setNote(existing?.note ?? '');
    setEditingId(existing?.id ?? presetId);
  };

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setShowAdd(false);
    setEditingId(null);
    setDate(todayKey);
    setFormError(null);
  }, [todayKey, state.isDemoData]);

  const handleSave = () => {
    const sysRaw = systolic.trim();
    const diaRaw = diastolic.trim();
    if ((sysRaw && !diaRaw) || (!sysRaw && diaRaw)) {
      setFormError('Vui lòng nhập đủ cả Huyết áp tâm thu và tâm trương (hoặc để trống cả hai).');
      return;
    }
    let parsedSys: number | undefined;
    let parsedDia: number | undefined;
    if (sysRaw && diaRaw) {
      const s = Math.round(Number(sysRaw));
      const d = Math.round(Number(diaRaw));
      if (!Number.isFinite(s) || !Number.isFinite(d) || s < 60 || s > 260 || d < 40 || d > 160 || d >= s) {
        setFormError('Huyết áp hợp lệ: tâm thu 60–260 mmHg, tâm trương 40–160 mmHg (và thấp hơn tâm thu).');
        return;
      }
      parsedSys = s;
      parsedDia = d;
    }

    setFormError(null);
    const entry: HealthLogEntry = {
      id: editingId ?? `hl-${Date.now()}`,
      label: label.trim() || 'Lần đo sức khỏe',
      date: date || todayKey,
      systolic: parsedSys,
      diastolic: parsedDia,
      kneeFatigue: Math.min(10, Math.max(1, kneeFatigue)),
      headachePerWeek: Math.max(0, headachePerWeek),
      note: note.trim() || undefined,
    };
    upsertHealthLog(entry);
    setShowAdd(false);
    setEditingId(null);
    setNote('');
  };

  const renderSlotCard = (title: string, presetId: string, entry?: HealthLogEntry) => {
    const bp = classifyBp(entry?.systolic, entry?.diastolic);
    return (
      <div className="rounded-2xl border border-[#DFE7E2] bg-[#FAFCFB] p-4 dark:border-[#21352D] dark:bg-[#15221C]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-sm font-bold">{entry?.label ?? title}</div>
            <div className="text-xs text-[#51635B] dark:text-[#94AAA0]">
              {entry ? `Ngày đo: ${formatVnDate(entry.date, true)}` : 'Chưa ghi dữ liệu'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => startPresetEdit(presetId, title, entry)}
            className="rounded-lg border border-[#135D43] px-2.5 py-1 text-xs font-semibold text-[#135D43] hover:bg-[#EEF7F3] dark:border-[#34D399] dark:text-[#34D399] dark:hover:bg-[#16362A]"
          >
            {entry ? 'Cập nhật' : 'Nhập ngay'}
          </button>
        </div>

        {entry && (
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tabular-nums font-semibold">
                Huyết áp:{' '}
                {entry.systolic && entry.diastolic
                  ? `${entry.systolic}/${entry.diastolic} mmHg`
                  : 'Chưa ghi'}
              </span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${bp.cls}`}>
                {bp.label}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-white p-2 dark:bg-[#101B16]">
                <span className="text-[#51635B] dark:text-[#94AAA0]">Mỏi khớp gối: </span>
                <strong className="tabular-nums">{entry.kneeFatigue}/10</strong>
              </div>
              <div className="rounded-xl bg-white p-2 dark:bg-[#101B16]">
                <span className="text-[#51635B] dark:text-[#94AAA0]">Đau đầu: </span>
                <strong className="tabular-nums">{entry.headachePerWeek} lần/tuần</strong>
              </div>
            </div>
            {entry.note && (
              <p className="text-[#51635B] dark:text-[#94AAA0]">Ghi chú: {entry.note}</p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <SectionCard
      title="Sổ Chỉ Số Sức Khỏe Cơ Bản"
      subtitle="Theo dõi Huyết áp, mức mỏi khớp gối (1–10) và tần suất đau đầu qua từng giai đoạn"
      action={
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setLabel(`Lần đo #${state.healthLogs.length + 1}`);
            setDate(todayKey);
            setSystolic('');
            setDiastolic('');
            setKneeFatigue(3);
            setHeadachePerWeek(1);
            setNote('');
            setShowAdd(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm lần đo
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {renderSlotCard('Lần 1 (Tuần 1 — Đánh giá đầu vào)', 'slot-round-1', slot1)}
        {renderSlotCard('Lần 2 (Trước Tết — Đối chiếu cải thiện)', 'slot-round-2', slot2)}
      </div>

      {otherEntries.length > 0 && (
        <div className="mt-3 space-y-2">
          {otherEntries.map((entry) => {
            const bp = classifyBp(entry.systolic, entry.diastolic);
            return (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFE7E2] px-3.5 py-2.5 text-xs dark:border-[#21352D]"
              >
                <div>
                  <span className="font-semibold">{entry.label}</span>{' '}
                  <span className="tabular-nums text-[#51635B] dark:text-[#94AAA0]">
                    ({formatVnDate(entry.date, true)})
                  </span>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="tabular-nums">
                      HA: {entry.systolic && entry.diastolic ? `${entry.systolic}/${entry.diastolic}` : '—'}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${bp.cls}`}>
                      {bp.label}
                    </span>
                    <span className="tabular-nums">Gối: {entry.kneeFatigue}/10</span>
                    <span className="tabular-nums">Đau đầu: {entry.headachePerWeek}/tuần</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteHealthLog(entry.id)}
                  aria-label="Xóa bản ghi sức khỏe"
                  className="rounded-lg p-1.5 text-[#8CA097] hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:hover:bg-[#2A1315]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Editor Form */}
      {showAdd && (
        <div className="mt-4 rounded-2xl border border-[#C5E2D4] bg-[#EEF7F3] p-4 dark:border-[#1E4738] dark:bg-[#10261E]">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#135D43] dark:text-[#6EE7B7]">
            <HeartPulse className="h-4 w-4" />
            <span>Lưu chỉ số sức khỏe</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label className="col-span-2 space-y-1 text-xs sm:col-span-2">
              <span className="font-medium">Nhãn lần đo</span>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium">Ngày đo</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium">Huyết áp tâm thu (mmHg)</span>
              <input
                type="number"
                placeholder="VD: 125"
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium">Huyết áp tâm trương (mmHg)</span>
              <input
                type="number"
                placeholder="VD: 80"
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium">Đau đầu (lần/tuần)</span>
              <input
                type="number"
                min={0}
                max={21}
                value={headachePerWeek}
                onChange={(e) => setHeadachePerWeek(Number(e.target.value) || 0)}
                className="tabular-nums w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
              />
            </label>
            <label className="col-span-2 space-y-1 text-xs sm:col-span-3">
              <span className="font-medium">
                Mức mỏi khớp gối tuần này: <strong className="tabular-nums">{kneeFatigue}/10</strong>{' '}
                (1 = rất êm, 10 = đau nhiều)
              </span>
              <input
                type="range"
                min={1}
                max={10}
                value={kneeFatigue}
                onChange={(e) => setKneeFatigue(Number(e.target.value))}
                className="w-full accent-[#135D43]"
              />
            </label>
            <label className="col-span-2 space-y-1 text-xs sm:col-span-3">
              <span className="font-medium">Ghi chú</span>
              <input
                type="text"
                placeholder="VD: Đo buổi sáng sau khi ngồi nghỉ 5 phút..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-[#C5E2D4] bg-white px-3 py-2 text-sm dark:border-[#24513F] dark:bg-[#142921]"
              />
            </label>
          </div>
          {formError && (
            <div className="mt-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B] dark:border-[#5C2024] dark:bg-[#2A1315] dark:text-[#FCA5A5]">
              {formError}
            </div>
          )}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-[#135D43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
            >
              Lưu vào Sổ Sức Khỏe
            </button>
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setShowAdd(false);
              }}
              className="rounded-xl border border-[#B7DFCE] px-3.5 py-2 text-xs font-medium"
            >
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Clear medical disclaimer */}
      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#DFE7E2] bg-[#F8FAF8] p-3 text-xs text-[#51635B] dark:border-[#21352D] dark:bg-[#15221C] dark:text-[#94AAA0]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B97D19]" />
        <span>
          <strong>Lưu ý an toàn y tế:</strong> Các chỉ số trong Sổ Sức Khỏe và Auto-Coach chỉ phục vụ theo dõi cá nhân, không thay thế thăm khám bác sĩ. Nếu huyết áp nhiều lần ≥ 140/90 mmHg, đau đầu kéo dài tăng nặng hoặc nhói khớp gối cấp tính, hãy đi khám chuyên khoa.
        </span>
      </div>
    </SectionCard>
  );
}
