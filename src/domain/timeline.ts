import { addDays, diffDays, getWeekdayKey } from './dateUtils';
import type { CampaignConfig, DailyLog, DateKey, UserProfile } from './types';

export interface PhaseInfo {
  id: 1 | 2 | 3 | 4;
  name: string;
  shortName: string;
  startDate: DateKey;
  endDate: DateKey;
  days: number;
  walkTargetMin: number;
  defaultRounds: 2 | 3;
  sleepTarget: string;
  focus: string;
}

export interface SpecialMarker {
  date: DateKey;
  label: string;
  shortLabel: string;
  kind: 'holiday' | 'checkpoint' | 'tet';
}

export interface WeighInMilestone {
  weekIndex: number;
  label: string;
  date: DateKey;
  plannedWeightKg: number;
  isMaintenance: boolean;
  recommendWaist: boolean;
}

export interface DayContext {
  date: DateKey;
  status: 'before' | 'active' | 'celebration' | 'after';
  dayNumber: number | null;
  totalCampaignDays: number;
  daysUntilStart: number;
  daysUntilCelebration: number;
  phase: PhaseInfo;
  sleepTarget: string;
  recommendedRounds: 2 | 3;
  walkTargetMin: number;
  specialMarker?: SpecialMarker;
}

export const DEFAULT_CAMPAIGN_START = '2026-12-01';
export const DEFAULT_CAMPAIGN_CELEBRATION = '2027-02-06';

export function isDefaultTet2027Campaign(campaign: CampaignConfig): boolean {
  return (
    campaign.startDate === DEFAULT_CAMPAIGN_START &&
    campaign.celebrationDate === DEFAULT_CAMPAIGN_CELEBRATION
  );
}

export function getCampaignEndDate(campaign: CampaignConfig): DateKey {
  const span = diffDays(campaign.startDate, campaign.celebrationDate);
  if (span < 14) {
    return addDays(campaign.startDate, 13);
  }
  return addDays(campaign.celebrationDate, -1);
}

