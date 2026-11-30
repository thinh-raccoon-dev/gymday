export type DateKey = string; // Local YYYY-MM-DD

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type MealSlotKey = 'breakfast' | 'lunch' | 'dinner' | 'lateSnack';

export type BodyStatus = 'ok' | 'knee_mild' | 'headache_mild' | 'tired_rest';

export type KneeFeeling = 'ok' | 'mild_fatigue' | 'sharp_pain';

export type GroceryGroup = 'pantry' | 'produce' | 'fresh';

export type ActivityCategory = 'calisthenics' | 'cardio' | 'strength' | 'mobility' | 'neat' | 'custom';

export type TabKey = 'dashboard' | 'progress' | 'meals' | 'grocery' | 'workout';

export interface UserProfile {
  gender: 'male' | 'female';
  age: number;
  heightCm: number;
  startWeightKg: number;
  targetWeightKg: number;
  dailyBudgetVnd: number;
  hasFridge: boolean;
  kneeSensitivity: boolean;
  mildHeadache: boolean;
}

export interface CampaignConfig {
  name: string;
  startDate: DateKey;
  celebrationDate: DateKey; // e.g. 2027-02-06 (Mùng 1 Tết); active campaign ends 1 day earlier
}

export interface HabitChecks {
  noLiquidAndWater: boolean;
  plateRule: boolean;
  noLateJunk: boolean;
  walkOrWorkout: boolean;
  caffeineAndSleep: boolean;
}

export interface DailyLog {
  date: DateKey;
  waterMl: number;
  hadLiquidCalories: boolean;
  habits: HabitChecks;
  habitOverrides?: {
    noLiquidAndWater?: boolean;
    walkOrWorkout?: boolean;
  };
  exerciseMinutes: number;
  foodSpendVnd: number | null;
  bodyStatus: BodyStatus;
  note: string;
  updatedAt: string;
}

export interface WeighInEntry {
  id: string;
  date: DateKey;
  weightKg: number;
  waistCm?: number;
  note?: string;
  isMilestone?: boolean;
}

export interface HealthLogEntry {
  id: string;
  label: string;
  date: DateKey;
  systolic?: number;
  diastolic?: number;
  kneeFatigue: number; // 1..10
  headachePerWeek: number;
  note?: string;
}

export interface WorkoutLogEntry {
  id: string;
  date: DateKey;
  title: string;
  category: ActivityCategory;
  durationMin: number;
  rounds?: number;
  pushupReps?: number;
  sitToStandReps?: number;
  plankSeconds?: number;
  kneeFeeling: KneeFeeling;
  note?: string;
  createdAt: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  group: GroceryGroup;
  unit: string;
  quantity: number;
  unitPriceVnd: number;
  proteinPerUnitG: number;
  bought: boolean;
  safetyNote?: string;
}

export interface GroceryState {
  items: GroceryItem[];
  eatingOutMealsPerWeek: number;
  eatingOutPriceVnd: number;
  eatingOutProteinG: number;
}

export interface MealDisciplineChecks {
  enoughProtein: boolean;
  correctOrder: boolean;
  lowOilNoSauce: boolean;
  noLeftoverMeat: boolean;
  stopBeforeSleep: boolean;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  storage: GroceryGroup;
}

export interface Recipe {
  id: string;
  slot: MealSlotKey;
  name: string;
  shortDesc: string;
  proteinG: number;
  kcal: number;
  costVnd: number;
  prepMinutes: number;
  method: string; // Luộc, Áp chảo, NCKD, Quán chọn lọc, Ăn liền
  ingredients: RecipeIngredient[];
  steps: string[];
  disciplineTip: string;
  youtubeQuery: string;
  noOvernightWarning?: boolean;
}

export interface ActivityItem {
  id: string;
  title: string;
  category: Exclude<ActivityCategory, 'custom'>;
  durationMin: number;
  kneeLoad: 'zero' | 'very_low' | 'low';
  kneeLoadLabel: string;
  benefit: string;
  steps: string[];
  youtubeQuery: string;
}

export interface AppState {
  schemaVersion: 1;
  theme: 'light' | 'dark';
  isDemoData: boolean;
  profile: UserProfile;
  campaign: CampaignConfig;
  dailyLogs: Record<DateKey, DailyLog>;
  weighIns: WeighInEntry[];
  healthLogs: HealthLogEntry[];
  workoutLogs: WorkoutLogEntry[];
  mealPlanOverrides: Partial<Record<WeekdayKey, Partial<Record<MealSlotKey, string>>>>;
  mealDisciplineByDate: Record<DateKey, MealDisciplineChecks>;
  strictWeekendMode: boolean;
  grocery: GroceryState;
  schedulePrefs: {
    wakeTime: string;
    sleepTime: string;
  };
}
