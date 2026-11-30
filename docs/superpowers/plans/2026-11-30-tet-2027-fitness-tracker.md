# Tet 2027 Personalized Weight-Loss & Daily Fitness Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 100% client-side, Vietnamese-language, mobile-first weight-loss & daily fitness tracking Web App anchored on the 67-day pre-Tết 2027 campaign (`01/12/2026 → 06/02/2027`) with unlimited daily logging, strict no-fridge meal planning with cooking guides, knee-safe workouts, holistic Auto-Coach, `localStorage` persistence, JSON/CSV backup, and PWA support.

**Architecture:** Pure TypeScript domain modules (`src/domain/*`) isolate all formulas, calendar/phase timeline math, Auto-Coach diagnosis, strict meal macro engine, and versioned `localStorage`/JSON/CSV serialization so they are fully unit-tested with Vitest. State is split across two React Contexts: `AppStateContext` (debounced/synced `localStorage` persistence + cross-tab sync + injectable `todayKey`) and `TimerContext` (timestamp-driven 1s ticks for the persistent 60-min Micro-break bar and guided Calisthenics runner so Recharts/Heatmap never re-render per second).

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Recharts, Lucide React, Vitest, Web Audio API, PWA (`manifest.webmanifest` + lightweight `public/sw.js`).

**Spec:** `docs/superpowers/specs/2026-11-30-tet-2027-fitness-tracker-design.md`

## Global Constraints
- 100% client-side SPA with zero backend/API keys; all user data stored in `localStorage` under `gymday_tet2027_state_v1`.
- 100% natural Vietnamese UI copy (`Be Vietnam Pro` font with `tabular-nums` on all numbers, weights, timers, calories, and VND amounts).
- Default profile: Male, 22yo, 167 cm, 115.0 kg → target 110.0 kg, budget ceiling 90,000 VND/day, `hasFridge: false`, `kneeSensitivity: true`, `mildHeadache: true`.
- Default campaign: `2026-12-01` → `2027-02-05` (67 days, 4 phases), celebration `2027-02-06` (Mùng 1 Tết Đinh Mùi), with unlimited daily check-ins on any date before/during/after.
- Strict safety rules: NEVER recommend running, jump rope, burpees, jumping HIIT, deep squats, or early floor push-ups for 115 kg / knee-sensitive users; NEVER recommend keeping cooked meat/fish overnight without a fridge; NEVER use `Date.toISOString().slice(0, 10)` for local dates.
- Initial launch state MUST be clean (no pre-filled fake logs); Demo Mode (45 days through `2027-01-14`) is opt-in via Settings and reversible via 2-step Reset.
- Palette: Forest/Sage Emerald (`#145C43` light / `#34D399` dark) + Warm Tet Gold (`#C48A24` light / `#F2BE4F` dark), Light & Dark modes, Mobile Bottom Nav (5 tabs) + Header Settings/Theme Modal, Desktop 260px Sidebar.

## Review Focus
1. **UTC+7 late-night date shift (`00:00–06:59`):** `getLocalDateKey` must derive `YYYY-MM-DD` from local calendar fields, never UTC ISO slicing (pinned in Task 1).
2. **Demo Mode outside the 67-day window (e.g. `2026-11-30` or post-Tết):** When `isDemoData === true`, `todayKey` must pin to `'2027-01-14'` across timeline, streak, KPI, Auto-Coach, and Tab 5 round recommendations; resetting returns to real local date (pinned in Task 4).
3. **Corrupted or incompatible Backup JSON import:** `parseBackupJson` must safely reject malformed JSON, wrong types, or invalid numbers with a clear Vietnamese error message without mutating existing state (pinned in Task 4).
4. **Ad-hoc weigh-ins `< 5 days` apart, missed Sundays, safety rule precedence, and single `sharp_pain` incident:** `autoCoach.ts` must ignore `< 5 day` pairs for weekly rate, compare across skipped Sundays, let `loss > 1.5 kg/wk` override low compliance, and trigger a red knee alert on a single `sharp_pain` log (pinned in Task 3).
5. **Past-midnight sleep times (`00:30`, `01:00`) & extreme custom profiles:** `mealSchedule.ts` must wrap past-midnight sleep by `+24h` so dinner times never go negative; `formulas.ts` enforces safe calorie floors (`≥1500` male / `≥1200` female) and `mealEngine.ts` never crashes on low-budget/low-kcal profiles (pinned in Tasks 2 & 3).

---

## File Map

- `package.json`, `vite.config.ts`, `tsconfig.json`, `vitest.config.ts`, `index.html`, `src/index.css` — Build, Tailwind v4 theme tokens, Google Fonts `Be Vietnam Pro`, Vitest setup.
- `public/manifest.webmanifest`, `public/sw.js`, `public/icon.svg`, `public/icon-192.png`, `public/icon-512.png` — PWA manifest, icons, lightweight offline shell Service Worker.
- `src/domain/types.ts` — All TypeScript interfaces (`AppState`, `UserProfile`, `CampaignConfig`, `DailyLog`, `WeighInEntry`, `HealthLogEntry`, `WorkoutLogEntry`, `GroceryState`, `Recipe`, `ActivityItem`, etc.).
- `src/domain/dateUtils.ts` — Timezone-safe local `DateKey` helpers and Vietnamese formatters.
- `src/domain/formulas.ts` — BMI, Mifflin-St Jeor BMR, TDEE, hidden calorie target, protein & water targets.
- `src/domain/timeline.ts` — 67-day 4-phase Tet 2027 schedule, custom-date proportional scaling, 11+ weigh-in milestones, special markers, planned weight curve, streak/phase stats.
- `src/domain/mealSchedule.ts` — Wake/sleep flexible meal timing & 15:00 caffeine cutoff calculator.
- `src/data/recipes.ts` — 28+ no-fridge Vietnamese recipes (exact grams, storage tags, ≤15m steps, YouTube search query), default 7-day plan, Smart Swaps, Pre-Tet guide.
- `src/data/groceryDefaults.ts` — Default 3-group no-fridge grocery list & eating-out config.
- `src/data/activities.ts` — 6 forbidden moves, 5 Calisthenics circuit steps, 14+ multi-discipline knee-safe activities, 4-step sleep & headache tips.
- `src/domain/mealEngine.ts` — 7-day strict macro/budget evaluator, Saturday release valve / strict toggle, late-night toggle, auto-balancer, custom-profile portion hints.
- `src/domain/autoCoach.ts` — Weekly diagnosis with safety-first precedence + ≥5-day pair filter + cross-module knee/headache/BP/adherence/budget alerts.
- `src/domain/storage.ts` — Clean default state factory, `localStorage` load/save, strict JSON import validator, UTF-8 BOM CSV exporters.
- `src/domain/demoData.ts` — Realistic 45-day Week 7 demo state generator (`2026-12-01 → 2027-01-14`).
- `src/utils/sound.ts` — Zero-dependency Web Audio gentle chime + SW/Browser Notification helper.
- `src/state/AppContext.tsx` — Unified `AppState` provider, `todayKey` resolver, cross-tab `storage` listener, smart habit auto-sync actions.
- `src/state/TimerContext.tsx` — Isolated 1s timer provider for persistent 60-min Micro-break countdown.
- `src/components/AppShell.tsx`, `src/components/MicroBreakBar.tsx`, `src/components/SectionCard.tsx` — Responsive Sidebar/BottomNav layout, Demo banner, floating Micro-break bar.
- `src/features/settings/SettingsModal.tsx` — Profile/Campaign editor, Dark Mode, JSON/CSV Backup & Restore, Demo toggle, 2-step Reset.
- `src/features/dashboard/` — `DashboardTab.tsx`, `CheckInCard.tsx`, `MealScheduleCard.tsx`, `HeatmapCard.tsx`.
- `src/features/progress/` — `ProgressTab.tsx`, `ProgressCharts.tsx`, `HealthLogSection.tsx`.
- `src/features/meals/` — `MealsTab.tsx`, `RecipeCard.tsx`, `PreTetGuide.tsx`.
- `src/features/grocery/` — `GroceryTab.tsx`.
- `src/features/workout/` — `WorkoutTab.tsx`, `CalisthenicsRunner.tsx`, `ActivityLibrary.tsx`, `SleepGuide.tsx`.
- `src/App.tsx`, `src/main.tsx` — Root composition, SW registration.

