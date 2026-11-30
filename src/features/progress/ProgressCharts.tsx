import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SectionCard } from '../../components/SectionCard';
import { addDays, formatVnDate } from '../../domain/dateUtils';
import {
  buildPhases,
  buildWeighInMilestones,
  getPlannedWeightOnDate,
  scoreDailyLog,
} from '../../domain/timeline';
import { useApp } from '../../state/AppContext';

export function ProgressCharts() {
  const { state } = useApp();
  const isDark = state.theme === 'dark';

  const weightChartData = useMemo(() => {
    const milestones = buildWeighInMilestones(state.profile, state.campaign);
    const actualByDate = new Map(state.weighIns.map((w) => [w.date, w.weightKg]));
    const allDates = new Set<string>(milestones.map((m) => m.date));
    state.weighIns.forEach((w) => allDates.add(w.date));

    const sortedDates = Array.from(allDates).sort((a, b) => a.localeCompare(b));
    return sortedDates.map((date) => ({
      date,
      label: formatVnDate(date, false),
      planned: getPlannedWeightOnDate(date, state.profile, state.campaign),
      actual: actualByDate.get(date) ?? null,
    }));
  }, [state.campaign, state.profile, state.weighIns]);

  const yDomain = useMemo(() => {
    const values: number[] = [];
    weightChartData.forEach((p) => {
      values.push(p.planned);
      if (p.actual !== null) values.push(p.actual);
    });
    const min = Math.floor(Math.min(...values, state.profile.targetWeightKg) - 1);
    const max = Math.ceil(Math.max(...values, state.profile.startWeightKg) + 1);
    return [min, max] as [number, number];
  }, [weightChartData, state.profile.startWeightKg, state.profile.targetWeightKg]);

  const phaseChartData = useMemo(() => {
    const phases = buildPhases(state.campaign);
    return phases.map((phase) => {
      let passDays = 0;
      let loggedDays = 0;
      for (let i = 0; i < phase.days; i++) {
        const key = addDays(phase.startDate, i);
        const scored = scoreDailyLog(state.dailyLogs[key]);
        if (scored.status !== 'empty') loggedDays += 1;
        if (scored.status === 'pass') passDays += 1;
      }
      const pct = Math.round((passDays / Math.max(1, phase.days)) * 100);
      return {
        name: `GĐ ${phase.id}`,
        fullName: phase.name,
        pct,
        passDays,
        totalDays: phase.days,
        loggedDays,
      };
    });
  }, [state.campaign, state.dailyLogs]);

  const axisColor = isDark ? '#94AAA0' : '#51635B';
  const gridColor = isDark ? '#21352D' : '#E2EAE5';
  const tooltipBg = isDark ? '#121E19' : '#FFFFFF';
  const tooltipBorder = isDark ? '#263E34' : '#DFE7E2';

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <SectionCard
        title="Biểu đồ Cân nặng: Mục tiêu kế hoạch vs Thực tế"
        subtitle="Giảm tuyến tính về mục tiêu ở Tuần 8 rồi giữ phẳng qua 1,5 tuần cận Tết"
        className="lg:col-span-7"
      >
        <div className="h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weightChartData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis
                dataKey="label"
                tick={{ fill: axisColor, fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: gridColor }}
              />
              <YAxis
                domain={yDomain}
                tick={{ fill: axisColor, fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: gridColor }}
                unit="kg"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: 12,
                  fontSize: 12,
                }}
                formatter={(value: unknown, name: string) => [
                  value !== null && value !== undefined ? `${Number(value).toFixed(1)} kg` : 'Chưa cân',
                  name === 'planned' ? 'Mục tiêu kế hoạch' : 'Cân nặng thực tế',
                ]}
                labelFormatter={(lbl) => `Ngày ${lbl}`}
              />
              <Legend
                wrapperStyle={{ fontSize: 12, paddingTop: 6 }}
                formatter={(val) => (val === 'planned' ? 'Mục tiêu kế hoạch' : 'Cân nặng thực tế')}
              />
              <Line
                type="monotone"
                dataKey="planned"
                stroke={isDark ? '#F0BA49' : '#B97D19'}
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="actual"
                stroke={isDark ? '#34D399' : '#135D43'}
                strokeWidth={3}
                connectNulls
                dot={{ r: 4, fill: isDark ? '#34D399' : '#135D43' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      <SectionCard
        title="Tỷ lệ ngày ĐẠT theo 4 Giai đoạn"
        subtitle="Phần trăm số ngày đạt ≥ 4/5 thói quen cốt lõi"
        className="lg:col-span-5"
      >
        <div className="h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={phaseChartData} margin={{ top: 10, right: 10, left: -16, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: axisColor, fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: gridColor }}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: axisColor, fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: gridColor }}
                unit="%"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: 12,
                  fontSize: 12,
                }}
                formatter={(_value: unknown, _name: string, item: { payload?: { passDays: number; totalDays: number; pct: number } }) => {
                  const p = item.payload;
                  if (!p) return ['', ''];
                  return [`${p.pct}% (${p.passDays}/${p.totalDays} ngày ĐẠT)`, 'Tuân thủ'];
                }}
                labelFormatter={(_label, payload) =>
                  payload?.[0]?.payload?.fullName ?? ''
                }
              />
              <Bar dataKey="pct" radius={[8, 8, 0, 0]} maxBarSize={44}>
                {phaseChartData.map((entry, idx) => (
                  <Cell
                    key={entry.name}
                    fill={
                      idx === 3
                        ? isDark
                          ? '#F0BA49'
                          : '#D49424'
                        : isDark
                          ? '#34D399'
                          : '#135D43'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>
    </div>
  );
}
