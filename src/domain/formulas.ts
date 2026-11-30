import type { UserProfile } from './types';

export interface ComputedMetrics {
  startBmi: number;
  currentBmi: number;
  bmrKcal: number;
  tdeeKcal: number;
  targetKcal: number;
  calorieFloorApplied: boolean;
  targetProteinG: number;
  targetWaterL: number;
  targetWaterMl: number;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function computeMetrics(profile: UserProfile, currentWeightKg?: number): ComputedMetrics {
  const heightM = Math.max(1.2, profile.heightCm / 100);
  const startWeight = Math.max(30, profile.startWeightKg);
  const activeWeight = Math.max(30, currentWeightKg ?? startWeight);

  const startBmi = round1(startWeight / (heightM * heightM));
  const currentBmi = round1(activeWeight / (heightM * heightM));

  const genderOffset = profile.gender === 'male' ? 5 : -161;
  const bmrRaw = 10 * activeWeight + 6.25 * profile.heightCm - 5 * profile.age + genderOffset;
  const bmrKcal = Math.round(bmrRaw);

  const tdeeRaw = bmrRaw * 1.25;
  const tdeeKcal = Math.round(tdeeRaw);

  const safeFloor = profile.gender === 'male' ? 1500 : 1200;
  const rawTargetKcal = Math.round(tdeeRaw - 550);
  const calorieFloorApplied = rawTargetKcal < safeFloor;
  const targetKcal = Math.max(safeFloor, rawTargetKcal);

  const targetProteinG = Math.round(Math.max(60, (profile.heightCm - 100) * 1.8));
  const targetWaterL = Math.min(3.5, Math.max(1.5, round1(activeWeight * 0.028)));
  const targetWaterMl = Math.round(targetWaterL * 1000);

  return {
    startBmi,
    currentBmi,
    bmrKcal,
    tdeeKcal,
    targetKcal,
    calorieFloorApplied,
    targetProteinG,
    targetWaterL,
    targetWaterMl,
  };
}