---

### Task 1: Project Scaffolding, PWA Shell, Types & Timezone-Safe Date Utils

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/index.css`, `src/main.tsx`, `src/App.tsx`
- Create: `public/manifest.webmanifest`, `public/sw.js`, `public/icon.svg`, `public/icon-192.png`, `public/icon-512.png`
- Create: `src/domain/types.ts`, `src/domain/dateUtils.ts`
- Test: `src/domain/__tests__/dateUtils.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - All core interfaces in `src/domain/types.ts` (`DateKey`, `WeekdayKey`, `MealSlotKey`, `UserProfile`, `CampaignConfig`, `DailyLog`, `WeighInEntry`, `HealthLogEntry`, `WorkoutLogEntry`, `GroceryItem`, `GroceryState`, `MealDisciplineChecks`, `AppState`, `Recipe`, `ActivityItem`)
  - `src/domain/dateUtils.ts`: `getLocalDateKey(date?: Date): DateKey`, `parseDateKey(key: DateKey): Date`, `addDays(key: DateKey, days: number): DateKey`, `diffDays(from: DateKey, to: DateKey): number`, `getWeekdayKey(key: DateKey): WeekdayKey`, `isWeekend(key: DateKey): boolean`, `formatVnDate(key: DateKey, withYear?: boolean): string`, `formatVnd(amount: number): string`, `getMonthDays(year: number, monthIndex0: number): DateKey[]`

- [ ] **Step 1: Initialize git repo & Vite React TypeScript project dependencies**

Initialize git in `c:\Users\kokes\OneDrive\Desktop\gymday` (if not already initialized), create `package.json` with `react`, `react-dom`, `recharts`, `lucide-react`, and devDependencies `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `typescript`, `@types/react`, `@types/react-dom`, `vitest`, plus `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html` (Vietnamese `lang="vi"`, Google Font `Be Vietnam Pro`, PWA manifest + theme-color meta tags), `src/index.css` (Tailwind v4 `@import "tailwindcss"`, `@custom-variant dark (&:where(.dark, .dark *));`, Forest Emerald / Warm Tet Gold CSS variables, `.tabular-nums`), and minimal placeholder `src/main.tsx` + `src/App.tsx`. Run `npm install`.

- [ ] **Step 2: Create PWA assets (`public/manifest.webmanifest`, `public/sw.js`, `public/icon.svg`, `public/icon-192.png`, `public/icon-512.png`)**

Generate crisp Forest Emerald + Warm Gold SVG icon and rasterize valid `192x192` and `512x512` PNG icons (using a small node script or canvas/PNG generator) so Chrome/iOS PWA install criteria pass cleanly. Write a lightweight cache-first/network-first `public/sw.js` that caches the app shell safely and supports `notificationclick` focusing the app window.

- [ ] **Step 3: Create `src/domain/types.ts`**

Define all interfaces matching Spec Section 3.2–3.3 verbatim, including `WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'`, `MealSlotKey = 'breakfast' | 'lunch' | 'dinner' | 'lateSnack'`, `BodyStatus = 'ok' | 'knee_mild' | 'headache_mild' | 'tired_rest'`, `KneeFeeling = 'ok' | 'mild_fatigue' | 'sharp_pain'`, `GroceryGroup = 'pantry' | 'produce' | 'fresh'`, `ActivityCategory = 'calisthenics' | 'cardio' | 'strength' | 'mobility' | 'neat' | 'custom'`.

- [ ] **Step 4: Write failing test `src/domain/__tests__/dateUtils.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { getLocalDateKey, addDays, diffDays, getWeekdayKey, isWeekend, formatVnDate, formatVnd } from '../dateUtils';

describe('dateUtils', () => {
  it('formats local calendar date without UTC shift at 00:30 local time', () => {
    const earlyMorning = new Date(2026, 11, 1, 0, 30, 0); // Dec 1 2026 00:30 local
    expect(getLocalDateKey(earlyMorning)).toBe('2026-12-01');
  });

  it('computes exact 67-day campaign span 2026-12-01..2027-02-05', () => {
    expect(diffDays('2026-12-01', '2027-02-05') + 1).toBe(67);
    expect(addDays('2026-12-01', 66)).toBe('2027-02-05');
    expect(addDays('2027-02-05', 1)).toBe('2027-02-06');
  });

  it('identifies weekdays and weekends for Tet 2027 dates', () => {
    expect(getWeekdayKey('2026-12-01')).toBe('tue');
    expect(getWeekdayKey('2026-12-06')).toBe('sun');
    expect(isWeekend('2026-12-06')).toBe(true);
    expect(isWeekend('2027-02-06')).toBe(true); // Mùng 1 Tết is Saturday
    expect(isWeekend('2026-12-01')).toBe(false);
  });

  it('formats Vietnamese dates and VND currency', () => {
    expect(formatVnDate('2027-02-06', true)).toBe('06/02/2027');
    expect(formatVnDate('2027-01-30', false)).toBe('30/01');
    expect(formatVnd(90000)).toBe('90.000đ');
  });
});
```

