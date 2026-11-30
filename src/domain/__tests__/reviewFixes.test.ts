import { describe, it, expect } from 'vitest';
import { diagnoseCrossModuleHealth } from '../autoCoach';
import { createDemoState } from '../demoData';
import { computeMetrics } from '../formulas';
import { createCleanInitialState, parseBackupJson } from '../storage';
import { scoreDailyLog } from '../timeline';
import {
  clampNumericDraft,
  loadCalisthenicsSessionFromJson,
  parseOptionalWaistInput,
  removeWorkoutFromState,
  serializeCalisthenicsSession,
  type PersistedCalisthenicsSession,
} from '../stateHelpers';

describe('Whole-branch review regression tests', () => {
  it('C1: persists and restores active Calisthenics session and timestamp countdown across tab switches', () => {
    const now = 1_700_000_000_000;
    const session: PersistedCalisthenicsSession = {
      phase: 'rest',
      targetRounds: 3,
      restSeconds: 50,
      plankSecondsPerSet: 25,
      currentRound: 2,
      exerciseIdx: 2,
      currentReps: 12,
      totalPushups: 24,
      totalSitToStand: 20,
      totalPlankSec: 25,
      kneeFeeling: 'ok',
      sessionNote: 'Đang tập tốt',
      timerRunning: true,
      endTimeMs: now + 35_000,
      remainingSec: 35,
      startedAtMs: now - 300_000,
    };
    const raw = serializeCalisthenicsSession(session);
    const restored = loadCalisthenicsSessionFromJson(raw, now + 10_000);
    expect(restored?.phase).toBe('rest');
    expect(restored?.currentRound).toBe(2);
    expect(restored?.totalPushups).toBe(24);
    expect(restored?.remainingSec).toBe(25);
  });

  it('C2: clamps numeric profile drafts cleanly within [min, max] on commit without corrupting mid-typing', () => {
    expect(clampNumericDraft('1207', 120, 220, 167, true)).toBe(220);
    expect(clampNumericDraft('1', 120, 220, 167, true)).toBe(120);
    expect(clampNumericDraft('175', 120, 220, 167, true)).toBe(175);
    expect(clampNumericDraft('', 120, 220, 167, true)).toBe(167);
    expect(clampNumericDraft('70000', 30000, 1000000, 90000, true)).toBe(70000);
    expect(clampNumericDraft('114.6', 35, 250, 115, false)).toBe(114.6);
  });

  it('C3: allows clearing waist to undefined and rejects waist entry when no actual weigh-in exists', () => {
    expect(parseOptionalWaistInput('', 112.0)).toEqual({ ok: true, value: undefined });
    expect(parseOptionalWaistInput('110.5', 112.0)).toEqual({ ok: true, value: 110.5 });
    expect(parseOptionalWaistInput('110.5', undefined).ok).toBe(false);
    expect(parseOptionalWaistInput('15', 112.0).ok).toBe(false);
  });

  it('I5: evaluates only latest BP reading for active danger alert and never renders "undefined"', () => {
    const state = createCleanInitialState();
    state.healthLogs = [
      { id: 'h1', label: 'Lần 1', date: '2026-12-05', systolic: 148, diastolic: 94, kneeFatigue: 3, headachePerWeek: 1 },
      { id: 'h2', label: 'Lần 2', date: '2027-01-05', systolic: 122, diastolic: 78, kneeFatigue: 2, headachePerWeek: 0 },
    ];
    const alertsAfterRecovery = diagnoseCrossModuleHealth(state, computeMetrics(state.profile), '2027-01-06');
    expect(alertsAfterRecovery.some((a) => a.category === 'bp' && a.severity === 'danger')).toBe(false);

    const partialState = createCleanInitialState();
    partialState.healthLogs = [
      { id: 'h-part', label: 'Lần 1', date: '2026-12-05', systolic: 145, diastolic: undefined, kneeFatigue: 2, headachePerWeek: 0 },
    ];
    const partialAlerts = diagnoseCrossModuleHealth(partialState, computeMetrics(partialState.profile), '2026-12-06');
    const bpAlert = partialAlerts.find((a) => a.category === 'bp' && a.severity === 'danger');
    expect(bpAlert).toBeDefined();
    expect(bpAlert?.title).not.toContain('undefined');
  });

  it('I6: deleting a workout log subtracts exerciseMinutes and clears walkOrWorkout if < 15m', () => {
    const state = createCleanInitialState();
    state.workoutLogs = [
      {
        id: 'wk-del',
        date: '2026-12-10',
        title: 'Đi bộ 20p',
        category: 'cardio',
        durationMin: 20,
        kneeFeeling: 'ok',
        createdAt: '2026-12-10T18:00:00Z',
      },
    ];
    state.dailyLogs['2026-12-10'] = {
      date: '2026-12-10',
      waterMl: 0,
      hadLiquidCalories: false,
      habits: {
        noLiquidAndWater: false,
        plateRule: false,
        noLateJunk: false,
        walkOrWorkout: true,
        caffeineAndSleep: false,
      },
      exerciseMinutes: 20,
      foodSpendVnd: null,
      bodyStatus: 'ok',
      note: '',
      updatedAt: '2026-12-10T18:00:00Z',
    };

    const next = removeWorkoutFromState(state, 'wk-del');
    expect(next.workoutLogs).toHaveLength(0);
    expect(next.dailyLogs['2026-12-10'].exerciseMinutes).toBe(0);
    expect(next.dailyLogs['2026-12-10'].habits.walkOrWorkout).toBe(false);
  });

  it('I7: backup parser enforces >=14 day campaign range and sanitizes mealPlanOverrides, mealDisciplineByDate, schedulePrefs', () => {
    const clean = createCleanInitialState();
    const reversedDates = parseBackupJson(
      JSON.stringify({
        ...clean,
        campaign: { name: 'Bad', startDate: '2027-02-06', celebrationDate: '2026-12-01' },
      })
    );
    expect(reversedDates.ok).toBe(false);

    const messy = parseBackupJson(
      JSON.stringify({
        ...clean,
        mealPlanOverrides: { mon: 'not-an-object', tue: { breakfast: 'b-oat-egg', badSlot: 123 } },
        mealDisciplineByDate: {
          '2026-12-01': 'corrupt-string',
          '2026-12-02': { enoughProtein: true, extraJunk: true },
        },
        schedulePrefs: { wakeTime: 'invalid', sleepTime: '23:30' },
      })
    );
    expect(messy.ok).toBe(true);
    if (messy.ok) {
      expect(messy.state.mealPlanOverrides.mon).toBeUndefined();
      expect(messy.state.mealPlanOverrides.tue?.breakfast).toBe('b-oat-egg');
      expect(messy.state.mealDisciplineByDate['2026-12-01']).toBeUndefined();
      expect(Object.keys(messy.state.mealDisciplineByDate['2026-12-02'] ?? {})).toHaveLength(5);
      expect(messy.state.schedulePrefs.wakeTime).toBe('06:30');
      expect(messy.state.schedulePrefs.sleepTime).toBe('23:30');
    }
  });

  it('I10: Demo Mode generates all three compliance tiers (pass, near 3/5 amber, and fail)', () => {
    const demo = createDemoState();
    const statuses = Object.values(demo.dailyLogs).map((l) => scoreDailyLog(l).status);
    expect(statuses.filter((s) => s === 'pass').length).toBeGreaterThanOrEqual(25);
    expect(statuses.filter((s) => s === 'near').length).toBeGreaterThanOrEqual(3);
    expect(statuses.filter((s) => s === 'fail').length).toBeGreaterThanOrEqual(2);
  });
});