export function buildPhases(campaign: CampaignConfig): PhaseInfo[] {
  if (isDefaultTet2027Campaign(campaign)) {
    return [
      {
        id: 1,
        name: 'GĐ 1 — Làm quen & Cắt rò rỉ calo',
        shortName: 'GĐ 1: Làm quen',
        startDate: '2026-12-01',
        endDate: '2026-12-14',
        days: 14,
        walkTargetMin: 15,
        defaultRounds: 2,
        sleepTarget: '01:00',
        focus: 'Cắt đồ uống ngọt, đặt bình nước 1L, đi chợ không tủ lạnh, đi bộ 15p/ngày, ngủ trước 01:00.',
      },
      {
        id: 2,
        name: 'GĐ 2 — Vào guồng ổn định',
        shortName: 'GĐ 2: Vào guồng',
        startDate: '2026-12-15',
        endDate: '2027-01-11',
        days: 28,
        walkTargetMin: 20,
        defaultRounds: 2,
        sleepTarget: '00:30',
        focus: 'Chuẩn 3 bữa Quy tắc Đĩa Ăn, tăng đi bộ 20p/ngày, tập 2 buổi Calisthenics cuối tuần (tuần 5 lên 3 vòng), kéo ngủ 00:30 → 00:00.',
      },
      {
        id: 3,
        name: 'GĐ 3 — Về đích sớm mục tiêu',
        shortName: 'GĐ 3: Về đích sớm',
        startDate: '2027-01-12',
        endDate: '2027-01-25',
        days: 14,
        walkTargetMin: 20,
        defaultRounds: 3,
        sleepTarget: '23:30',
        focus: 'Chốt sớm mốc giảm 3–5+ kg tạo vùng đệm an toàn, ổn định giờ ngủ quanh 23:30.',
      },
      {
        id: 4,
        name: 'GĐ 4 — Đệm cận Tết & Giữ cân',
        shortName: 'GĐ 4: Giữ cân Tết',
        startDate: '2027-01-26',
        endDate: '2027-02-05',
        days: 11,
        walkTargetMin: 20,
        defaultRounds: 3,
        sleepTarget: '23:30',
        focus: 'Chế độ giữ cân (0 tăng ngược) qua Ông Công Ông Táo (30/01), tiệc tất niên và mâm cơm gia đình.',
      },
    ];
  }

  const endDate = getCampaignEndDate(campaign);
  const totalDays = Math.max(14, diffDays(campaign.startDate, endDate) + 1);
  const d1 = Math.max(3, Math.round((totalDays * 14) / 67));
  const d2 = Math.max(4, Math.round((totalDays * 28) / 67));
  const d3 = Math.max(3, Math.round((totalDays * 14) / 67));
  const d4 = Math.max(2, totalDays - d1 - d2 - d3);

  const s1 = campaign.startDate;
  const e1 = addDays(s1, d1 - 1);
  const s2 = addDays(e1, 1);
  const e2 = addDays(s2, d2 - 1);
  const s3 = addDays(e2, 1);
  const e3 = addDays(s3, d3 - 1);
  const s4 = addDays(e3, 1);
  const e4 = addDays(s4, d4 - 1);

  return [
    {
      id: 1,
      name: 'GĐ 1 — Làm quen & Cắt rò rỉ calo',
      shortName: 'GĐ 1: Làm quen',
      startDate: s1,
      endDate: e1,
      days: d1,
      walkTargetMin: 15,
      defaultRounds: 2,
      sleepTarget: '01:00',
      focus: 'Cắt calo lỏng, đủ nước, làm quen thực đơn không tủ lạnh và đi bộ 15p/ngày.',
    },
    {
      id: 2,
      name: 'GĐ 2 — Vào guồng ổn định',
      shortName: 'GĐ 2: Vào guồng',
      startDate: s2,
      endDate: e2,
      days: d2,
      walkTargetMin: 20,
      defaultRounds: 2,
      sleepTarget: '00:30',
      focus: 'Chuẩn Đĩa Ăn, tăng đi bộ 20p/ngày, tăng Calisthenics lên 3 vòng ở nửa sau giai đoạn.',
    },
    {
      id: 3,
      name: 'GĐ 3 — Về đích sớm mục tiêu',
      shortName: 'GĐ 3: Về đích sớm',
      startDate: s3,
      endDate: e3,
      days: d3,
      walkTargetMin: 20,
      defaultRounds: 3,
      sleepTarget: '23:30',
      focus: 'Chốt sớm mục tiêu cân nặng tạo vùng đệm ổn định, giữ giấc ngủ quanh 23:30.',
    },
    {
      id: 4,
      name: 'GĐ 4 — Đệm & Giữ cân ổn định',
      shortName: 'GĐ 4: Giữ cân',
      startDate: s4,
      endDate: e4,
      days: d4,
      walkTargetMin: 20,
      defaultRounds: 3,
      sleepTarget: '23:30',
      focus: 'Duy trì cân nặng ổn định không tăng ngược qua giai đoạn tiệc & về đích.',
    },
  ];
}

export function getSpecialMarkers(campaign: CampaignConfig): SpecialMarker[] {
  const phases = buildPhases(campaign);
  const markers: SpecialMarker[] = [
    { date: '2027-01-01', label: 'Tết Dương lịch (01/01/2027)', shortLabel: 'Tết DL', kind: 'holiday' },
    {
      date: isDefaultTet2027Campaign(campaign) ? '2027-01-24' : phases[2].endDate,
      label: 'Chốt 8 tuần giảm chính',
      shortLabel: 'Chốt GĐ 3',
      kind: 'checkpoint',
    },
    {
      date: '2027-01-30',
      label: '23 tháng Chạp — Ông Công Ông Táo',
      shortLabel: 'Ông Táo',
      kind: 'holiday',
    },
    {
      date: '2027-02-05',
      label: '29 Tết — Đêm Giao thừa',
      shortLabel: '29 Tết',
      kind: 'tet',
    },
    {
      date: '2027-02-06',
      label: 'Mùng 1 Tết Đinh Mùi 2027',
      shortLabel: 'Mùng 1 Tết',
      kind: 'tet',
    },
  ];

  if (isDefaultTet2027Campaign(campaign)) {
    markers.push({
      date: '2027-01-25',
      label: 'Hoàn tất 8 tuần giảm chính (24–25/01)',
      shortLabel: 'Chốt 8T',
      kind: 'checkpoint',
    });
  }
  return markers;
}

export function getCampaignDays(campaign: CampaignConfig): DateKey[] {
  const endDate = getCampaignEndDate(campaign);
  const total = Math.max(1, diffDays(campaign.startDate, endDate) + 1);
  const days: DateKey[] = [];
  for (let i = 0; i < total; i++) {
    days.push(addDays(campaign.startDate, i));
  }
  return days;
}

function getTargetReachDate(campaign: CampaignConfig): DateKey {
  if (isDefaultTet2027Campaign(campaign)) return '2027-01-24';
  const phases = buildPhases(campaign);
  return phases[2].endDate;
}