- [ ] **Step 5: Run test to verify it fails**

Run: `npx vitest run src/domain/__tests__/dateUtils.test.ts`
Expected: FAIL (module `../dateUtils` not found).

- [ ] **Step 6: Implement `src/domain/dateUtils.ts` and verify tests pass**

Implement all exported functions using local `new Date(y, m - 1, d, 12, 0, 0)` arithmetic.
Run: `npx vitest run src/domain/__tests__/dateUtils.test.ts`
Expected: PASS (4/4 tests).

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold React+Vite+Tailwind+PWA project and dateUtils"
```

---

### Task 2: Health Formulas, Timeline Engine & Flexible Meal Schedule

**Files:**
- Create: `src/domain/formulas.ts`, `src/domain/timeline.ts`, `src/domain/mealSchedule.ts`
- Test: `src/domain/__tests__/formulas.test.ts`, `src/domain/__tests__/timeline.test.ts`, `src/domain/__tests__/mealSchedule.test.ts`

**Interfaces:**
- Consumes: `src/domain/types.ts`, `src/domain/dateUtils.ts`
- Produces:
  - `src/domain/formulas.ts`:
    - `export interface ComputedMetrics { startBmi: number; currentBmi: number; bmrKcal: number; tdeeKcal: number; targetKcal: number; calorieFloorApplied: boolean; targetProteinG: number; targetWaterL: number; targetWaterMl: number; }`
    - `computeMetrics(profile: UserProfile, currentWeightKg?: number): ComputedMetrics`
  - `src/domain/timeline.ts`:
    - `export interface PhaseInfo { id: 1 | 2 | 3 | 4; name: string; shortName: string; startDate: DateKey; endDate: DateKey; days: number; walkTargetMin: number; defaultRounds: 2 | 3; sleepTarget: string; focus: string; }`
    - `export interface SpecialMarker { date: DateKey; label: string; shortLabel: string; kind: 'holiday' | 'checkpoint' | 'tet'; }`
    - `export interface WeighInMilestone { weekIndex: number; label: string; date: DateKey; plannedWeightKg: number; isMaintenance: boolean; recommendWaist: boolean; }`
    - `export interface DayContext { date: DateKey; status: 'before' | 'active' | 'celebration' | 'after'; dayNumber: number | null; totalCampaignDays: number; daysUntilStart: number; daysUntilCelebration: number; phase: PhaseInfo; sleepTarget: string; recommendedRounds: 2 | 3; walkTargetMin: number; specialMarker?: SpecialMarker; }`
    - `buildPhases(campaign: CampaignConfig): PhaseInfo[]`
    - `getSpecialMarkers(campaign: CampaignConfig): SpecialMarker[]`
    - `getCampaignDays(campaign: CampaignConfig): DateKey[]`
    - `getPlannedWeightOnDate(date: DateKey, profile: UserProfile, campaign: CampaignConfig): number`
    - `buildWeighInMilestones(profile: UserProfile, campaign: CampaignConfig): WeighInMilestone[]`
    - `getDayContext(date: DateKey, campaign: CampaignConfig): DayContext`
    - `scoreDailyLog(log?: DailyLog): { score: number; status: 'pass' | 'near' | 'fail' | 'empty'; label: string }`
    - `computeStreakAndTotals(dailyLogs: Record<DateKey, DailyLog>, todayKey: DateKey): { currentStreak: number; bestStreak: number; totalPassDays: number; avgFoodSpendVnd: number | null }`
  - `src/domain/mealSchedule.ts`:
    - `export interface MealSlotTiming { title: string; timeRange: string; focus: string; isOptional?: boolean; }`
    - `export interface MealSchedulePlan { mode: 'three_meals' | 'late_wake_bridge'; caffeineCutoff: string; caffeineNote: string; lastMealCutoff: string; meals: MealSlotTiming[]; }`
    - `buildFlexibleMealSchedule(wakeTime: string, sleepTime: string): MealSchedulePlan`

- [ ] **Step 1: Write failing tests for `formulas.ts`, `timeline.ts`, and `mealSchedule.ts`**

Write tests asserting:
- Default male (22yo, 167cm, 115kg): `startBmi === 41.2`, `bmrKcal === 2089`, `tdeeKcal === 2611`, `targetKcal === 2061`, `targetProteinG === 121`, `targetWaterL === 3.2`, `targetWaterMl === 3200`.
- Extreme low weight female (45kg, 150cm, 30yo): applies `1200` kcal floor (`calorieFloorApplied === true`) and male safe floor `1500`.
- Default campaign (`2026-12-01` → `2027-02-06`): 4 phases sum to 67 days (`14, 28, 14, 11`), exact 11 weigh-in milestones (`01/12`, 9 Sundays `06/12`..`31/01`, `06/02`), planned weight hits `110.0` at `2027-01-24` and stays flat `110.0` at `2027-01-31` & `2027-02-06`.
- `getDayContext('2026-11-30', defaultCampaign)` returns `status: 'before'`, `daysUntilStart: 1`, `daysUntilCelebration: 68`; `getDayContext('2026-12-29', defaultCampaign)` returns Phase 2 with sleep target `'00:00'` and `recommendedRounds: 3`; `getDayContext('2027-02-15', defaultCampaign)` returns `status: 'after'`.
- Custom campaign (`2026-12-15` → `2027-02-06`): 4 contiguous phases covering all days with zero gaps and dynamic Sunday milestones.
- `buildFlexibleMealSchedule('06:30', '01:00')` produces `'three_meals'`, handles `+24h` wraparound so dinner is valid evening time (never negative), and `caffeineCutoff === '15:00'`.
- `buildFlexibleMealSchedule('10:30', '00:30')` produces `'late_wake_bridge'` with Meal 1 around `11:15`, bridge around `15:30`, dinner `>= 2.5h` before `00:30`.

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run src/domain/__tests__/formulas.test.ts src/domain/__tests__/timeline.test.ts src/domain/__tests__/mealSchedule.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `formulas.ts`, `timeline.ts`, and `mealSchedule.ts`**

Implement exact Spec Sections 4.1, 4.2, 4.3 (scoring + streak), and 4.4. Ensure Phase 2 automatically shifts sleep target from `'00:30'` (first half, W3–4) to `'00:00'` (second half, W5–6) and rounds from `2` to `3` in the second half.

- [ ] **Step 4: Run tests to verify pass**

Run: `npx vitest run src/domain/__tests__/formulas.test.ts src/domain/__tests__/timeline.test.ts src/domain/__tests__/mealSchedule.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/formulas.ts src/domain/timeline.ts src/domain/mealSchedule.ts src/domain/__tests__/*.test.ts
git commit -m "feat: add health formulas, dynamic timeline engine, and flexible meal schedule"
```

---

### Task 3: Curated Vietnamese Data Banks, Strict Meal Engine & Holistic Auto-Coach

**Files:**
- Create: `src/data/recipes.ts`, `src/data/groceryDefaults.ts`, `src/data/activities.ts`
- Create: `src/domain/mealEngine.ts`, `src/domain/autoCoach.ts`
- Test: `src/domain/__tests__/mealEngine.test.ts`, `src/domain/__tests__/autoCoach.test.ts`

**Interfaces:**
- Consumes: `src/domain/types.ts`, `src/domain/dateUtils.ts`, `src/domain/formulas.ts`, `src/domain/timeline.ts`
- Produces:
  - `src/data/recipes.ts`: `RECIPE_BANK: Recipe[]` (≥ 28 no-fridge Vietnamese recipes across `breakfast`, `lunch`, `dinner`, `lateSnack`), `DEFAULT_WEEKLY_MENU: Record<WeekdayKey, Record<MealSlotKey, string>>`, `SMART_SWAPS`, `PRE_TET_CHECKLIST`, `FAMILY_MEAL_TIPS`, `getYoutubeRecipeUrl(query: string): string`
  - `src/data/groceryDefaults.ts`: `DEFAULT_GROCERY_STATE: GroceryState`, `computeGrocerySummary(grocery: GroceryState, dailyBudgetVnd: number)`
  - `src/data/activities.ts`: `FORBIDDEN_EXERCISES`, `CALISTHENICS_CIRCUIT`, `ACTIVITY_LIBRARY: ActivityItem[]` (≥ 14 knee-safe activities across 4 groups), `SLEEP_STEPS`, `HEADACHE_TIPS`
  - `src/domain/mealEngine.ts`:
    - `export interface DailyMealEvaluation { weekday: WeekdayKey; breakfast: Recipe; lunch: Recipe; dinner: Recipe; lateSnack: Recipe; includeLateSnack: boolean; totalKcal: number; totalProteinG: number; totalCostVnd: number; maxAllowedKcal: number; minRequiredProteinG: number; maxBudgetVnd: number; isSaturdayReleaseActive: boolean; alerts: Array<{ level: 'warn' | 'danger'; message: string }>; portionHints: string[]; isCompliant: boolean; }`
    - `evaluateDayMenu(weekday: WeekdayKey, overrides: Partial<Record<MealSlotKey, string>> | undefined, metrics: ComputedMetrics, profile: UserProfile, strictWeekendMode: boolean, includeLateSnack?: boolean): DailyMealEvaluation`
    - `getNextRecipeSuggestion(slot: MealSlotKey, currentId: string, maxBudgetVnd?: number): Recipe`
    - `autoBalanceDayMenu(weekday: WeekdayKey, metrics: ComputedMetrics, profile: UserProfile): Partial<Record<MealSlotKey, string>>`
  - `src/domain/autoCoach.ts`:
    - `export interface WeeklyDiagnosis { date: DateKey; deltaKg: number | null; weeklyRateKg: number | null; passDays: number; windowDays: number; severity: 'good' | 'info' | 'warn' | 'danger'; title: string; advice: string; skippedEvaluation?: boolean; }`
    - `export interface HealthAlert { id: string; severity: 'info' | 'warn' | 'danger'; category: 'knee' | 'headache' | 'bp' | 'discipline' | 'budget'; title: string; detail: string; actionTab?: 'dashboard' | 'progress' | 'meals' | 'grocery' | 'workout'; }`
    - `diagnoseWeeklyWeighIns(state: AppState, metrics: ComputedMetrics): WeeklyDiagnosis[]`
    - `diagnoseCrossModuleHealth(state: AppState, metrics: ComputedMetrics, todayKey: DateKey): HealthAlert[]`

- [ ] **Step 1: Create curated Vietnamese data banks (`src/data/recipes.ts`, `src/data/groceryDefaults.ts`, `src/data/activities.ts`)**

Carefully tune the 28+ no-fridge recipes so EVERY single weekday in `DEFAULT_WEEKLY_MENU` (Mon–Sun, 3 main meals: breakfast + lunch + dinner) naturally totals **115–130g protein**, **1,940–2,080 kcal**, and **75,000–88,000 VND/day** (strictly within the default `121g ±10g`, `2,061 + 80 kcal`, `≤90,000đ` envelope!). Every late-night snack MUST be `< 150 kcal` and no-fridge. Every recipe includes gram ingredients with storage tags (`pantry`/`produce`/`fresh`), 3–5 concise cooking steps (≤15m), discipline tip, and YouTube search query.
Create default grocery items in 3 storage groups (`pantry`, `produce`, `fresh`) so the default weekly basket + 4 eating-out lunches (120k) lands cleanly inside `≤ 90,000đ/ngày` (~78–86k/day) with ~115–125g protein/day!
Create `activities.ts` with the 6 forbidden exercises, 5 Calisthenics low-impact exercises (with Week 5+ desk push-up progression & plank breathing cue), 14+ safe activities across 4 categories (each with knee load tag & YouTube search query), 4 sleep steps, and 3 headache relief tips.

- [ ] **Step 2: Write failing tests `src/domain/__tests__/mealEngine.test.ts` and `src/domain/__tests__/autoCoach.test.ts`**

Assert:
- Every weekday `mon..sun` in `DEFAULT_WEEKLY_MENU` evaluates with `isCompliant === true`, `totalProteinG >= 111`, `totalKcal <= 2141`, `totalCostVnd <= 90000`, and every `lateSnack.kcal < 150`.
- Toggling `includeLateSnack = true` adds the snack's kcal/protein/cost into totals.
- Saturday with `strictWeekendMode = false` raises `maxAllowedKcal` by `+300`; with `strictWeekendMode = true` keeps exact cap.
- `autoBalanceDayMenu` on a tighter custom profile (`1,500 kcal`, `70,000đ`) never crashes and produces portion hints when target differs `>12%`.
- `autoCoach.ts` tests:
  - Safe loss `0.6 kg/wk` with `5/7` PASS → `'good'` (*"Đúng nhịp an toàn"*).
  - Safety override: `1.8 kg/wk` loss in Week 2 with only `2/7` PASS → STILL warns *"Giảm hơi nhanh"* (Rule 2 overrides Rule 3!).
  - Low compliance: `0.6 kg/wk` loss with `3/7` PASS → warns *"Kéo tỷ lệ tuân thủ lên ≥ 4–5 ngày/tuần"*.
  - 2-week plateau: 2 consecutive weeks with `delta >= -0.1` and `≥ 5` PASS days → advises *"Chững 2 tuần: Giảm 1/3 chén cơm tối hoặc tăng đi bộ thêm 5 phút/ngày"*.
  - Maintenance phase (Tuần 9 → Mùng 1) with `+0.3 kg` → `'good'` (*"Giữ cân xuất sắc qua mùa tiệc!"*).
  - Ad-hoc weigh-in 2 days after previous weigh-in → marked `skippedEvaluation: true` (no noisy 7× rate spike), while a skipped Sunday (14 days gap) normalizes accurately to `delta / 2` per week!
  - Single `sharp_pain` workout log within 7 days immediately emits a `'danger'` knee alert; `systolic: 145, diastolic: 92` immediately emits a `'danger'` BP alert.

- [ ] **Step 3: Run tests to verify failure**

Run: `npx vitest run src/domain/__tests__/mealEngine.test.ts src/domain/__tests__/autoCoach.test.ts`
Expected: FAIL.

- [ ] **Step 4: Implement `src/domain/mealEngine.ts` and `src/domain/autoCoach.ts`**

Implement exact evaluation, auto-balancing, and Auto-Coach rule hierarchy from Spec Sections 4.5, 4.6, and 5.4.

- [ ] **Step 5: Run tests to verify pass**

Run: `npx vitest run src/domain/__tests__/mealEngine.test.ts src/domain/__tests__/autoCoach.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/data/*.ts src/domain/mealEngine.ts src/domain/autoCoach.ts src/domain/__tests__/mealEngine.test.ts src/domain/__tests__/autoCoach.test.ts
git commit -m "feat: add curated no-fridge recipes, safe activities, meal engine, and holistic Auto-Coach"
```

---

### Task 4: Storage Persistence, Backup JSON/CSV, Demo Data & Context Providers

**Files:**
- Create: `src/domain/storage.ts`, `src/domain/demoData.ts`, `src/utils/sound.ts`
- Create: `src/state/AppContext.tsx`, `src/state/TimerContext.tsx`
- Test: `src/domain/__tests__/storage.test.ts`

**Interfaces:**
- Consumes: `src/domain/types.ts`, `src/domain/dateUtils.ts`, `src/domain/timeline.ts`, `src/data/groceryDefaults.ts`
- Produces:
  - `src/domain/storage.ts`: `STORAGE_KEY = 'gymday_tet2027_state_v1'`, `DEMO_REFERENCE_DATE = '2027-01-14'`, `createCleanInitialState(): AppState`, `loadStateFromStorage(): AppState`, `saveStateToStorage(state: AppState): void`, `exportStateJson(state: AppState): string`, `parseBackupJson(raw: string): { ok: true; state: AppState; summary: { dailyCount: number; weighInCount: number; workoutCount: number; healthCount: number } } | { ok: false; error: string }`, `exportDailyLogsCsv(state: AppState): string`, `exportWeighInsCsv(state: AppState): string`
  - `src/domain/demoData.ts`: `createDemoState(theme?: 'light' | 'dark'): AppState`
  - `src/utils/sound.ts`: `playGentleChime(): void`, `sendMicroBreakNotification(title: string, body: string): Promise<void>`
  - `src/state/AppContext.tsx`: `AppProvider`, `useApp()` (exposes `state`, `todayKey`, `metrics`, `selectedDate`, `setSelectedDate`, `activeTab`, `setActiveTab`, `isSettingsOpen`, `setSettingsOpen`, and typed action dispatchers for habits, water, spend, weigh-ins, health logs, workouts, meals, grocery, profile, campaign, theme, demo/reset, import)
  - `src/state/TimerContext.tsx`: `TimerProvider`, `useMicroBreakTimer()` (exposes `status: 'idle' | 'running' | 'paused' | 'done'`, `remainingSec`, `durationMin`, `start()`, `pause()`, `reset()`, `acknowledgeBreakAndRestart()`, `notificationsEnabled`, `requestNotificationPermission()`)

- [ ] **Step 1: Write failing test `src/domain/__tests__/storage.test.ts`**

Assert:
- `createCleanInitialState()` has empty `dailyLogs`, `weighIns`, `workoutLogs`, `healthLogs`, `isDemoData: false`, exact spec default profile (`115.0`, `167`, `22`, `male`, `110.0`, `90000`, `hasFridge: false`).
- `createDemoState()` has `isDemoData: true`, 45 daily logs (`2026-12-01..2027-01-14`), at least 7 weigh-ins including a 2-week plateau triggering Auto-Coach plateau advice, Round 1 health log, and multiple workout logs.
- `exportStateJson` → `parseBackupJson` round-trip preserves all fields cleanly.
- `parseBackupJson` rejects corrupted JSON (`"{bad"`), wrong schema (`"{}"`), or invalid numeric profile values with `ok: false` and a non-empty Vietnamese error message.
- `exportDailyLogsCsv` and `exportWeighInsCsv` begin with UTF-8 BOM `\uFEFF`, properly quote fields containing commas/quotes, and include Vietnamese headers.

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run src/domain/__tests__/storage.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `storage.ts`, `demoData.ts`, `sound.ts`, `AppContext.tsx`, and `TimerContext.tsx`**

Ensure:
- `AppContext` sets `todayKey = state.isDemoData ? DEMO_REFERENCE_DATE : getLocalDateKey()`.
- Switching into Demo Mode automatically sets `selectedDate` to `'2027-01-14'`; resetting to clean state resets `selectedDate` to real `getLocalDateKey()`.
- Smart habit auto-sync rules: `+250ml/+500ml` updates `waterMl` and auto-enables `habits.noLiquidAndWater` once `waterMl >= metrics.targetWaterMl && !hadLiquidCalories && !habitOverrides?.noLiquidAndWater`; toggling `hadLiquidCalories = true` turns off `habits.noLiquidAndWater`; logging any workout in Tab 5 adds `durationMin` to `dailyLogs[date].exerciseMinutes` and auto-enables `habits.walkOrWorkout` once `>= 15 && !habitOverrides?.walkOrWorkout`; manually toggling a habit records/clears `habitOverrides` so user intent always wins.
- `TimerContext` persists `{ status, endTimeMs, remainingSec }` in `localStorage` (`gymday_microbreak_v1`) so browser refreshes or tab switches never lose or drift the 60-minute countdown.

- [ ] **Step 4: Run all domain tests**

Run: `npx vitest run`
Expected: ALL domain tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/storage.ts src/domain/demoData.ts src/domain/__tests__/storage.test.ts src/utils/sound.ts src/state/*.tsx
git commit -m "feat: add storage persistence, JSON/CSV backup, Week 7 demo data, and App/Timer contexts"
```

---

### Task 5: App Shell, Responsive Navigation, Persistent Micro-break Bar & Settings Modal

**Files:**
- Create: `src/components/SectionCard.tsx`, `src/components/AppShell.tsx`, `src/components/MicroBreakBar.tsx`, `src/features/settings/SettingsModal.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`

**Interfaces:**
- Consumes: `useApp()`, `useMicroBreakTimer()`, `src/domain/timeline.ts`, `src/domain/storage.ts`
- Produces: Complete layout shell with Desktop Sidebar (`260px`), Mobile Header + 5-tab Bottom Nav (`Hôm nay`, `Tiến độ`, `Thực đơn`, `Đi chợ`, `Tập & Ngủ`), Demo Mode banner, floating Micro-break bar across all tabs, and full Settings/Backup Modal.

- [ ] **Step 1: Create `SectionCard.tsx`, `MicroBreakBar.tsx`, and `AppShell.tsx`**

Implement Forest/Sage Emerald + Warm Gold *Health Journal* styling with crisp Light & Dark mode contrast (`#F5F7F5` / `#FFFFFF` / `#145C43` light; `#0C1411` / `#13201B` / `#34D399` dark).
- `MicroBreakBar` floats cleanly above Bottom Nav on mobile (`bottom-[76px]`) and bottom-right on desktop (`lg:bottom-6 lg:right-6`) whenever running/paused/done; when `status === 'done'`, expands into a calm 2-minute stretch card (*Đứng dậy lấy nước · Duỗi thẳng chân · Xoay cổ chân 10 vòng · Nhìn xa 20 giây*) with button *"Đã đứng dậy 2p → Bắt đầu 60p mới"*.
- When `state.isDemoData` is true, render a sleek Warm Gold banner at top: *"Đang xem Dữ liệu mẫu (giả lập 14/01/2027 — Tuần 7)"* with 1-click *"Xóa về dữ liệu sạch"* button.

- [ ] **Step 2: Create `src/features/settings/SettingsModal.tsx`**

Include:
1. Hồ sơ cá nhân (Giới tính, Tuổi, Cao, Cân bắt đầu, Mục tiêu cân, Ngân sách/ngày, 3 công tắc Không tủ lạnh / Gối nhạy cảm / Đau đầu nhẹ) + live preview card showing recalculated `BMI · BMR · TDEE · Calo ngầm · Đạm · Nước`.
2. Chặng mục tiêu đang chạy (Tên chặng, Ngày bắt đầu, Ngày đích, nút *"Khôi phục lịch Tết 2027"*).
3. Giao diện Sáng / Tối toggle.
4. Sao lưu & Khôi phục: Xuất JSON, Xuất CSV Nhật ký ngày, Xuất CSV Cân nặng, Nhập JSON (with validation preview summary + confirm button before overwriting).
5. Dữ liệu mẫu & Đặt lại: *"Nạp dữ liệu mẫu để xem thử (Tuần 7)"* + *"Xóa về ban đầu"* (2-step inline confirmation).

- [ ] **Step 3: Wire `src/App.tsx` and `src/main.tsx` (with SW registration) and verify TypeScript & build**

Register `/sw.js` safely on production load in `main.tsx`, wrap `<App />` in `<AppProvider><TimerProvider>`, render tab placeholders for Tabs 1–5 until Tasks 6–10 fill them in.
Run: `npx tsc --noEmit && npm run build`
Expected: PASS (0 errors).

- [ ] **Step 4: Commit**

```bash
git add src/components/*.tsx src/features/settings/SettingsModal.tsx src/App.tsx src/main.tsx
git commit -m "feat: add responsive AppShell, persistent Micro-break bar, and Settings/Backup modal"
```

---

### Task 6: Tab 1 — Hôm Nay & Tổng Quan (Dashboard)

**Files:**
- Create: `src/features/dashboard/CheckInCard.tsx`, `src/features/dashboard/MealScheduleCard.tsx`, `src/features/dashboard/HeatmapCard.tsx`, `src/features/dashboard/DashboardTab.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useApp()`, `useMicroBreakTimer()`, `src/domain/timeline.ts`, `src/domain/mealSchedule.ts`, `src/data/groceryDefaults.ts`
- Produces: `DashboardTab`

- [ ] **Step 1: Implement `CheckInCard.tsx`**

Build the 10-second mobile-friendly daily check-in card for `selectedDate`:
- 5 large touch-friendly habit toggles with live `/5` score pill (**ĐẠT** Emerald / **GẦN ĐẠT** Amber / **CẦN CHỈNH** Rose).
- Habit 1 embeds water progress bar (`waterMl / targetWaterMl`), `+250ml`, `+500ml`, `-250ml` buttons, and a small `"Lỡ uống đồ ngọt / calo lỏng"` toggle.
- Habit 4 shows weekend badge `"+ 15p Calisthenics"` on Sat/Sun and synced minutes badge from Tab 5.
- Habit 5 shows today's dynamic phase sleep target (`Trước 01:00` / `00:30` / `00:00` / `23:30`).
- Quick inputs: Exercise minutes (+ chips `15p / 20p / 35p`), Food spend VNĐ (+ chips `60k / 75k / 90k / TB giỏ chợ` computed live from `state.grocery`, turning red alert badge when `> profile.dailyBudgetVnd`), 4 Body status pills (`Ổn`, `Hơi mỏi gối`, `Hơi đau đầu`, `Mệt / Cần nghỉ`), and short note.

- [ ] **Step 2: Implement `MealScheduleCard.tsx` and `HeatmapCard.tsx`**

- `MealScheduleCard`: Quick wake-up presets (`06:30`, `08:00`, `10:30`) + custom time inputs for wake & sleep, displays generated 3-meal or late-wake bridge timeline + prominent `15:00 — Cắt caffeine` badge.
- `HeatmapCard`: Mode toggle **`Chặng mục tiêu (67 ngày)`** | **`Lịch theo tháng`** (with `< Tháng trước / Tháng sau >`). Color-coded cells (Đạt / Gần đạt / Cần chỉnh / Chưa ghi / Chưa tới), Warm Gold star badges + legend for the 5 special milestones (`01/01`, `24–25/01`, `30/01`, `05/02`, `06/02`). Clicking any cell selects that date in the Check-in card and scrolls smoothly to Check-in if desired.

- [ ] **Step 3: Implement `DashboardTab.tsx` and connect in `src/App.tsx`**

Assemble Hero Countdown Banner (live countdown to Mùng 1 Tết + Day X/67 + Phase + Sleep target + `< Hôm qua | Hôm nay | Chọn ngày >` switcher), Week 1 Blood Pressure reminder banner (hidden once Round 1 BP is logged, with button jumping straight to Tab 2 Health Log), `CheckInCard`, 5 KPI cards (Current weight + BMI, Total lost, `% progress` bar, Streak & Total PASS days, Avg daily food spend), Micro-break 60m control card (Start/Pause/Reset + Enable browser notification toggle), `MealScheduleCard`, and `HeatmapCard`.

- [ ] **Step 4: Verify TypeScript & production build**

Run: `npx tsc --noEmit && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/dashboard/*.tsx src/App.tsx
git commit -m "feat: implement Tab 1 Dashboard with 10s check-in, meal schedule, KPIs, and dual-mode heatmap"
```

---

### Task 7: Tab 2 — Tiến Độ Tuần & Auto-Coach

**Files:**
- Create: `src/features/progress/ProgressCharts.tsx`, `src/features/progress/HealthLogSection.tsx`, `src/features/progress/ProgressTab.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useApp()`, `src/domain/timeline.ts`, `src/domain/autoCoach.ts`
- Produces: `ProgressTab`

- [ ] **Step 1: Implement `ProgressCharts.tsx`**

Build 2 responsive Recharts visualizations with crisp Light & Dark mode axis/grid/tooltip colors:
1. `LineChart`: Planned target weight line (dashed Warm Gold/Slate, declining linearly to `targetWeightKg` at Week 8 then horizontal through Tết) vs Actual weight line (solid Forest Emerald with dots & `connectNulls`), plotting all milestones + any ad-hoc weigh-ins chronologically.
2. `BarChart`: PASS day rate (%) across Phases 1–4 with exact `X/Y ngày` tooltip & label.

- [ ] **Step 2: Implement `HealthLogSection.tsx`**

Pre-structured cards for **Lần 1 (Tuần 1)** & **Lần 2 (Trước Tết)** plus `"+ Thêm lần đo mới"` form: date, systolic/diastolic BP (`mmHg` with automatic reference badge: Bình thường / Hơi cao / Cao ≥140/90), knee fatigue `1–10` selector, headache frequency (`lần/tuần`), notes, delete custom entry, and clear medical safety disclaimer.

- [ ] **Step 3: Implement `ProgressTab.tsx` and connect in `src/App.tsx`**

Assemble:
- Holistic Auto-Coach Hero card showing latest weekly diagnosis + cross-module early safety alerts (with 1-click navigation pills to relevant tabs).
- `ProgressCharts`.
- Unified Weigh-in Table merging the 11 suggested campaign milestones + any custom ad-hoc weigh-in entries, with inline `Cân nặng (kg)` & `Vòng bụng (cm)` inputs (2-week waist measurement hint), delta vs prior weigh-in, weekly PASS count, mini Auto-Coach status badge, and `"+ Ghi cân ngày bất kỳ"` modal/inline form.
- `HealthLogSection`.

- [ ] **Step 4: Verify TypeScript & production build**

Run: `npx tsc --noEmit && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/progress/*.tsx src/App.tsx
git commit -m "feat: implement Tab 2 Progress, Recharts charts, holistic Auto-Coach, and Health Log"
```

---

### Task 8: Tab 3 — Thực Đơn Kỷ Luật Cao (0 Tủ Lạnh) & Tiệc Cận Tết

**Files:**
- Create: `src/features/meals/RecipeCard.tsx`, `src/features/meals/PreTetGuide.tsx`, `src/features/meals/MealsTab.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useApp()`, `src/data/recipes.ts`, `src/domain/mealEngine.ts`
- Produces: `MealsTab`

- [ ] **Step 1: Implement `RecipeCard.tsx`**

Render each meal slot card (Breakfast pantry / Lunch selective / Dinner same-day fresh with food-safety badge / Optional Late-Night `<150 kcal` snack):
- Macro & cost pills (`Đạm g · Calo · VNĐ · ≤Xp · Dụng cụ`).
- Expandable **Cách chế biến chi tiết** drawer: exact gram ingredients with color-coded storage tags (`Trữ phòng` / `Rau bền` / `Mua nấu ngay`), 3–5 numbered cooking steps, and strict discipline tip.
- Action bar: **"Đề xuất món khác"** (rotates through macro/budget-matched alternatives from `RECIPE_BANK`), and **"Video hướng dẫn (YouTube)"** external link (`target="_blank" rel="noopener noreferrer"`).

- [ ] **Step 2: Implement `PreTetGuide.tsx`**

Build:
- Visual **Bảng Đổi Món Thông Minh (Smart Swaps)** comparing old high-calorie habits vs smart swaps with exact kcal saved per serving & monthly fat-equivalent saved.
- Interactive **Cẩm nang 1,5 tuần Cận Tết**: 3-step Pre-Tet party checklist (with interactive check state) + 5 practical family-meal refusal/portion tactics.

- [ ] **Step 3: Implement `MealsTab.tsx` and connect in `src/App.tsx`**

Assemble:
- Sticky/top **Strict Nutrition Discipline Bar** showing selected weekday totals (`Đạm`, `Calo`, `Chi phí`) vs live profile targets, red/amber discipline alerts, 1-click **"Tự động cân bằng lại chuẩn macro"** & **"Khôi phục thực đơn gốc"** buttons, custom-profile portion adjustment hints, toggle `"Hôm nay có dùng món cứu đói"`, and Saturday toggle between *Siết chặt 100%* and *Van xả có kiểm soát (≤300 kcal)*.
- Visual **Quy tắc Đĩa Ăn & Bàn Tay** graphic + eating order flow (`Nước → Rau → Đạm → Cơm`) + 5 daily strictness checklist toggles persisted by `selectedDate`.
- 7-day selector (`T2..CN`, auto-highlighting today's weekday, plus *"Xem tóm tắt cả 7 ngày"* toggle) rendering 4 `RecipeCard`s.
- `PreTetGuide`.

- [ ] **Step 4: Verify TypeScript & production build**

Run: `npx tsc --noEmit && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/meals/*.tsx src/App.tsx
git commit -m "feat: implement Tab 3 Strict No-Fridge Meal Plan, recipe guides, Smart Swaps, and Pre-Tet guide"
```

---

### Task 9: Tab 4 — Đi Chợ Không Tủ Lạnh (Máy Tính Ngân Sách)

**Files:**
- Create: `src/features/grocery/GroceryTab.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useApp()`, `src/data/groceryDefaults.ts`
- Produces: `GroceryTab`

- [ ] **Step 1: Implement `GroceryTab.tsx` and connect in `src/App.tsx`**

Build:
- Prominent **Weekly Budget & Protein Summary Header**: `Tổng giỏ tuần (VNĐ)`, `Chi phí TB/ngày (VNĐ)`, `Tổng đạm/tuần (TB g/ngày)`, bought progress (`X/Y món`), and high-contrast green **`TRONG NGÂN SÁCH`** / red **`VƯỢT NGÂN SÁCH`** badge vs `profile.dailyBudgetVnd`.
- Quick toolbar: **"Reset dấu tick cho tuần mới"**, **"+ Thêm món mới"** expandable form, and **"Khôi phục giỏ mặc định"**.
- **Eating-out Lunch Estimator card** (adjustable meals/week default `4`, avg price default `30.000đ` = `120.000đ`, est protein `25g/bữa`).
- 3 color-tagged storage groups (`Trữ phòng 7–14 ngày`, `Rau củ quả bền 2–5 ngày`, `Đồ tươi mua lẻ nấu ngay trong buổi` with prominent red/amber food-safety alert box when `!profile.hasFridge`): each row has Bought checkbox, `−/+` quantity stepper, inline editable unit price (VNĐ), computed subtotal & protein, and delete button.

- [ ] **Step 2: Verify TypeScript & production build**

Run: `npx tsc --noEmit && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/features/grocery/GroceryTab.tsx src/App.tsx
git commit -m "feat: implement Tab 4 No-Fridge Grocery Budget Calculator"
```

---

### Task 10: Tab 5 — Tập Luyện 0 Đồng Đa Dạng & Giấc Ngủ + End-to-End Verification

**Files:**
- Create: `src/features/workout/CalisthenicsRunner.tsx`, `src/features/workout/ActivityLibrary.tsx`, `src/features/workout/SleepGuide.tsx`, `src/features/workout/WorkoutTab.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useApp()`, `src/data/activities.ts`, `src/utils/sound.ts`, `src/domain/timeline.ts`
- Produces: `WorkoutTab`

- [ ] **Step 1: Implement `CalisthenicsRunner.tsx`**

Build the 15-min Low-Impact Calisthenics Guided Hybrid Timer:
- Pre-start selector: Rounds (`2 vòng` / `3 vòng`, auto-defaulted from current phase `recommendedRounds`), Rest (`45s` / `50s` / `60s`), Plank duration (`20s` / `25s` / `30s`).
- Active session state machine (timestamp-driven so tab switches never drift):
  - `warmup` (3:00 countdown + mobility checklist + Skip/Pause)
  - `exercise` (Wall Push-up / Week 5+ Desk Push-up, Chair Sit-to-Stand, Doorway Row, Glute Bridge with rep counter + `"Xong hiệp → Nghỉ"` button; Incline Plank with live countdown + bold `"Thở đều, TUYỆT ĐỐI không nín thở!"` cue)
  - `rest` (45–60s countdown + `+15s` / `"Bỏ qua nghỉ"` + gentle Web Audio chime on completion)
  - `cooldown` (2:00 countdown + stretches)
  - `complete`: Quick summary form (rounds, total pushup reps, total sit-to-stand reps, plank seconds, knee feeling `Ổn / Hơi mỏi / Nhói nhẹ`) → saves to `workoutLogs` AND auto-syncs workout minutes + Habit 4 to `selectedDate`!

- [ ] **Step 2: Implement `ActivityLibrary.tsx` and `SleepGuide.tsx`**

- `ActivityLibrary`: Category filter pills (`Tất cả`, `Đi bộ & Cardio êm khớp`, `Kháng lực tại nhà`, `Giãn cơ văn phòng & Đau đầu`, `Vận động đời thường NEAT`), knee-load badges, technique bullets, YouTube guide link, 1-click **"Ghi nhanh đã tập"** (prompts optional duration/knee feeling or logs immediately & syncs to Tab 1), PLUS **"+ Tự ghi hoạt động / bài tập tùy ý"** custom form & scrollable Workout Log history with weekly minutes summary and delete action.
- `SleepGuide`: 4-step Sleep Progression (`Trước 01:00 → Trước 00:30 → Trước 00:00 → Quanh 23:30`) highlighting the active phase step, prominent `15:00 — Cắt caffeine` card, and 3 computer-headache prevention tips.

- [ ] **Step 3: Implement `WorkoutTab.tsx` and connect in `src/App.tsx`**

Assemble Red Knee-Safety Warning Box (listing the 6 forbidden moves + golden stop rule; pinned open whenever `profile.kneeSensitivity || metrics.currentBmi >= 30`), `CalisthenicsRunner`, `ActivityLibrary`, and `SleepGuide`.

- [ ] **Step 4: Run full automated test suite, TypeScript check & production build**

Run: `npx vitest run && npx tsc --noEmit && npm run build`
Expected: ALL unit tests PASS, 0 TypeScript errors, clean Vite production build.

- [ ] **Step 5: Run live visual & functional verification in browser (Mobile 390px & Desktop 1280px)**

Start dev/preview server and inspect via browser subagent:
- Clean initial state (no fake logs), default formulas (`41.2`, `2.089`, `2.611`, `2.061`, `121g`, `3,2L`).
- Load Demo Data (Week 7 — pinned `14/01/2027`), verify Hero Banner (Day 45/67), Heatmap colors + Monthly view toggle, Recharts weight & phase charts, Auto-Coach plateau diagnosis & health alerts, Tab 3 strict menu + recipe steps + swapper, Tab 4 grocery budget badge, Tab 5 knee warning + Calisthenics timer + Activity Library.
- Verify Dark Mode & Light Mode contrast on Mobile (390×844) and Desktop (1280×800).
- Verify `localStorage` persistence across full page reload and Reset to clean state.
- Fix any UI/layout/logic issues discovered, re-run `npx vitest run && npx tsc --noEmit && npm run build`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: implement Tab 5 Workouts & Sleep and complete end-to-end verification"
```
