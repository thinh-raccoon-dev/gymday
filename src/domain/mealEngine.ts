import { DEFAULT_WEEKLY_MENU, RECIPE_BANK } from '../data/recipes';
import { formatVnd } from './dateUtils';
import type { ComputedMetrics } from './formulas';
import type { MealSlotKey, Recipe, UserProfile, WeekdayKey } from './types';

export interface DailyMealAlert {
  level: 'warn' | 'danger';
  message: string;
}

export interface DailyMealEvaluation {
  weekday: WeekdayKey;
  breakfast: Recipe;
  lunch: Recipe;
  dinner: Recipe;
  lateSnack: Recipe;
  includeLateSnack: boolean;
  totalKcal: number;
  totalProteinG: number;
  totalCostVnd: number;
  maxAllowedKcal: number;
  minRequiredProteinG: number;
  maxBudgetVnd: number;
  isSaturdayReleaseActive: boolean;
  alerts: DailyMealAlert[];
  portionHints: string[];
  isCompliant: boolean;
}

const RECIPE_MAP = new Map<string, Recipe>(RECIPE_BANK.map((r) => [r.id, r]));

export function getRecipesBySlot(slot: MealSlotKey): Recipe[] {
  return RECIPE_BANK.filter((r) => r.slot === slot);
}

export function getRecipeById(id: string | undefined, fallbackSlot: MealSlotKey): Recipe {
  if (id && RECIPE_MAP.has(id)) {
    return RECIPE_MAP.get(id)!;
  }
  return getRecipesBySlot(fallbackSlot)[0];
}

export function getNextRecipeSuggestion(
  slot: MealSlotKey,
  currentId: string,
  maxSlotCostVnd?: number
): Recipe {
  const all = getRecipesBySlot(slot);
  const filtered =
    maxSlotCostVnd !== undefined
      ? all.filter((r) => r.costVnd <= maxSlotCostVnd)
      : all;
  const pool = filtered.length >= 2 ? filtered : all;
  const idx = pool.findIndex((r) => r.id === currentId);
  return pool[(idx + 1) % pool.length];
}

