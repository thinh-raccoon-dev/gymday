import { addDays, isWeekend } from './dateUtils';
import { createCleanInitialState } from './storage';
import type { AppState, BodyStatus, DailyLog, DateKey, WorkoutLogEntry } from './types';

export function createDemoState(theme: 'light' | 'dark' = 'light'): AppState {
  const base = createCleanInitialState(theme);
  const dailyLogs: Record<DateKey, DailyLog> = {};
  const workoutLogs: WorkoutLogEntry[] = [];

  // 45 days: 2026-12-01 -> 2027-01-14 (Week 7, Day 45/67)
  // Carefully crafted realistic pattern: mostly PASS (4-5/5), a few NEAR (3/5), 3 FAIL (1-2/5),
  // high compliance in Weeks 5 & 6 (Dec 28 - Jan 10) to trigger authentic Auto-Coach 2-week plateau advice!
  const nearDays = new Set(['2026-12-04', '2026-12-12', '2026-12-24', '2027-01-01', '2027-01-11']);
  const failDays = new Set(['2026-12-08', '2026-12-19', '2026-12-25']);
  const kneeMildDays = new Set(['2026-12-10', '2027-01-12']);
  const headacheDays = new Set(['2026-12-03', '2026-12-19']);

  for (let i = 0; i < 45; i++) {
    const date = addDays('2026-12-01', i);
    const weekend = isWeekend(date);
    const isFail = failDays.has(date);
    const isNear = nearDays.has(date);

    let bodyStatus: BodyStatus = 'ok';
    if (kneeMildDays.has(date)) bodyStatus = 'knee_mild';
    else if (headacheDays.has(date)) bodyStatus = 'headache_mild';
    else if (isFail) bodyStatus = 'tired_rest';

    const waterMl = isFail ? 1750 : isNear ? 2750 : i % 3 === 0 ? 3500 : 3250;
    const spend = isFail ? 105000 : isNear ? 92000 : 76000 + ((i * 3000) % 13000);
    const exerciseMin = isFail ? 0 : weekend ? 35 : i < 14 ? 15 : 20;

    dailyLogs[date] = {
      date,
      waterMl,
      hadLiquidCalories: isFail,
      habits: {
        noLiquidAndWater: !isFail && waterMl >= 3000,
        plateRule: !isFail,
        noLateJunk: !isFail && !isNear,
        walkOrWorkout: !isFail,
        caffeineAndSleep: !isFail && (isNear ? false : i % 4 !== 0),
      },
      exerciseMinutes: exerciseMin,
      foodSpendVnd: spend,
      bodyStatus,
      note:
        date === '2026-12-01'
          ? 'Ngày đầu cắt trà sữa, đặt bình nước 1L ngay bàn máy tính.'
          : date === '2027-01-01'
            ? 'Tết Dương lịch đi ăn với bạn, giữ nước lọc + rau trước.'
            : date === '2027-01-14'
              ? 'Tuần 7 — đang giữ đều 3 vòng Calisthenics và ngủ quanh 23:30.'
              : '',
      updatedAt: `${date}T22:00:00Z`,
    };

    if (weekend && !isFail) {
      const rounds = i >= 28 ? 3 : 2;
      workoutLogs.push({
        id: `demo-cal-${date}`,
        date,
        title: `Calisthenics Hạ Cấp Độ (${rounds} vòng)`,
        category: 'calisthenics',
        durationMin: 15,
        rounds,
        pushupReps: rounds * (i >= 28 ? 14 : 11),
        sitToStandReps: rounds * (i >= 28 ? 12 : 10),
        plankSeconds: rounds * (i >= 28 ? 30 : 22),
        kneeFeeling: date === '2026-12-12' ? 'mild_fatigue' : 'ok',
        note: i >= 28 ? 'Đã hạ chống đẩy xuống mép bàn chắc chắn.' : 'Chống đẩy tường ổn, thở đều khi Plank.',
        createdAt: `${date}T17:30:00Z`,
      });
    } else if (i % 5 === 0 && !isFail) {
      workoutLogs.push({
        id: `demo-walk-${date}`,
        date,
        title: 'Đi bộ ngoài trời nhịp đều (2×10 phút)',
        category: 'cardio',
        durationMin: i < 14 ? 15 : 20,
        kneeFeeling: 'ok',
        createdAt: `${date}T18:15:00Z`,
      });
    }
  }

  // Mark half the grocery items bought so user sees progress bar immediately
  const groceryItems = base.grocery.items.map((item, idx) => ({
    ...item,
    bought: idx < 8,
  }));

  return {
    ...base,
    isDemoData: true,
    dailyLogs,
    weighIns: [
      { id: 'demo-w0', date: '2026-12-01', weightKg: 115.0, waistCm: 116.0, note: 'Khởi đầu chặng Tết 2027', isMilestone: true },
      { id: 'demo-w1', date: '2026-12-06', weightKg: 114.2, note: 'Cắt nước ngọt xuống cân rất êm', isMilestone: true },
      { id: 'demo-w2', date: '2026-12-13', weightKg: 113.5, waistCm: 115.0, note: 'Đỡ đau đầu rõ khi đủ 3,2L nước', isMilestone: true },
      { id: 'demo-w3', date: '2026-12-20', weightKg: 112.9, isMilestone: true },
      { id: 'demo-w4', date: '2026-12-27', weightKg: 112.2, waistCm: 113.5, note: 'Quần nới nhẹ 1 nấc', isMilestone: true },
      { id: 'demo-w5', date: '2027-01-03', weightKg: 112.2, note: 'Qua Tết Dương lịch giữ ổn định', isMilestone: true },
      { id: 'demo-w6', date: '2027-01-10', weightKg: 112.2, waistCm: 112.5, note: 'Bụng gọn hơn nhưng cân chững 2 tuần', isMilestone: true },
    ],
    healthLogs: [
      {
        id: 'demo-hl-1',
        label: 'Lần 1 (Tuần 1)',
        date: '2026-12-04',
        systolic: 128,
        diastolic: 82,
        kneeFatigue: 4,
        headachePerWeek: 2,
        note: 'Đo tại nhà thuốc buổi sáng, bác sĩ khuyên tiếp tục uống đủ nước & giảm muối.',
      },
    ],
    workoutLogs: workoutLogs.sort((a, b) => b.date.localeCompare(a.date)),
    grocery: {
      ...base.grocery,
      items: groceryItems,
    },
    mealDisciplineByDate: {
      '2027-01-14': {
        enoughProtein: true,
        correctOrder: true,
        lowOilNoSauce: true,
        noLeftoverMeat: true,
        stopBeforeSleep: false,
      },
    },
    schedulePrefs: {
      wakeTime: '06:30',
      sleepTime: '23:30',
    },
  };
}
