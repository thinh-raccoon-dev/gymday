import { describe, it, expect } from 'vitest';
import { computeGrocerySummary, DEFAULT_GROCERY_STATE } from '../../data/groceryDefaults';
import { diagnoseWeeklyWeighIns } from '../autoCoach';
import { createDemoState } from '../demoData';
import { computeMetrics } from '../formulas';
import {
  createCleanInitialState,
  DEMO_REFERENCE_DATE,
  exportDailyLogsCsv,
  exportStateJson,
  exportWeighInsCsv,
  parseBackupJson,
} from '../storage';

describe('storage & demoData', () => {
  it('creates clean initial state with spec defaults and zero fake logs', () => {
    const state = createCleanInitialState();
    expect(state.isDemoData).toBe(false);
    expect(Object.keys(state.dailyLogs)).toHaveLength(0);
    expect(state.weighIns).toHaveLength(0);
    expect(state.workoutLogs).toHaveLength(0);
    expect(state.healthLogs).toHaveLength(0);
    expect(state.profile.startWeightKg).toBe(115);
    expect(state.profile.heightCm).toBe(167);
    expect(state.profile.targetWeightKg).toBe(110);
    expect(state.profile.dailyBudgetVnd).toBe(90000);
    expect(state.profile.hasFridge).toBe(false);
    expect(state.campaign.startDate).toBe('2026-12-01');
    expect(state.campaign.celebrationDate).toBe('2027-02-06');
  });

  it('generates realistic Week 7 (45-day) demo state pinned to 2027-01-14 with plateau diagnosis', () => {
    expect(DEMO_REFERENCE_DATE).toBe('2027-01-14');
    const demo = createDemoState('dark');
    expect(demo.isDemoData).toBe(true);
    expect(demo.theme).toBe('dark');
    expect(Object.keys(demo.dailyLogs)).toHaveLength(45);
    expect(demo.dailyLogs['2026-12-01']).toBeDefined();
    expect(demo.dailyLogs['2027-01-14']).toBeDefined();
    expect(demo.weighIns.length).toBeGreaterThanOrEqual(7);
    expect(demo.healthLogs.length).toBeGreaterThanOrEqual(1);
    expect(demo.workoutLogs.length).toBeGreaterThanOrEqual(8);

    const latestW = demo.weighIns[demo.weighIns.length - 1].weightKg;
    const diags = diagnoseWeeklyWeighIns(demo, computeMetrics(demo.profile, latestW));
    expect(diags.some((d) => d.advice.includes('Chững 2 tuần'))).toBe(true);
  });

  it('round-trips JSON backup cleanly and safely rejects corrupted/invalid JSON', () => {
    const demo = createDemoState();
    const json = exportStateJson(demo);
    const parsed = parseBackupJson(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.summary.dailyCount).toBe(45);
      expect(parsed.state.profile.startWeightKg).toBe(115);
    }

    const badJson = parseBackupJson('{not valid json');
    expect(badJson.ok).toBe(false);
    if (!badJson.ok) expect(badJson.error.length).toBeGreaterThan(5);

    const missingFields = parseBackupJson('{"schemaVersion":1}');
    expect(missingFields.ok).toBe(false);

    const invalidNumbers = parseBackupJson(
      JSON.stringify({ ...demo, profile: { ...demo.profile, heightCm: -10 } })
    );
    expect(invalidNumbers.ok).toBe(false);
  });

  it('exports UTF-8 BOM CSV with Vietnamese headers and properly escaped quotes/commas', () => {
    const demo = createDemoState();
    demo.dailyLogs['2026-12-01'].note = 'Ăn chuẩn, "không" trà sữa';
    const dailyCsv = exportDailyLogsCsv(demo);
    expect(dailyCsv.startsWith('\uFEFF')).toBe(true);
    expect(dailyCsv).toContain('Ngày,Điểm/5,Đánh giá');
    expect(dailyCsv).toContain('"Ăn chuẩn, ""không"" trà sữa"');

    const weighCsv = exportWeighInsCsv(demo);
    expect(weighCsv.startsWith('\uFEFF')).toBe(true);
    expect(weighCsv).toContain('Ngày,Mốc,Cân nặng thực tế (kg)');
  });

  it('keeps default no-fridge grocery basket within 90,000 VND/day budget and near 121g protein/day', () => {
    const summary = computeGrocerySummary(DEFAULT_GROCERY_STATE, 90000);
    expect(summary.isWithinBudget).toBe(true);
    expect(summary.dailyAvgVnd).toBeLessThanOrEqual(90000);
    expect(summary.dailyAvgProteinG).toBeGreaterThanOrEqual(115);
  });
});
