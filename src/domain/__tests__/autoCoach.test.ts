import { describe, it, expect } from 'vitest';
import { DEFAULT_GROCERY_STATE } from '../../data/groceryDefaults';
import { diagnoseCrossModuleHealth, diagnoseWeeklyWeighIns } from '../autoCoach';
import { computeMetrics } from '../formulas';
import type { AppState, DailyLog } from '../types';

function makePassLog(date: string, pass: boolean, bodyStatus: DailyLog['bodyStatus'] = 'ok', spend = 80000): DailyLog {
  return {
    date,
    waterMl: pass ? 3200 : 1200,
    hadLiquidCalories: !pass,
    habits: {
      noLiquidAndWater: pass,
      plateRule: pass,
      noLateJunk: pass,
      walkOrWorkout: pass,
      caffeineAndSleep: pass,
    },
    exerciseMinutes: pass ? 20 : 0,
    foodSpendVnd: spend,
    bodyStatus,
    note: '',
    updatedAt: `${date}T21:00:00Z`,
  };
}

function makeBaseState(overrides: Partial<AppState> = {}): AppState {
  return {
    schemaVersion: 1,
    theme: 'light',
    isDemoData: false,
    profile: {
      gender: 'male',
      age: 22,
      heightCm: 167,
      startWeightKg: 115.0,
      targetWeightKg: 110.0,
      dailyBudgetVnd: 90000,
      hasFridge: false,
      kneeSensitivity: true,
      mildHeadache: true,
    },
    campaign: {
      name: 'Trước Tết 2027',
      startDate: '2026-12-01',
      celebrationDate: '2027-02-06',
    },
    dailyLogs: {},
    weighIns: [],
    healthLogs: [],
    workoutLogs: [],
    mealPlanOverrides: {},
    mealDisciplineByDate: {},
    strictWeekendMode: false,
    grocery: DEFAULT_GROCERY_STATE,
    schedulePrefs: { wakeTime: '06:30', sleepTime: '01:00' },
    ...overrides,
  };
}

describe('autoCoach', () => {
  it('diagnoses safe pace, safety override (>1.5kg/wk even with low compliance), low compliance, 2-week plateau, and maintenance', () => {
    const dailyLogs: Record<string, DailyLog> = {};
    // Week 1 (Dec 1-6): 5/6 PASS
    ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'].forEach(
      (d) => (dailyLogs[d] = makePassLog(d, true))
    );
    // Week 2 (Dec 7-13): 2/7 PASS (low compliance) BUT huge 2.0 kg drop -> safety warning MUST override!
    ['2026-12-07', '2026-12-08'].forEach((d) => (dailyLogs[d] = makePassLog(d, true)));
    // Week 3 (Dec 14-20): 3/7 PASS with 0.6 kg drop -> low compliance warning
    ['2026-12-14', '2026-12-15', '2026-12-16'].forEach((d) => (dailyLogs[d] = makePassLog(d, true)));
    // Week 4 (Dec 21-27): 6/7 PASS, flat (-0.0 kg)
    ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26'].forEach(
      (d) => (dailyLogs[d] = makePassLog(d, true))
    );
    // Week 5 (Dec 28 - Jan 3): 6/7 PASS, flat (-0.0 kg) -> 2-week plateau!
    ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'].forEach(
      (d) => (dailyLogs[d] = makePassLog(d, true))
    );

    const state = makeBaseState({
      dailyLogs,
      weighIns: [
        { id: 'w0', date: '2026-12-01', weightKg: 115.0 },
        { id: 'w1', date: '2026-12-06', weightKg: 114.4 }, // -0.6 kg in 5 days -> ~0.84 kg/wk safe!
        { id: 'w2', date: '2026-12-13', weightKg: 112.4 }, // -2.0 kg/wk -> safety override!
        { id: 'w3', date: '2026-12-20', weightKg: 111.8 }, // -0.6 kg/wk, 3/7 PASS -> low compliance!
        { id: 'w4', date: '2026-12-27', weightKg: 111.8 }, // 1st flat week
        { id: 'w5', date: '2027-01-03', weightKg: 111.8 }, // 2nd flat week with >=5 PASS -> plateau!
        { id: 'w9', date: '2027-01-31', weightKg: 110.0 },
        { id: 'w10', date: '2027-02-06', weightKg: 110.3 }, // +0.3 kg maintenance -> excellent!
      ],
    });

    const metrics = computeMetrics(state.profile, 110.3);
    const list = diagnoseWeeklyWeighIns(state, metrics);
    const byDate = Object.fromEntries(list.map((d) => [d.date, d]));

    expect(byDate['2026-12-06'].severity).toBe('good');
    expect(byDate['2026-12-13'].advice).toContain('hơi nhanh');
    expect(byDate['2026-12-20'].advice).toContain('≥ 4–5 ngày/tuần');
    expect(byDate['2027-01-03'].advice).toContain('Chững 2 tuần');
    expect(byDate['2027-02-06'].severity).toBe('good');
    expect(byDate['2027-02-06'].advice).toContain('Giữ cân xuất sắc');
  });

  it('ignores <5-day ad-hoc weigh-ins for weekly rate and normalizes across skipped Sundays', () => {
    const dailyLogs: Record<string, DailyLog> = {};
    for (let d = 1; d <= 20; d++) {
      const key = `2026-12-${String(d).padStart(2, '0')}`;
      dailyLogs[key] = makePassLog(key, true);
    }
    const state = makeBaseState({
      dailyLogs,
      weighIns: [
        { id: 'w0', date: '2026-12-01', weightKg: 115.0 },
        { id: 'mid', date: '2026-12-03', weightKg: 114.2 }, // 2 days later -> skip weekly rate!
        { id: 'w2', date: '2026-12-15', weightKg: 113.6 }, // 14 days from Dec 1 -> -1.4 kg / 2 wks = -0.7 kg/wk safe!
      ],
    });
    const list = diagnoseWeeklyWeighIns(state, computeMetrics(state.profile, 113.6));
    const byDate = Object.fromEntries(list.map((d) => [d.date, d]));
    expect(byDate['2026-12-03'].skippedEvaluation).toBe(true);
    expect(byDate['2026-12-15'].weeklyRateKg).toBeCloseTo(-0.7, 1);
    expect(byDate['2026-12-15'].severity).toBe('good');
  });

  it('triggers immediate red knee alert on a single sharp_pain workout and red BP alert at >=140/90', () => {
    const state = makeBaseState({
      workoutLogs: [
        {
          id: 'wk-1',
          date: '2026-12-10',
          title: 'Calisthenics 15p',
          category: 'calisthenics',
          durationMin: 15,
          kneeFeeling: 'sharp_pain',
          createdAt: '2026-12-10T18:00:00Z',
        },
      ],
      healthLogs: [
        {
          id: 'h-1',
          label: 'Lần 1 (Tuần 1)',
          date: '2026-12-05',
          systolic: 145,
          diastolic: 92,
          kneeFatigue: 4,
          headachePerWeek: 1,
        },
      ],
    });
    const alerts = diagnoseCrossModuleHealth(state, computeMetrics(state.profile), '2026-12-12');
    expect(alerts.some((a) => a.category === 'knee' && a.severity === 'danger')).toBe(true);
    expect(alerts.some((a) => a.category === 'bp' && a.severity === 'danger')).toBe(true);
  });
});
