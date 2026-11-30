import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SectionCard } from '../../components/SectionCard';
import { formatVnDate, getMonthDays, parseDateKey } from '../../domain/dateUtils';
import { getCampaignDays, getSpecialMarkers, scoreDailyLog } from '../../domain/timeline';
import type { DateKey } from '../../domain/types';
import { useApp } from '../../state/AppContext';

const MONTH_NAMES_VI = [
  'Tháng 1',
  'Tháng 2',
  'Tháng 3',
  'Tháng 4',
  'Tháng 5',
  'Tháng 6',
  'Tháng 7',
  'Tháng 8',
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
];

export function HeatmapCard({ onPickDate }: { onPickDate?: () => void }) {
  const { state, todayKey, selectedDate, setSelectedDate } = useApp();
  const [viewMode, setViewMode] = useState<'campaign' | 'month'>('campaign');

  const initialMonth = parseDateKey(selectedDate);
  const [monthCursor, setMonthCursor] = useState<{ year: number; month0: number }>({
    year: initialMonth.getFullYear(),
    month0: initialMonth.getMonth(),
  });

  useEffect(() => {
    const dt = parseDateKey(todayKey);
    setMonthCursor({ year: dt.getFullYear(), month0: dt.getMonth() });
  }, [todayKey, state.isDemoData]);

  const campaignDays = useMemo(() => getCampaignDays(state.campaign), [state.campaign]);
  const markers = useMemo(() => getSpecialMarkers(state.campaign), [state.campaign]);
  const markerMap = useMemo(() => new Map(markers.map((m) => [m.date, m])), [markers]);

  const monthDays = useMemo(
    () => getMonthDays(monthCursor.year, monthCursor.month0),
    [monthCursor.year, monthCursor.month0]
  );

  // Leading empty cells for Monday-first calendar grid
  const leadingBlanks = useMemo(() => {
    const first = parseDateKey(monthDays[0]);
    const dow = first.getDay(); // 0=Sun..6=Sat
    return dow === 0 ? 6 : dow - 1;
  }, [monthDays]);

  const shiftMonth = (delta: number) => {
    setMonthCursor((prev) => {
      const d = new Date(prev.year, prev.month0 + delta, 1);
      return { year: d.getFullYear(), month0: d.getMonth() };
    });
  };

  const handleSelect = (key: DateKey) => {
    setSelectedDate(key);
    onPickDate?.();
  };

  const renderCell = (key: DateKey, indexLabel?: string) => {
    const log = state.dailyLogs[key];
    const scored = scoreDailyLog(log);
    const marker = markerMap.get(key);
    const isFuture = key > todayKey;
    const isSelected = key === selectedDate;
    const isToday = key === todayKey;

    let bgClass =
      'bg-[#EEF3F0] text-[#51635B] border-[#DFE7E2] dark:bg-[#17251F] dark:text-[#8CA298] dark:border-[#24382F]';
    if (scored.status === 'pass') {
      bgClass =
        'bg-[#135D43] text-white border-[#0F4834] dark:bg-[#228B63] dark:text-white dark:border-[#34D399]';
    } else if (scored.status === 'near') {
      bgClass =
        'bg-[#F5C451] text-[#4C3103] border-[#D49424] dark:bg-[#A17218] dark:text-[#FEF9EA] dark:border-[#D49424]';
    } else if (scored.status === 'fail') {
      bgClass =
        'bg-[#E55353] text-white border-[#C53030] dark:bg-[#9B2C2C] dark:text-white dark:border-[#F87171]';
    } else if (isFuture) {
      bgClass =
        'bg-[#F8FAF8] text-[#97AAA1] border-dashed border-[#D5E0DA] dark:bg-[#101A16] dark:text-[#52685F] dark:border-[#1E3129]';
    }

    return (
      <button
        key={key}
        type="button"
        onClick={() => handleSelect(key)}
        title={`${formatVnDate(key, true)} — ${scored.label} (${scored.score}/5)${marker ? ` · ${marker.label}` : ''}`}
        className={`relative flex flex-col items-center justify-center rounded-xl border p-1.5 text-center transition-transform active:scale-95 ${bgClass} ${
          isSelected
            ? 'ring-2 ring-[#14221C] ring-offset-2 ring-offset-white dark:ring-[#F0BA49] dark:ring-offset-[#121E19]'
            : ''
        } ${marker ? 'ring-1 ring-[#D49424]' : ''}`}
      >
        {marker && (
          <Star className="absolute right-1 top-1 h-2.5 w-2.5 fill-[#F0BA49] text-[#B97D19]" />
        )}
        <span className="tabular-nums text-[11px] font-bold leading-none">
          {formatVnDate(key, false)}
        </span>
        <span className="mt-1 tabular-nums text-[10px] opacity-85">
          {scored.status !== 'empty' ? `${scored.score}/5` : isToday ? 'Nay' : indexLabel ?? '·'}
        </span>
      </button>
    );
  };

  return (
    <SectionCard
      title={`Lưới lịch hành trình (${viewMode === 'campaign' ? `${campaignDays.length} ngày chặng` : `${MONTH_NAMES_VI[monthCursor.month0]} ${monthCursor.year}`})`}
      subtitle="Bấm vào bất kỳ ngày nào để xem lại hoặc chấm công bù"
      action={
        <div className="inline-flex rounded-xl border border-[#DFE7E2] bg-[#F4F7F5] p-0.5 dark:border-[#263C33] dark:bg-[#162620]">
          <button
            type="button"
            onClick={() => setViewMode('campaign')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'campaign'
                ? 'bg-white text-[#135D43] shadow-xs dark:bg-[#1F3A2F] dark:text-[#6EE7B7]'
                : 'text-[#51635B] dark:text-[#94AAA0]'
            }`}
          >
            Chặng mục tiêu
          </button>
          <button
            type="button"
            onClick={() => setViewMode('month')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'month'
                ? 'bg-white text-[#135D43] shadow-xs dark:bg-[#1F3A2F] dark:text-[#6EE7B7]'
                : 'text-[#51635B] dark:text-[#94AAA0]'
            }`}
          >
            Lịch từng tháng
          </button>
        </div>
      }
    >
      {/* Legend */}
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#51635B] dark:text-[#94AAA0]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#135D43] dark:bg-[#228B63]" /> ĐẠT (≥4/5)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#F5C451] dark:bg-[#A17218]" /> GẦN ĐẠT (3/5)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#E55353] dark:bg-[#9B2C2C]" /> CẦN CHỈNH (≤2/5)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Star className="h-3 w-3 fill-[#F0BA49] text-[#B97D19]" /> Mốc đặc biệt
        </span>
      </div>

      {viewMode === 'campaign' ? (
        <>
          <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-10 md:grid-cols-12">
            {campaignDays.map((key, idx) => renderCell(key, `N${idx + 1}`))}
          </div>
          {/* Special Milestones Reference Strip */}
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#DFE7E2] pt-3 dark:border-[#21352D]">
            {markers
              .filter((m) => m.date !== '2027-01-25')
              .map((m) => (
                <button
                  key={m.date}
                  type="button"
                  onClick={() => handleSelect(m.date)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#F0D58C] bg-[#FEF9EA] px-2.5 py-1 text-[11px] font-medium text-[#734E0E] hover:bg-[#FDF0CC] dark:border-[#4A3B18] dark:bg-[#231D10] dark:text-[#F8D98A]"
                >
                  <Star className="h-3 w-3 fill-[#F0BA49] text-[#B97D19]" />
                  <span className="tabular-nums font-semibold">{formatVnDate(m.date)}</span>
                  <span>{m.shortLabel}</span>
                </button>
              ))}
          </div>
        </>
      ) : (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DFE7E2] px-3 py-1.5 text-xs font-medium hover:bg-[#F4F7F5] dark:border-[#263C33] dark:hover:bg-[#182B23]"
            >
              <ChevronLeft className="h-4 w-4" />
              Tháng trước
            </button>
            <div className="text-sm font-bold">
              {MONTH_NAMES_VI[monthCursor.month0]} / {monthCursor.year}
            </div>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DFE7E2] px-3 py-1.5 text-xs font-medium hover:bg-[#F4F7F5] dark:border-[#263C33] dark:hover:bg-[#182B23]"
            >
              Tháng sau
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-[#51635B] dark:text-[#94AAA0]">
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: leadingBlanks }).map((_, i) => (
              <div key={`blank-${i}`} />
            ))}
            {monthDays.map((key) => renderCell(key))}
          </div>
        </div>
      )}
    </SectionCard>
  );
}