export function getPlannedWeightOnDate(
  date: DateKey,
  profile: UserProfile,
  campaign: CampaignConfig
): number {
  const reachDate = getTargetReachDate(campaign);
  const totalLossDays = Math.max(1, diffDays(campaign.startDate, reachDate));
  const elapsed = diffDays(campaign.startDate, date);
  if (elapsed <= 0) return Math.round(profile.startWeightKg * 10) / 10;
  if (elapsed >= totalLossDays) return Math.round(profile.targetWeightKg * 10) / 10;
  const ratio = elapsed / totalLossDays;
  const val = profile.startWeightKg - (profile.startWeightKg - profile.targetWeightKg) * ratio;
  return Math.round(val * 10) / 10;
}

export function buildWeighInMilestones(
  profile: UserProfile,
  campaign: CampaignConfig
): WeighInMilestone[] {
  const phases = buildPhases(campaign);
  const maintenanceStart = phases[3].startDate;

  if (isDefaultTet2027Campaign(campaign)) {
    const raw: Array<{ weekIndex: number; label: string; date: DateKey; recommendWaist: boolean }> = [
      { weekIndex: 0, label: 'Tuần 0 — Bắt đầu', date: '2026-12-01', recommendWaist: true },
      { weekIndex: 1, label: 'Tuần 1 (CN)', date: '2026-12-06', recommendWaist: false },
      { weekIndex: 2, label: 'Tuần 2 (CN)', date: '2026-12-13', recommendWaist: true },
      { weekIndex: 3, label: 'Tuần 3 (CN)', date: '2026-12-20', recommendWaist: false },
      { weekIndex: 4, label: 'Tuần 4 (CN)', date: '2026-12-27', recommendWaist: true },
      { weekIndex: 5, label: 'Tuần 5 (CN)', date: '2027-01-03', recommendWaist: false },
      { weekIndex: 6, label: 'Tuần 6 (CN)', date: '2027-01-10', recommendWaist: true },
      { weekIndex: 7, label: 'Tuần 7 (CN)', date: '2027-01-17', recommendWaist: false },
      { weekIndex: 8, label: 'Tuần 8 (CN — Chốt mục tiêu)', date: '2027-01-24', recommendWaist: true },
      { weekIndex: 9, label: 'Tuần 9 (CN — Cận Tết)', date: '2027-01-31', recommendWaist: false },
      { weekIndex: 10, label: 'Mùng 1 Tết Đinh Mùi', date: '2027-02-06', recommendWaist: true },
    ];
    return raw.map((item) => ({
      ...item,
      plannedWeightKg: getPlannedWeightOnDate(item.date, profile, campaign),
      isMaintenance: item.date >= maintenanceStart,
    }));
  }

  const dates: DateKey[] = [campaign.startDate];
  let cursor = addDays(campaign.startDate, 1);
  while (cursor < campaign.celebrationDate) {
    if (getWeekdayKey(cursor) === 'sun') {
      dates.push(cursor);
    }
    cursor = addDays(cursor, 1);
  }
  if (dates[dates.length - 1] !== campaign.celebrationDate) {
    dates.push(campaign.celebrationDate);
  }

  return dates.map((date, idx) => {
    const isFirst = idx === 0;
    const isLast = idx === dates.length - 1;
    const label = isFirst
      ? 'Tuần 0 — Bắt đầu'
      : isLast
        ? 'Ngày đích chặng'
        : `Tuần ${idx} (CN)`;
    return {
      weekIndex: idx,
      label,
      date,
      plannedWeightKg: getPlannedWeightOnDate(date, profile, campaign),
      isMaintenance: date >= maintenanceStart,
      recommendWaist: idx % 2 === 0 || isLast,
    };
  });
}

