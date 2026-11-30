import { DEFAULT_GROCERY_STATE } from '../data/groceryDefaults';
import { diffDays, formatVnDate, isValidDateKey, WEEKDAY_ORDER } from './dateUtils';
import {
  DEFAULT_CAMPAIGN_CELEBRATION,
  DEFAULT_CAMPAIGN_START,
  getPlannedWeightOnDate,
  scoreDailyLog,
} from './timeline';
import type {
  AppState,
  CampaignConfig,
  DailyLog,
  DateKey,
  GroceryState,
  MealDisciplineChecks,
  MealSlotKey,
  UserProfile,
  WeekdayKey,
} from './types';

export const STORAGE_KEY = 'gymday_tet2027_state_v1';
export const DEMO_REFERENCE_DATE: DateKey = '2027-01-14';

export const DEFAULT_PROFILE: UserProfile = {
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

export const DEFAULT_CAMPAIGN: CampaignConfig = {
  name: 'Trước Tết Nguyên Đán Đinh Mùi 2027',
  startDate: DEFAULT_CAMPAIGN_START,
  celebrationDate: DEFAULT_CAMPAIGN_CELEBRATION,
};

export function createEmptyDailyLog(date: DateKey): DailyLog {
  return {
    date,
    waterMl: 0,
    hadLiquidCalories: false,
    habits: {
      noLiquidAndWater: false,
      plateRule: false,
      noLateJunk: false,
      walkOrWorkout: false,
      caffeineAndSleep: false,
    },
    exerciseMinutes: 0,
    foodSpendVnd: null,
    bodyStatus: 'ok',
    note: '',
    updatedAt: new Date().toISOString(),
  };
}

export function createEmptyMealDiscipline(): MealDisciplineChecks {
  return {
    enoughProtein: false,
    correctOrder: false,
    lowOilNoSauce: false,
    noLeftoverMeat: false,
    stopBeforeSleep: false,
  };
}

function cloneDefaultGrocery(): GroceryState {
  return {
    ...DEFAULT_GROCERY_STATE,
    items: DEFAULT_GROCERY_STATE.items.map((item) => ({ ...item })),
  };
}

export function createCleanInitialState(theme: 'light' | 'dark' = 'light'): AppState {
  return {
    schemaVersion: 1,
    theme,
    isDemoData: false,
    profile: { ...DEFAULT_PROFILE },
    campaign: { ...DEFAULT_CAMPAIGN },
    dailyLogs: {},
    weighIns: [],
    healthLogs: [],
    workoutLogs: [],
    mealPlanOverrides: {},
    mealDisciplineByDate: {},
    strictWeekendMode: false,
    grocery: cloneDefaultGrocery(),
    schedulePrefs: {
      wakeTime: '06:30',
      sleepTime: '01:00',
    },
  };
}

export function loadStateFromStorage(): AppState {
  if (typeof window === 'undefined') return createCleanInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createCleanInitialState();
    const parsed = parseBackupJson(raw);
    if (parsed.ok) return parsed.state;
    return createCleanInitialState();
  } catch {
    return createCleanInitialState();
  }
}

export function saveStateToStorage(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully ignore storage quota or private browsing write failures
  }
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) {
    return false;
  }
  try {
    const already = await navigator.storage.persisted?.();
    if (already) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export function exportStateJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isValidTimeHHMM(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{2}:\d{2}$/.test(v)) return false;
  const [h, m] = v.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

const VALID_SLOTS: MealSlotKey[] = ['breakfast', 'lunch', 'dinner', 'lateSnack'];

function sanitizeMealPlanOverrides(
  raw: unknown
): AppState['mealPlanOverrides'] {
  if (!isObject(raw)) return {};
  const result: AppState['mealPlanOverrides'] = {};
  for (const wd of WEEKDAY_ORDER) {
    const entry = raw[wd];
    if (!isObject(entry)) continue;
    const cleanDay: Partial<Record<MealSlotKey, string>> = {};
    for (const slot of VALID_SLOTS) {
      if (typeof entry[slot] === 'string' && entry[slot].trim().length > 0) {
        cleanDay[slot] = entry[slot].trim();
      }
    }
    if (Object.keys(cleanDay).length > 0) {
      result[wd as WeekdayKey] = cleanDay;
    }
  }
  return result;
}

function sanitizeMealDisciplineByDate(
  raw: unknown
): Record<DateKey, MealDisciplineChecks> {
  if (!isObject(raw)) return {};
  const result: Record<DateKey, MealDisciplineChecks> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!isValidDateKey(key) || !isObject(val)) continue;
    result[key] = {
      enoughProtein: Boolean(val.enoughProtein),
      correctOrder: Boolean(val.correctOrder),
      lowOilNoSauce: Boolean(val.lowOilNoSauce),
      noLeftoverMeat: Boolean(val.noLeftoverMeat),
      stopBeforeSleep: Boolean(val.stopBeforeSleep),
    };
  }
  return result;
}