export function evaluateDayMenu(
  weekday: WeekdayKey,
  overrides: Partial<Record<MealSlotKey, string>> | undefined,
  metrics: ComputedMetrics,
  profile: UserProfile,
  strictWeekendMode: boolean,
  includeLateSnack = false
): DailyMealEvaluation {
  const defaults = DEFAULT_WEEKLY_MENU[weekday];
  const breakfast = getRecipeById(overrides?.breakfast ?? defaults.breakfast, 'breakfast');
  const lunch = getRecipeById(overrides?.lunch ?? defaults.lunch, 'lunch');
  const dinner = getRecipeById(overrides?.dinner ?? defaults.dinner, 'dinner');
  const lateSnack = getRecipeById(overrides?.lateSnack ?? defaults.lateSnack, 'lateSnack');

  const mainKcal = breakfast.kcal + lunch.kcal + dinner.kcal;
  const mainProtein = breakfast.proteinG + lunch.proteinG + dinner.proteinG;
  const mainCost = breakfast.costVnd + lunch.costVnd + dinner.costVnd;

  const totalKcal = includeLateSnack ? mainKcal + lateSnack.kcal : mainKcal;
  const totalProteinG = includeLateSnack ? mainProtein + lateSnack.proteinG : mainProtein;
  const totalCostVnd = includeLateSnack ? mainCost + lateSnack.costVnd : mainCost;

  const isSaturdayReleaseActive = weekday === 'sat' && !strictWeekendMode;
  const maxAllowedKcal = metrics.targetKcal + 80 + (isSaturdayReleaseActive ? 300 : 0);
  const minRequiredProteinG = Math.max(50, metrics.targetProteinG - 10);
  const maxBudgetVnd = profile.dailyBudgetVnd;

  const alerts: DailyMealAlert[] = [];
  if (totalProteinG < minRequiredProteinG) {
    alerts.push({
      level: 'danger',
      message: `Hụt đạm (${totalProteinG}g / tối thiểu ${minRequiredProteinG}g) — dễ đói và mất cơ. Hãy đổi sang món nhiều ức gà/cá/trứng.`,
    });
  }
  if (totalKcal > maxAllowedKcal) {
    alerts.push({
      level: 'danger',
      message: `Vượt trần calo (${totalKcal} / ${maxAllowedKcal} kcal) — bớt 1/3 chén cơm hoặc đổi sang món hấp/luộc.`,
    });
  }
  if (totalCostVnd > maxBudgetVnd) {
    alerts.push({
      level: 'warn',
      message: `Vượt ngân sách ngày (${formatVnd(totalCostVnd)} / trần ${formatVnd(maxBudgetVnd)}) — chọn món trứng/đậu hũ/cá basa để hạ chi phí.`,
    });
  }

  const portionHints: string[] = [];
  const kcalRatioDiff = (totalKcal - metrics.targetKcal) / Math.max(1, metrics.targetKcal);
  if (kcalRatioDiff > 0.12) {
    portionHints.push(
      `Hồ sơ của bạn có calo mục tiêu ${metrics.targetKcal} kcal: hãy giảm bớt 1/2 chén cơm ở bữa trưa & tối (~-200 kcal) trong khi giữ nguyên lượng thịt/cá.`
    );
  } else if (kcalRatioDiff < -0.12) {
    portionHints.push(
      `Hồ sơ của bạn cần ${metrics.targetKcal} kcal: có thể thêm 1/2 nắm tay cơm hoặc 1 củ khoai lang nhỏ (~+150 kcal) để tránh mệt và đau đầu.`
    );
  }

  const proteinDiff = metrics.targetProteinG - totalProteinG;
  if (proteinDiff > 12) {
    portionHints.push(
      `Cần thêm ~${proteinDiff}g đạm so với mục tiêu ${metrics.targetProteinG}g: bổ sung 2 quả trứng luộc (+12g đạm) hoặc tăng phần ức gà/thăn nạc thêm 50g.`
    );
  }

  return {
    weekday,
    breakfast,
    lunch,
    dinner,
    lateSnack,
    includeLateSnack,
    totalKcal,
    totalProteinG,
    totalCostVnd,
    maxAllowedKcal,
    minRequiredProteinG,
    maxBudgetVnd,
    isSaturdayReleaseActive,
    alerts,
    portionHints,
    isCompliant: alerts.length === 0,
  };
}

export function autoBalanceDayMenu(
  weekday: WeekdayKey,
  metrics: ComputedMetrics,
  profile: UserProfile
): Partial<Record<MealSlotKey, string>> {
  const breakfasts = getRecipesBySlot('breakfast');
  const lunches = getRecipesBySlot('lunch');
  const dinners = getRecipesBySlot('dinner');
  const defaults = DEFAULT_WEEKLY_MENU[weekday];

  let bestScore = Number.POSITIVE_INFINITY;
  let bestPick: Partial<Record<MealSlotKey, string>> = {
    breakfast: defaults.breakfast,
    lunch: defaults.lunch,
    dinner: defaults.dinner,
    lateSnack: defaults.lateSnack,
  };

  for (const b of breakfasts) {
    for (const l of lunches) {
      for (const d of dinners) {
        const kcal = b.kcal + l.kcal + d.kcal;
        const protein = b.proteinG + l.proteinG + d.proteinG;
        const cost = b.costVnd + l.costVnd + d.costVnd;

        let penalty = 0;
        if (cost > profile.dailyBudgetVnd) {
          penalty += (cost - profile.dailyBudgetVnd) / 100 + 500;
        }
        if (protein < metrics.targetProteinG - 10) {
          penalty += (metrics.targetProteinG - 10 - protein) * 30 + 300;
        }
        if (kcal > metrics.targetKcal + 80) {
          penalty += (kcal - (metrics.targetKcal + 80)) * 2 + 300;
        }
        penalty += Math.abs(kcal - metrics.targetKcal) * 0.4;
        penalty += Math.abs(protein - metrics.targetProteinG) * 3;
        penalty += cost / 2000;

        if (penalty < bestScore) {
          bestScore = penalty;
          bestPick = {
            breakfast: b.id,
            lunch: l.id,
            dinner: d.id,
            lateSnack: defaults.lateSnack,
          };
        }
      }
    }
  }

  return bestPick;
}
