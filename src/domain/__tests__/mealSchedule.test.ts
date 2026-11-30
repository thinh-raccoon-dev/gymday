import { describe, it, expect } from 'vitest';
import { buildFlexibleMealSchedule } from '../mealSchedule';

describe('mealSchedule', () => {
  it('builds 3-meal schedule for 06:30 wake with past-midnight 01:00 sleep', () => {
    const plan = buildFlexibleMealSchedule('06:30', '01:00');
    expect(plan.mode).toBe('three_meals');
    expect(plan.caffeineCutoff).toBe('15:00');
    expect(plan.lastMealCutoff).toBe('22:30');
    expect(plan.meals.length).toBeGreaterThanOrEqual(4);
    expect(plan.meals[0].timeRange).toContain('07:15');
    // Ensure no negative/broken times
    for (const m of plan.meals) {
      expect(m.timeRange).not.toContain('-');
      expect(m.timeRange).not.toContain('NaN');
    }
  });

  it('builds late-wake 2-main + light bridge schedule for 10:30 wake and 00:30 sleep', () => {
    const plan = buildFlexibleMealSchedule('10:30', '00:30');
    expect(plan.mode).toBe('late_wake_bridge');
    expect(plan.caffeineCutoff).toBe('15:00');
    expect(plan.lastMealCutoff).toBe('22:00');
    expect(plan.meals[0].timeRange).toContain('11:15');
    expect(plan.meals[1].timeRange).toContain('15:30');
    expect(plan.meals[2].timeRange).toContain('21:30');
  });

  it('handles 23:30 same-night sleep cleanly', () => {
    const plan = buildFlexibleMealSchedule('08:00', '23:30');
    expect(plan.mode).toBe('three_meals');
    expect(plan.lastMealCutoff).toBe('21:00');
    expect(plan.meals[2].timeRange).toBe('18:30 – 19:15');
  });
});
