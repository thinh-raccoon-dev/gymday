import { describe, it, expect } from 'vitest';
import { computeMetrics } from '../formulas';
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

describe('formulas', () => {
  it('matches exact spec formulas for default male profile (22yo, 167cm, 115kg)', () => {
    const m = computeMetrics(DEFAULT_PROFILE);
    expect(m.startBmi).toBe(41.2);
    expect(m.currentBmi).toBe(41.2);
    expect(m.bmrKcal).toBe(2089);
    expect(m.tdeeKcal).toBe(2611);
    expect(m.targetKcal).toBe(2061);
    expect(m.calorieFloorApplied).toBe(false);
    expect(m.targetProteinG).toBe(121);
    expect(m.targetWaterL).toBe(3.2);
    expect(m.targetWaterMl).toBe(3200);
  });

  it('caps water target at 3.5L for heavy weights and updates BMI with currentWeight', () => {
    const m = computeMetrics(DEFAULT_PROFILE, 110.0);
    expect(m.startBmi).toBe(41.2);
    expect(m.currentBmi).toBe(39.4);
    expect(m.targetWaterL).toBe(3.1);

    const heavy = computeMetrics({ ...DEFAULT_PROFILE, startWeightKg: 140 });
    expect(heavy.targetWaterL).toBe(3.5);
  });

  it('enforces safe calorie floors for extreme low-weight profiles', () => {
    const smallFemale = computeMetrics({
      ...DEFAULT_PROFILE,
      gender: 'female',
      age: 30,
      heightCm: 150,
      startWeightKg: 45,
      targetWeightKg: 43,
    });
    expect(smallFemale.targetKcal).toBe(1200);
    expect(smallFemale.calorieFloorApplied).toBe(true);
    expect(smallFemale.targetProteinG).toBe(90);

    const smallMale = computeMetrics({
      ...DEFAULT_PROFILE,
      gender: 'male',
      age: 35,
      heightCm: 158,
      startWeightKg: 52,
      targetWeightKg: 50,
    });
    expect(smallMale.targetKcal).toBe(1500);
    expect(smallMale.calorieFloorApplied).toBe(true);
  });
});
