import { describe, it, expect } from 'vitest';
import { WEEKDAY_ORDER } from '../dateUtils';
import { computeMetrics } from '../formulas';
import { autoBalanceDayMenu, evaluateDayMenu, getNextRecipeSuggestion } from '../mealEngine';
import type { UserProfile } from '../types';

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

describe('mealEngine', () => {
  it('ensures every single weekday default menu (Mon-Sun) meets strict protein, kcal, budget, and <150 kcal snack rules', () => {
    const metrics = computeMetrics(DEFAULT_PROFILE);
    for (const wd of WEEKDAY_ORDER) {
      const ev = evaluateDayMenu(wd, undefined, metrics, DEFAULT_PROFILE, true, false);
      expect(ev.isCompliant, `Weekday ${wd} alerts: ${JSON.stringify(ev.alerts)}`).toBe(true);
      expect(ev.totalProteinG).toBeGreaterThanOrEqual(metrics.targetProteinG - 10);
      expect(ev.totalKcal).toBeLessThanOrEqual(metrics.targetKcal + 80);
      expect(ev.totalCostVnd).toBeLessThanOrEqual(DEFAULT_PROFILE.dailyBudgetVnd);
      expect(ev.lateSnack.kcal).toBeLessThan(150);
    }
  });

  it('adds late-night rescue snack into totals only when includeLateSnack is true', () => {
    const metrics = computeMetrics(DEFAULT_PROFILE);
    const base = evaluateDayMenu('mon', undefined, metrics, DEFAULT_PROFILE, true, false);
    const withSnack = evaluateDayMenu('mon', undefined, metrics, DEFAULT_PROFILE, true, true);
    expect(withSnack.totalKcal).toBe(base.totalKcal + base.lateSnack.kcal);
    expect(withSnack.totalProteinG).toBe(base.totalProteinG + base.lateSnack.proteinG);
    expect(withSnack.totalCostVnd).toBe(base.totalCostVnd + base.lateSnack.costVnd);
  });

  it('applies +300 kcal controlled Saturday release allowance only when strictWeekendMode is false', () => {
    const metrics = computeMetrics(DEFAULT_PROFILE);
    const flexSat = evaluateDayMenu('sat', undefined, metrics, DEFAULT_PROFILE, false, false);
    const strictSat = evaluateDayMenu('sat', undefined, metrics, DEFAULT_PROFILE, true, false);
    expect(flexSat.isSaturdayReleaseActive).toBe(true);
    expect(strictSat.isSaturdayReleaseActive).toBe(false);
    expect(flexSat.maxAllowedKcal - strictSat.maxAllowedKcal).toBe(300);
  });

  it('cycles suggestions and auto-balances safely even for extreme custom profiles with portion hints', () => {
    const nextBreakfast = getNextRecipeSuggestion('breakfast', 'b-oat-egg');
    expect(nextBreakfast.id).not.toBe('b-oat-egg');
    expect(nextBreakfast.slot).toBe('breakfast');

    const smallProfile: UserProfile = {
      ...DEFAULT_PROFILE,
      gender: 'female',
      heightCm: 154,
      startWeightKg: 58,
      targetWeightKg: 54,
      dailyBudgetVnd: 70000,
    };
    const smallMetrics = computeMetrics(smallProfile);
    const balanced = autoBalanceDayMenu('mon', smallMetrics, smallProfile);
    const ev = evaluateDayMenu('mon', balanced, smallMetrics, smallProfile, true, false);
    expect(ev.breakfast.slot).toBe('breakfast');
    expect(ev.portionHints.length).toBeGreaterThan(0);
  });
});