export function getDayContext(date: DateKey, campaign: CampaignConfig): DayContext {
  const phases = buildPhases(campaign);
  const endDate = getCampaignEndDate(campaign);
  const totalCampaignDays = Math.max(1, diffDays(campaign.startDate, endDate) + 1);
  const daysUntilStart = diffDays(date, campaign.startDate);
  const daysUntilCelebration = diffDays(date, campaign.celebrationDate);
  const markers = getSpecialMarkers(campaign);
  const specialMarker = markers.find((m) => m.date === date);

  if (date < campaign.startDate) {
    return {
      date,
      status: 'before',
      dayNumber: null,
      totalCampaignDays,
      daysUntilStart,
      daysUntilCelebration,
      phase: phases[0],
      sleepTarget: phases[0].sleepTarget,
      recommendedRounds: 2,
      walkTargetMin: phases[0].walkTargetMin,
      specialMarker,
    };
  }

  if (date === campaign.celebrationDate) {
    return {
      date,
      status: 'celebration',
      dayNumber: totalCampaignDays,
      totalCampaignDays,
      daysUntilStart: 0,
      daysUntilCelebration: 0,
      phase: phases[3],
      sleepTarget: '23:30',
      recommendedRounds: 3,
      walkTargetMin: 20,
      specialMarker,
    };
  }

  if (date > campaign.celebrationDate) {
    return {
      date,
      status: 'after',
      dayNumber: diffDays(campaign.startDate, date) + 1,
      totalCampaignDays,
      daysUntilStart: 0,
      daysUntilCelebration,
      phase: phases[3],
      sleepTarget: '23:30',
      recommendedRounds: 3,
      walkTargetMin: 20,
      specialMarker,
    };
  }

  const dayNumber = diffDays(campaign.startDate, date) + 1;
  const activePhase =
    phases.find((p) => date >= p.startDate && date <= p.endDate) ?? phases[phases.length - 1];

  let sleepTarget = activePhase.sleepTarget;
  let recommendedRounds: 2 | 3 = activePhase.defaultRounds;

  if (activePhase.id === 2) {
    const midOffset = Math.floor(activePhase.days / 2);
    const secondHalfStart = addDays(activePhase.startDate, midOffset);
    if (date >= secondHalfStart) {
      sleepTarget = '00:00';
      recommendedRounds = 3;
    }
  }

  return {
    date,
    status: 'active',
    dayNumber,
    totalCampaignDays,
    daysUntilStart: 0,
    daysUntilCelebration,
    phase: activePhase,
    sleepTarget,
    recommendedRounds,
    walkTargetMin: activePhase.walkTargetMin,
    specialMarker,
  };
}

export function hasDailyLogActivity(log?: DailyLog): boolean {
  if (!log) return false;
  const anyHabit = Object.values(log.habits).some(Boolean);
  return (
    anyHabit ||
    log.waterMl > 0 ||
    log.hadLiquidCalories ||
    log.exerciseMinutes > 0 ||
    log.foodSpendVnd !== null ||
    log.bodyStatus !== 'ok' ||
    log.note.trim().length > 0
  );
}

export function scoreDailyLog(log?: DailyLog): {
  score: number;
  status: 'pass' | 'near' | 'fail' | 'empty';
  label: string;
} {
  if (!log || !hasDailyLogActivity(log)) {
    return { score: 0, status: 'empty', label: 'Chưa ghi' };
  }
  const score = Object.values(log.habits).filter(Boolean).length;
  if (score >= 4) return { score, status: 'pass', label: 'ĐẠT' };
  if (score === 3) return { score, status: 'near', label: 'GẦN ĐẠT' };
  return { score, status: 'fail', label: 'CẦN CHỈNH' };
}

export function computeStreakAndTotals(
  dailyLogs: Record<DateKey, DailyLog>,
  todayKey: DateKey
): {
  currentStreak: number;
  bestStreak: number;
  totalPassDays: number;
  avgFoodSpendVnd: number | null;
} {
  const entries = Object.values(dailyLogs).sort((a, b) => a.date.localeCompare(b.date));
  let totalPassDays = 0;
  let bestStreak = 0;
  let run = 0;
  let prevPassDate: DateKey | null = null;
  let spendSum = 0;
  let spendCount = 0;

  for (const log of entries) {
    if (log.foodSpendVnd !== null && log.foodSpendVnd > 0) {
      spendSum += log.foodSpendVnd;
      spendCount += 1;
    }
    if (scoreDailyLog(log).status === 'pass') {
      totalPassDays += 1;
      if (prevPassDate && diffDays(prevPassDate, log.date) === 1) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > bestStreak) bestStreak = run;
      prevPassDate = log.date;
    }
  }

  // Current streak: start from today if PASS, else start from yesterday so morning check-in doesn't falsely reset streak
  let currentStreak = 0;
  let cursor =
    scoreDailyLog(dailyLogs[todayKey]).status === 'pass' ? todayKey : addDays(todayKey, -1);

  while (scoreDailyLog(dailyLogs[cursor]).status === 'pass') {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  return {
    currentStreak,
    bestStreak,
    totalPassDays,
    avgFoodSpendVnd: spendCount > 0 ? Math.round(spendSum / spendCount) : null,
  };
}
