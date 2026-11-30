import { describe, it, expect } from 'vitest';
import {
  buildPhases,
  buildWeighInMilestones,
  computeStreakAndTotals,
  getCampaignDays,
  getDayContext,
  getPlannedWeightOnDate,
  getSpecialMarkers,
  scoreDailyLog,
} from '../timeline';
import type { CampaignConfig, DailyLog, UserProfile } from '../types';

const DEFAULT_PROFILE: UserProfile = {
  gender: 'male',
  age: 22,
  heightCm: 167,
  startWeightKg: 115.0,
  targetWeightKg: 110.0,
  dailyBudgetVnd: 90000,
  hasFridge: false,
  kneeSensitivity: true,
  mildHeadache: true,
};

const DEFAULT_CAMPAIGN: CampaignConfig = {
  name: 'Trước Tết Nguyên Đán Đinh Mùi 2027',
  startDate: '2026-12-01',
  celebrationDate: '2027-02-06',
};

function makeLog(date: string, passedCount: number, spend: number | null = 80000): DailyLog {
  return {
    date,
    waterMl: passedCount >= 1 ? 3200 : 1000,
    hadLiquidCalories: false,
    habits: {
      noLiquidAndWater: passedCount >= 1,
      plateRule: passedCount >= 2,
      noLateJunk: passedCount >= 3,
      walkOrWorkout: passedCount >= 4,
      caffeineAndSleep: passedCount >= 5,
    },
    exerciseMinutes: passedCount >= 4 ? 20 : 0,
    foodSpendVnd: spend,
    bodyStatus: 'ok',
    note: '',
    updatedAt: '2026-12-01T21:00:00Z',
  };
}

describe('timeline', () => {
  it('builds exact 67-day 4-phase default Tet 2027 campaign and 11 milestones', () => {
    const phases = buildPhases(DEFAULT_CAMPAIGN);
    expect(phases).toHaveLength(4);
    expect(phases.map((p) => p.days)).toEqual([14, 28, 14, 11]);
    expect(getCampaignDays(DEFAULT_CAMPAIGN)).toHaveLength(67);

    const milestones = buildWeighInMilestones(DEFAULT_PROFILE, DEFAULT_CAMPAIGN);
    expect(milestones).toHaveLength(11);
    expect(milestones.map((m) => m.date)).toEqual([
      '2026-12-01',
      '2026-12-06',
      '2026-12-13',
      '2026-12-20',
      '2026-12-27',
      '2027-01-03',
      '2027-01-10',
      '2027-01-17',
      '2027-01-24',
      '2027-01-31',
      '2027-02-06',
    ]);

    expect(getPlannedWeightOnDate('2026-12-01', DEFAULT_PROFILE, DEFAULT_CAMPAIGN)).toBe(115.0);
    expect(getPlannedWeightOnDate('2027-01-24', DEFAULT_PROFILE, DEFAULT_CAMPAIGN)).toBe(110.0);
    expect(getPlannedWeightOnDate('2027-01-31', DEFAULT_PROFILE, DEFAULT_CAMPAIGN)).toBe(110.0);
    expect(getPlannedWeightOnDate('2027-02-06', DEFAULT_PROFILE, DEFAULT_CAMPAIGN)).toBe(110.0);
  });

  it('returns accurate day context before, during, on celebration, and after campaign', () => {
    const before = getDayContext('2026-11-30', DEFAULT_CAMPAIGN);
    expect(before.status).toBe('before');
    expect(before.daysUntilStart).toBe(1);
    expect(before.daysUntilCelebration).toBe(68);
    expect(before.sleepTarget).toBe('01:00');

    const week5 = getDayContext('2026-12-29', DEFAULT_CAMPAIGN);
    expect(week5.status).toBe('active');
    expect(week5.phase.id).toBe(2);
    expect(week5.sleepTarget).toBe('00:00');
    expect(week5.recommendedRounds).toBe(3);

    const week7 = getDayContext('2027-01-14', DEFAULT_CAMPAIGN);
    expect(week7.dayNumber).toBe(45);
    expect(week7.phase.id).toBe(3);
    expect(week7.sleepTarget).toBe('23:30');

    const tet = getDayContext('2027-02-06', DEFAULT_CAMPAIGN);
    expect(tet.status).toBe('celebration');

    const after = getDayContext('2027-02-15', DEFAULT_CAMPAIGN);
    expect(after.status).toBe('after');
  });

  it('scales custom campaign dates contiguously without gaps', () => {
    const custom: CampaignConfig = {
      name: 'Chặng 40 ngày',
      startDate: '2026-12-28',
      celebrationDate: '2027-02-06',
    };
    const phases = buildPhases(custom);
    const totalDays = phases.reduce((s, p) => s + p.days, 0);
    expect(totalDays).toBe(40);
    expect(phases[0].startDate).toBe('2026-12-28');
    expect(phases[3].endDate).toBe('2027-02-05');
    expect(getSpecialMarkers(DEFAULT_CAMPAIGN).length).toBeGreaterThanOrEqual(5);
  });

  it('scores daily logs and computes current/best streak without breaking in morning', () => {
    expect(scoreDailyLog(undefined).status).toBe('empty');
    expect(scoreDailyLog(makeLog('2026-12-01', 4)).status).toBe('pass');
    expect(scoreDailyLog(makeLog('2026-12-01', 3)).status).toBe('near');
    expect(scoreDailyLog(makeLog('2026-12-01', 2)).status).toBe('fail');

    const logs: Record<string, DailyLog> = {
      '2026-12-01': makeLog('2026-12-01', 5, 80000),
      '2026-12-02': makeLog('2026-12-02', 4, 85000),
      '2026-12-03': makeLog('2026-12-03', 2, 95000),
      '2026-12-04': makeLog('2026-12-04', 4, 75000),
      '2026-12-05': makeLog('2026-12-05', 5, 85000),
    };
    // Checking on Dec 6 morning before Dec 6 is logged keeps streak from Dec 5
    const stats = computeStreakAndTotals(logs, '2026-12-06');
    expect(stats.currentStreak).toBe(2);
    expect(stats.bestStreak).toBe(2);
    expect(stats.totalPassDays).toBe(4);
    expect(stats.avgFoodSpendVnd).toBe(84000);
  });
});