function isFinitePositive(v: unknown, min = 0.01, max = 100000000): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
}

export type BackupParseResult =
  | {
      ok: true;
      state: AppState;
      summary: {
        dailyCount: number;
        weighInCount: number;
        workoutCount: number;
        healthCount: number;
      };
    }
  | { ok: false; error: string };

export function parseBackupJson(raw: string): BackupParseResult {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      error: 'Tệp không phải JSON hợp lệ. Vui lòng chọn đúng file sao lưu .json đã xuất từ ứng dụng.',
    };
  }

  if (!isObject(data)) {
    return { ok: false, error: 'Cấu trúc tệp sao lưu không đúng định dạng đối tượng JSON.' };
  }

  if (data.schemaVersion !== 1) {
    return {
      ok: false,
      error: 'Phiên bản tệp sao lưu không được hỗ trợ (cần schemaVersion = 1).',
    };
  }

  const profile = data.profile;
  if (!isObject(profile)) {
    return { ok: false, error: 'Tệp sao lưu thiếu thông tin hồ sơ cá nhân (profile).' };
  }
  if (
    (profile.gender !== 'male' && profile.gender !== 'female') ||
    !isFinitePositive(profile.age, 10, 120) ||
    !isFinitePositive(profile.heightCm, 100, 240) ||
    !isFinitePositive(profile.startWeightKg, 30, 300) ||
    !isFinitePositive(profile.targetWeightKg, 30, 300) ||
    !isFinitePositive(profile.dailyBudgetVnd, 10000, 5000000)
  ) {
    return {
      ok: false,
      error: 'Thông số hồ sơ cá nhân (chiều cao, cân nặng, tuổi hoặc ngân sách) không hợp lệ.',
    };
  }

  const campaign = data.campaign;
  if (
    !isObject(campaign) ||
    typeof campaign.name !== 'string' ||
    !isValidDateKey(campaign.startDate) ||
    !isValidDateKey(campaign.celebrationDate)
  ) {
    return { ok: false, error: 'Tệp sao lưu thiếu hoặc sai định dạng ngày Chặng mục tiêu.' };
  }
  if (diffDays(campaign.startDate, campaign.celebrationDate) < 14) {
    return {
      ok: false,
      error: 'Ngày đích Chặng mục tiêu phải cách Ngày bắt đầu ít nhất 14 ngày.',
    };
  }

  if (!isObject(data.dailyLogs)) {
    return { ok: false, error: 'Dữ liệu nhật ký hằng ngày (dailyLogs) bị lỗi cấu trúc.' };
  }
  if (!Array.isArray(data.weighIns) || !Array.isArray(data.healthLogs) || !Array.isArray(data.workoutLogs)) {
    return { ok: false, error: 'Dữ liệu cân nặng, sức khỏe hoặc buổi tập không đúng định dạng danh sách.' };
  }

  const clean = createCleanInitialState(data.theme === 'dark' ? 'dark' : 'light');

  const sanitizedDailyLogs: Record<DateKey, DailyLog> = {};
  for (const [key, val] of Object.entries(data.dailyLogs)) {
    if (!isValidDateKey(key) || !isObject(val)) continue;
    const habits = isObject(val.habits) ? val.habits : {};
    sanitizedDailyLogs[key] = {
      date: key,
      waterMl: typeof val.waterMl === 'number' && Number.isFinite(val.waterMl) ? Math.max(0, val.waterMl) : 0,
      hadLiquidCalories: Boolean(val.hadLiquidCalories),
      habits: {
        noLiquidAndWater: Boolean(habits.noLiquidAndWater),
        plateRule: Boolean(habits.plateRule),
        noLateJunk: Boolean(habits.noLateJunk),
        walkOrWorkout: Boolean(habits.walkOrWorkout),
        caffeineAndSleep: Boolean(habits.caffeineAndSleep),
      },
      habitOverrides: isObject(val.habitOverrides)
        ? {
            noLiquidAndWater:
              typeof val.habitOverrides.noLiquidAndWater === 'boolean'
                ? val.habitOverrides.noLiquidAndWater
                : undefined,
            walkOrWorkout:
              typeof val.habitOverrides.walkOrWorkout === 'boolean'
                ? val.habitOverrides.walkOrWorkout
                : undefined,
          }
        : undefined,
      exerciseMinutes:
        typeof val.exerciseMinutes === 'number' && Number.isFinite(val.exerciseMinutes)
          ? Math.max(0, val.exerciseMinutes)
          : 0,
      foodSpendVnd:
        typeof val.foodSpendVnd === 'number' && Number.isFinite(val.foodSpendVnd)
          ? Math.max(0, val.foodSpendVnd)
          : null,
      bodyStatus:
        val.bodyStatus === 'knee_mild' ||
        val.bodyStatus === 'headache_mild' ||
        val.bodyStatus === 'tired_rest'
          ? val.bodyStatus
          : 'ok',
      note: typeof val.note === 'string' ? val.note : '',
      updatedAt: typeof val.updatedAt === 'string' ? val.updatedAt : new Date().toISOString(),
    };
  }

  const groceryRaw = isObject(data.grocery) ? data.grocery : null;
  const grocery: GroceryState =
    groceryRaw && Array.isArray(groceryRaw.items)
      ? {
          items: groceryRaw.items
            .filter(isObject)
            .map((it, idx) => ({
              id: typeof it.id === 'string' ? it.id : `g-imp-${idx}`,
              name: typeof it.name === 'string' ? it.name : 'Món đi chợ',
              group: it.group === 'pantry' || it.group === 'produce' || it.group === 'fresh' ? it.group : 'pantry',
              unit: typeof it.unit === 'string' ? it.unit : 'phần',
              quantity: typeof it.quantity === 'number' && Number.isFinite(it.quantity) ? Math.max(0, it.quantity) : 1,
              unitPriceVnd:
                typeof it.unitPriceVnd === 'number' && Number.isFinite(it.unitPriceVnd)
                  ? Math.max(0, it.unitPriceVnd)
                  : 0,
              proteinPerUnitG:
                typeof it.proteinPerUnitG === 'number' && Number.isFinite(it.proteinPerUnitG)
                  ? Math.max(0, it.proteinPerUnitG)
                  : 0,
              bought: Boolean(it.bought),
              safetyNote: typeof it.safetyNote === 'string' ? it.safetyNote : undefined,
            })),
          eatingOutMealsPerWeek:
            typeof groceryRaw.eatingOutMealsPerWeek === 'number' && Number.isFinite(groceryRaw.eatingOutMealsPerWeek)
              ? Math.max(0, groceryRaw.eatingOutMealsPerWeek)
              : 4,
          eatingOutPriceVnd:
            typeof groceryRaw.eatingOutPriceVnd === 'number' && Number.isFinite(groceryRaw.eatingOutPriceVnd)
              ? Math.max(0, groceryRaw.eatingOutPriceVnd)
              : 30000,
          eatingOutProteinG:
            typeof groceryRaw.eatingOutProteinG === 'number' && Number.isFinite(groceryRaw.eatingOutProteinG)
              ? Math.max(0, groceryRaw.eatingOutProteinG)
              : 25,
        }
      : clean.grocery;

  const schedulePrefsRaw = isObject(data.schedulePrefs) ? data.schedulePrefs : null;

  const state: AppState = {
    schemaVersion: 1,
    theme: data.theme === 'dark' ? 'dark' : 'light',
    isDemoData: Boolean(data.isDemoData),
    profile: {
      gender: profile.gender,
      age: Math.round(profile.age),
      heightCm: Math.round(profile.heightCm),
      startWeightKg: Math.round(profile.startWeightKg * 10) / 10,
      targetWeightKg: Math.round(profile.targetWeightKg * 10) / 10,
      dailyBudgetVnd: Math.round(profile.dailyBudgetVnd),
      hasFridge: Boolean(profile.hasFridge),
      kneeSensitivity: profile.kneeSensitivity !== false,
      mildHeadache: profile.mildHeadache !== false,
    },
    campaign: {
      name: campaign.name.trim() || DEFAULT_CAMPAIGN.name,
      startDate: campaign.startDate,
      celebrationDate: campaign.celebrationDate,
    },
    dailyLogs: sanitizedDailyLogs,
    weighIns: data.weighIns
      .filter(isObject)
      .filter((w) => isValidDateKey(w.date) && isFinitePositive(w.weightKg, 30, 300))
      .map((w, i) => ({
        id: typeof w.id === 'string' ? w.id : `wi-${i}`,
        date: w.date as DateKey,
        weightKg: Math.round((w.weightKg as number) * 10) / 10,
        waistCm:
          typeof w.waistCm === 'number' && Number.isFinite(w.waistCm) && w.waistCm > 30
            ? Math.round(w.waistCm * 10) / 10
            : undefined,
        note: typeof w.note === 'string' ? w.note : undefined,
        isMilestone: typeof w.isMilestone === 'boolean' ? w.isMilestone : undefined,
      })),
    healthLogs: data.healthLogs
      .filter(isObject)
      .filter((h) => isValidDateKey(h.date))
      .map((h, i) => ({
        id: typeof h.id === 'string' ? h.id : `hl-${i}`,
        label: typeof h.label === 'string' ? h.label : `Lần ${i + 1}`,
        date: h.date as DateKey,
        systolic:
          typeof h.systolic === 'number' && Number.isFinite(h.systolic) ? Math.round(h.systolic) : undefined,
        diastolic:
          typeof h.diastolic === 'number' && Number.isFinite(h.diastolic) ? Math.round(h.diastolic) : undefined,
        kneeFatigue:
          typeof h.kneeFatigue === 'number' && Number.isFinite(h.kneeFatigue)
            ? Math.min(10, Math.max(1, Math.round(h.kneeFatigue)))
            : 1,
        headachePerWeek:
          typeof h.headachePerWeek === 'number' && Number.isFinite(h.headachePerWeek)
            ? Math.max(0, Math.round(h.headachePerWeek))
            : 0,
        note: typeof h.note === 'string' ? h.note : undefined,
      })),
    workoutLogs: data.workoutLogs
      .filter(isObject)
      .filter((wk) => isValidDateKey(wk.date))
      .map((wk, i) => ({
        id: typeof wk.id === 'string' ? wk.id : `wk-${i}`,
        date: wk.date as DateKey,
        title: typeof wk.title === 'string' ? wk.title : 'Vận động',
        category:
          wk.category === 'calisthenics' ||
          wk.category === 'cardio' ||
          wk.category === 'strength' ||
          wk.category === 'mobility' ||
          wk.category === 'neat' ||
          wk.category === 'custom'
            ? wk.category
            : 'custom',
        durationMin:
          typeof wk.durationMin === 'number' && Number.isFinite(wk.durationMin)
            ? Math.max(1, Math.round(wk.durationMin))
            : 15,
        rounds:
          typeof wk.rounds === 'number' && Number.isFinite(wk.rounds) && wk.rounds > 0
            ? Math.round(wk.rounds)
            : undefined,
        pushupReps:
          typeof wk.pushupReps === 'number' && Number.isFinite(wk.pushupReps) && wk.pushupReps >= 0
            ? Math.round(wk.pushupReps)
            : undefined,
        sitToStandReps:
          typeof wk.sitToStandReps === 'number' &&
          Number.isFinite(wk.sitToStandReps) &&
          wk.sitToStandReps >= 0
            ? Math.round(wk.sitToStandReps)
            : undefined,
        plankSeconds:
          typeof wk.plankSeconds === 'number' && Number.isFinite(wk.plankSeconds) && wk.plankSeconds >= 0
            ? Math.round(wk.plankSeconds)
            : undefined,
        kneeFeeling:
          wk.kneeFeeling === 'mild_fatigue' || wk.kneeFeeling === 'sharp_pain' ? wk.kneeFeeling : 'ok',
        note: typeof wk.note === 'string' ? wk.note : undefined,
        createdAt: typeof wk.createdAt === 'string' ? wk.createdAt : new Date().toISOString(),
      })),
    mealPlanOverrides: sanitizeMealPlanOverrides(data.mealPlanOverrides),
    mealDisciplineByDate: sanitizeMealDisciplineByDate(data.mealDisciplineByDate),
    strictWeekendMode: Boolean(data.strictWeekendMode),
    grocery,
    schedulePrefs: {
      wakeTime:
        schedulePrefsRaw && isValidTimeHHMM(schedulePrefsRaw.wakeTime)
          ? schedulePrefsRaw.wakeTime
          : '06:30',
      sleepTime:
        schedulePrefsRaw && isValidTimeHHMM(schedulePrefsRaw.sleepTime)
          ? schedulePrefsRaw.sleepTime
          : '01:00',
    },
  };

  return {
    ok: true,
    state,
    summary: {
      dailyCount: Object.keys(state.dailyLogs).length,
      weighInCount: state.weighIns.length,
      workoutCount: state.workoutLogs.length,
      healthCount: state.healthLogs.length,
    },
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const BODY_STATUS_VI: Record<DailyLog['bodyStatus'], string> = {
  ok: 'Ổn',
  knee_mild: 'Hơi mỏi gối',
  headache_mild: 'Hơi đau đầu',
  tired_rest: 'Mệt / Cần nghỉ',
};

export function exportDailyLogsCsv(state: AppState): string {
  const header = [
    'Ngày',
    'Điểm/5',
    'Đánh giá',
    'Nước (ml)',
    'Không calo lỏng & đủ nước',
    'Đĩa Ăn',
    'Không ăn vặt đêm',
    'Đi bộ/Tập',
    'Caffeine <15h & Ngủ đúng mốc',
    'Phút vận động',
    'Chi tiêu ăn (VNĐ)',
    'Tình trạng gối/đầu',
    'Ghi chú',
  ];

  const rows = Object.values(state.dailyLogs)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((log) => {
      const scored = scoreDailyLog(log);
      return [
        formatVnDate(log.date, true),
        scored.score,
        scored.label,
        log.waterMl,
        log.habits.noLiquidAndWater ? 'Có' : 'Không',
        log.habits.plateRule ? 'Có' : 'Không',
        log.habits.noLateJunk ? 'Có' : 'Không',
        log.habits.walkOrWorkout ? 'Có' : 'Không',
        log.habits.caffeineAndSleep ? 'Có' : 'Không',
        log.exerciseMinutes,
        log.foodSpendVnd ?? '',
        BODY_STATUS_VI[log.bodyStatus],
        log.note,
      ]
        .map(escapeCsvCell)
        .join(',');
    });

  return '\uFEFF' + [header.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function exportWeighInsCsv(state: AppState): string {
  const header = [
    'Ngày',
    'Mốc',
    'Cân nặng thực tế (kg)',
    'Mục tiêu kế hoạch (kg)',
    'Vòng bụng (cm)',
    'Ghi chú',
  ];

  const rows = [...state.weighIns]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((w) => [
      formatVnDate(w.date, true),
      w.isMilestone ? 'Mốc tuần' : 'Ghi thêm',
      w.weightKg.toFixed(1),
      getPlannedWeightOnDate(w.date, state.profile, state.campaign).toFixed(1),
      w.waistCm !== undefined ? w.waistCm.toFixed(1) : '',
      w.note ?? '',
    ]
      .map(escapeCsvCell)
      .join(','));

  return '\uFEFF' + [header.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}
