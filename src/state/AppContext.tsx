import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_GROCERY_STATE } from '../data/groceryDefaults';
import { getLocalDateKey } from '../domain/dateUtils';
import { createDemoState } from '../domain/demoData';
import { computeMetrics, type ComputedMetrics } from '../domain/formulas';
import { autoBalanceDayMenu } from '../domain/mealEngine';
import { removeWorkoutFromState } from '../domain/stateHelpers';
import {
  createCleanInitialState,
  createEmptyDailyLog,
  createEmptyMealDiscipline,
  DEMO_REFERENCE_DATE,
  loadStateFromStorage,
  parseBackupJson,
  requestPersistentStorage,
  saveStateToStorage,
  STORAGE_KEY,
} from '../domain/storage';
import type {
  AppState,
  BodyStatus,
  CampaignConfig,
  DailyLog,
  DateKey,
  GroceryItem,
  HabitChecks,
  HealthLogEntry,
  MealDisciplineChecks,
  MealSlotKey,
  TabKey,
  UserProfile,
  WeekdayKey,
  WeighInEntry,
  WorkoutLogEntry,
} from '../domain/types';

interface AppContextValue {
  state: AppState;
  todayKey: DateKey;
  selectedDate: DateKey;
  setSelectedDate: (date: DateKey) => void;
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  isSettingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  metrics: ComputedMetrics;
  latestWeightKg: number;

  // Daily check-in actions
  getDailyLog: (date: DateKey) => DailyLog;
  toggleHabit: (date: DateKey, key: keyof HabitChecks) => void;
  adjustWater: (date: DateKey, deltaMl: number) => void;
  setHadLiquidCalories: (date: DateKey, value: boolean) => void;
  setExerciseMinutes: (date: DateKey, minutes: number) => void;
  setFoodSpend: (date: DateKey, amountVnd: number | null) => void;
  setBodyStatus: (date: DateKey, status: BodyStatus) => void;
  setDailyNote: (date: DateKey, note: string) => void;
  updateSchedulePrefs: (wakeTime: string, sleepTime: string) => void;

  // Weigh-ins & Health Log
  upsertWeighIn: (entry: Omit<WeighInEntry, 'id'> & { id?: string }) => void;
  deleteWeighIn: (date: DateKey) => void;
  upsertHealthLog: (entry: HealthLogEntry) => void;
  deleteHealthLog: (id: string) => void;

  // Meals
  setMealOverride: (weekday: WeekdayKey, slot: MealSlotKey, recipeId: string) => void;
  resetDayMeals: (weekday: WeekdayKey) => void;
  autoBalanceDay: (weekday: WeekdayKey) => void;
  toggleMealDiscipline: (date: DateKey, key: keyof MealDisciplineChecks) => void;
  setStrictWeekendMode: (strict: boolean) => void;

  // Grocery
  updateGroceryItem: (id: string, patch: Partial<GroceryItem>) => void;
  addGroceryItem: (item: Omit<GroceryItem, 'id' | 'bought'>) => void;
  deleteGroceryItem: (id: string) => void;
  resetGroceryTicks: () => void;
  restoreDefaultGrocery: () => void;
  updateEatingOut: (mealsPerWeek: number, priceVnd: number, proteinG: number) => void;

  // Workouts
  addWorkoutLog: (entry: Omit<WorkoutLogEntry, 'id' | 'createdAt'>) => void;
  deleteWorkoutLog: (id: string) => void;

  // Profile, Campaign, Theme, Demo, Backup
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateCampaign: (patch: Partial<CampaignConfig>) => void;
  toggleTheme: () => void;
  loadDemoData: () => void;
  resetAllData: () => void;
  importAppState: (nextState: AppState) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadStateFromStorage());
  const todayKey = state.isDemoData ? DEMO_REFERENCE_DATE : getLocalDateKey();
  const [selectedDate, setSelectedDate] = useState<DateKey>(() =>
    state.isDemoData ? DEMO_REFERENCE_DATE : getLocalDateKey()
  );
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [isSettingsOpen, setSettingsOpen] = useState(false);

  // Request persistent storage on mobile/desktop browsers so localStorage resists low-disk eviction
  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  // Persist to localStorage & sync html dark class
  useEffect(() => {
    saveStateToStorage(state);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', state.theme === 'dark');
    }
  }, [state]);

  // Cross-tab localStorage synchronization
  useEffect(() => {
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY && ev.newValue) {
        const parsed = parseBackupJson(ev.newValue);
        if (parsed.ok) {
          setState(parsed.state);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const latestWeightKg = useMemo(() => {
    if (state.weighIns.length === 0) return state.profile.startWeightKg;
    const sorted = [...state.weighIns].sort((a, b) => a.date.localeCompare(b.date));
    return sorted[sorted.length - 1].weightKg;
  }, [state.weighIns, state.profile.startWeightKg]);

  const metrics = useMemo(
    () => computeMetrics(state.profile, latestWeightKg),
    [state.profile, latestWeightKg]
  );

  const getDailyLog = useCallback(
    (date: DateKey): DailyLog => state.dailyLogs[date] ?? createEmptyDailyLog(date),
    [state.dailyLogs]
  );

  const mutateDailyLog = useCallback(
    (date: DateKey, updater: (prev: DailyLog) => DailyLog) => {
      setState((prev) => {
        const current = prev.dailyLogs[date] ?? createEmptyDailyLog(date);
        const updated = { ...updater(current), date, updatedAt: new Date().toISOString() };
        return {
          ...prev,
          dailyLogs: { ...prev.dailyLogs, [date]: updated },
        };
      });
    },
    []
  );

  const toggleHabit = useCallback(
    (date: DateKey, key: keyof HabitChecks) => {
      mutateDailyLog(date, (log) => {
        const nextVal = !log.habits[key];
        const overrides = { ...(log.habitOverrides ?? {}) };
        if (key === 'noLiquidAndWater') {
          overrides.noLiquidAndWater = !nextVal; // true means user manually turned off
        }
        if (key === 'walkOrWorkout') {
          overrides.walkOrWorkout = !nextVal;
        }
        return {
          ...log,
          habits: { ...log.habits, [key]: nextVal },
          habitOverrides: overrides,
        };
      });
    },
    [mutateDailyLog]
  );

  const adjustWater = useCallback(
    (date: DateKey, deltaMl: number) => {
      mutateDailyLog(date, (log) => {
        const nextWater = Math.max(0, Math.min(6000, log.waterMl + deltaMl));
        const reached = nextWater >= metrics.targetWaterMl;
        let nextHabit1 = log.habits.noLiquidAndWater;
        if (reached && !log.hadLiquidCalories && !log.habitOverrides?.noLiquidAndWater) {
          nextHabit1 = true;
        }
        return {
          ...log,
          waterMl: nextWater,
          habits: { ...log.habits, noLiquidAndWater: nextHabit1 },
        };
      });
    },
    [mutateDailyLog, metrics.targetWaterMl]
  );

  const setHadLiquidCalories = useCallback(
    (date: DateKey, value: boolean) => {
      mutateDailyLog(date, (log) => ({
        ...log,
        hadLiquidCalories: value,
        habits: {
          ...log.habits,
          noLiquidAndWater: value
            ? false
            : log.waterMl >= metrics.targetWaterMl && !log.habitOverrides?.noLiquidAndWater
              ? true
              : log.habits.noLiquidAndWater,
        },
      }));
    },
    [mutateDailyLog, metrics.targetWaterMl]
  );

  const setExerciseMinutes = useCallback(
    (date: DateKey, minutes: number) => {
      const safe = Math.max(0, Math.min(600, Math.round(minutes)));
      mutateDailyLog(date, (log) => ({
        ...log,
        exerciseMinutes: safe,
        habits: {
          ...log.habits,
          walkOrWorkout:
            safe >= 15 && !log.habitOverrides?.walkOrWorkout ? true : log.habits.walkOrWorkout,
        },
      }));
    },
    [mutateDailyLog]
  );

  const setFoodSpend = useCallback(
    (date: DateKey, amountVnd: number | null) => {
      mutateDailyLog(date, (log) => ({
        ...log,
        foodSpendVnd: amountVnd === null ? null : Math.max(0, Math.round(amountVnd)),
      }));
    },
    [mutateDailyLog]
  );

  const setBodyStatus = useCallback(
    (date: DateKey, bodyStatus: BodyStatus) => {
      mutateDailyLog(date, (log) => ({ ...log, bodyStatus }));
    },
    [mutateDailyLog]
  );

  const setDailyNote = useCallback(
    (date: DateKey, note: string) => {
      mutateDailyLog(date, (log) => ({ ...log, note }));
    },
    [mutateDailyLog]
  );

  const updateSchedulePrefs = useCallback((wakeTime: string, sleepTime: string) => {
    setState((prev) => ({
      ...prev,
      schedulePrefs: { wakeTime, sleepTime },
    }));
  }, []);

  const upsertWeighIn = useCallback((entry: Omit<WeighInEntry, 'id'> & { id?: string }) => {
    setState((prev) => {
      const existing = prev.weighIns.find((w) => w.date === entry.date);
      const nextItem: WeighInEntry = {
        id: entry.id ?? existing?.id ?? `wi-${entry.date}-${Date.now()}`,
        date: entry.date,
        weightKg: Math.round(entry.weightKg * 10) / 10,
        waistCm: entry.waistCm !== undefined ? Math.round(entry.waistCm * 10) / 10 : undefined,
        note: entry.note,
        isMilestone: entry.isMilestone ?? existing?.isMilestone,
      };
      const filtered = prev.weighIns.filter((w) => w.date !== entry.date);
      return {
        ...prev,
        weighIns: [...filtered, nextItem].sort((a, b) => a.date.localeCompare(b.date)),
      };
    });
  }, []);

  const deleteWeighIn = useCallback((date: DateKey) => {
    setState((prev) => ({
      ...prev,
      weighIns: prev.weighIns.filter((w) => w.date !== date),
    }));
  }, []);

  const upsertHealthLog = useCallback((entry: HealthLogEntry) => {
    setState((prev) => {
      const exists = prev.healthLogs.some((h) => h.id === entry.id);
      const next = exists
        ? prev.healthLogs.map((h) => (h.id === entry.id ? entry : h))
        : [...prev.healthLogs, entry];
      return {
        ...prev,
        healthLogs: next.sort((a, b) => a.date.localeCompare(b.date)),
      };
    });
  }, []);

  const deleteHealthLog = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      healthLogs: prev.healthLogs.filter((h) => h.id !== id),
    }));
  }, []);

  const setMealOverride = useCallback((weekday: WeekdayKey, slot: MealSlotKey, recipeId: string) => {
    setState((prev) => ({
      ...prev,
      mealPlanOverrides: {
        ...prev.mealPlanOverrides,
        [weekday]: {
          ...(prev.mealPlanOverrides[weekday] ?? {}),
          [slot]: recipeId,
        },
      },
    }));
  }, []);

  const resetDayMeals = useCallback((weekday: WeekdayKey) => {
    setState((prev) => {
      const next = { ...prev.mealPlanOverrides };
      delete next[weekday];
      return { ...prev, mealPlanOverrides: next };
    });
  }, []);

  const autoBalanceDay = useCallback(
    (weekday: WeekdayKey) => {
      const balanced = autoBalanceDayMenu(weekday, metrics, state.profile);
      setState((prev) => ({
        ...prev,
        mealPlanOverrides: {
          ...prev.mealPlanOverrides,
          [weekday]: balanced,
        },
      }));
    },
    [metrics, state.profile]
  );

  const toggleMealDiscipline = useCallback((date: DateKey, key: keyof MealDisciplineChecks) => {
    setState((prev) => {
      const cur = prev.mealDisciplineByDate[date] ?? createEmptyMealDiscipline();
      return {
        ...prev,
        mealDisciplineByDate: {
          ...prev.mealDisciplineByDate,
          [date]: { ...cur, [key]: !cur[key] },
        },
      };
    });
  }, []);

  const setStrictWeekendMode = useCallback((strictWeekendMode: boolean) => {
    setState((prev) => ({ ...prev, strictWeekendMode }));
  }, []);

  const updateGroceryItem = useCallback((id: string, patch: Partial<GroceryItem>) => {
    setState((prev) => ({
      ...prev,
      grocery: {
        ...prev.grocery,
        items: prev.grocery.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      },
    }));
  }, []);

  const addGroceryItem = useCallback((item: Omit<GroceryItem, 'id' | 'bought'>) => {
    setState((prev) => ({
      ...prev,
      grocery: {
        ...prev.grocery,
        items: [
          ...prev.grocery.items,
          { ...item, id: `g-custom-${Date.now()}`, bought: false },
        ],
      },
    }));
  }, []);

  const deleteGroceryItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      grocery: {
        ...prev.grocery,
        items: prev.grocery.items.filter((i) => i.id !== id),
      },
    }));
  }, []);

  const resetGroceryTicks = useCallback(() => {
    setState((prev) => ({
      ...prev,
      grocery: {
        ...prev.grocery,
        items: prev.grocery.items.map((i) => ({ ...i, bought: false })),
      },
    }));
  }, []);

  const restoreDefaultGrocery = useCallback(() => {
    setState((prev) => ({
      ...prev,
      grocery: {
        ...DEFAULT_GROCERY_STATE,
        items: DEFAULT_GROCERY_STATE.items.map((i) => ({ ...i })),
      },
    }));
  }, []);

  const updateEatingOut = useCallback((mealsPerWeek: number, priceVnd: number, proteinG: number) => {
    setState((prev) => ({
      ...prev,
      grocery: {
        ...prev.grocery,
        eatingOutMealsPerWeek: Math.max(0, Math.round(mealsPerWeek)),
        eatingOutPriceVnd: Math.max(0, Math.round(priceVnd)),
        eatingOutProteinG: Math.max(0, Math.round(proteinG)),
      },
    }));
  }, []);

  const addWorkoutLog = useCallback((entry: Omit<WorkoutLogEntry, 'id' | 'createdAt'>) => {
    const newEntry: WorkoutLogEntry = {
      ...entry,
      id: `wk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => {
      const currentLog = prev.dailyLogs[entry.date] ?? createEmptyDailyLog(entry.date);
      const nextMinutes = currentLog.exerciseMinutes + entry.durationMin;
      const shouldEnableHabit4 =
        nextMinutes >= 15 && !currentLog.habitOverrides?.walkOrWorkout;
      const nextBodyStatus: BodyStatus =
        entry.kneeFeeling === 'sharp_pain' || entry.kneeFeeling === 'mild_fatigue'
          ? 'knee_mild'
          : currentLog.bodyStatus;

      return {
        ...prev,
        workoutLogs: [newEntry, ...prev.workoutLogs],
        dailyLogs: {
          ...prev.dailyLogs,
          [entry.date]: {
            ...currentLog,
            exerciseMinutes: nextMinutes,
            bodyStatus: nextBodyStatus,
            habits: {
              ...currentLog.habits,
              walkOrWorkout: shouldEnableHabit4 ? true : currentLog.habits.walkOrWorkout,
            },
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const deleteWorkoutLog = useCallback((id: string) => {
    setState((prev) => removeWorkoutFromState(prev, id));
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const updateCampaign = useCallback((patch: Partial<CampaignConfig>) => {
    setState((prev) => ({
      ...prev,
      campaign: { ...prev.campaign, ...patch },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const loadDemoData = useCallback(() => {
    setState((prev) => createDemoState(prev.theme));
    setSelectedDate(DEMO_REFERENCE_DATE);
  }, []);

  const resetAllData = useCallback(() => {
    setState((prev) => createCleanInitialState(prev.theme));
    setSelectedDate(getLocalDateKey());
  }, []);

  const importAppState = useCallback((nextState: AppState) => {
    setState(nextState);
    setSelectedDate(nextState.isDemoData ? DEMO_REFERENCE_DATE : getLocalDateKey());
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      todayKey,
      selectedDate,
      setSelectedDate,
      activeTab,
      setActiveTab,
      isSettingsOpen,
      setSettingsOpen,
      metrics,
      latestWeightKg,
      getDailyLog,
      toggleHabit,
      adjustWater,
      setHadLiquidCalories,
      setExerciseMinutes,
      setFoodSpend,
      setBodyStatus,
      setDailyNote,
      updateSchedulePrefs,
      upsertWeighIn,
      deleteWeighIn,
      upsertHealthLog,
      deleteHealthLog,
      setMealOverride,
      resetDayMeals,
      autoBalanceDay,
      toggleMealDiscipline,
      setStrictWeekendMode,
      updateGroceryItem,
      addGroceryItem,
      deleteGroceryItem,
      resetGroceryTicks,
      restoreDefaultGrocery,
      updateEatingOut,
      addWorkoutLog,
      deleteWorkoutLog,
      updateProfile,
      updateCampaign,
      toggleTheme,
      loadDemoData,
      resetAllData,
      importAppState,
    }),
    [
      state,
      todayKey,
      selectedDate,
      activeTab,
      isSettingsOpen,
      metrics,
      latestWeightKg,
      getDailyLog,
      toggleHabit,
      adjustWater,
      setHadLiquidCalories,
      setExerciseMinutes,
      setFoodSpend,
      setBodyStatus,
      setDailyNote,
      updateSchedulePrefs,
      upsertWeighIn,
      deleteWeighIn,
      upsertHealthLog,
      deleteHealthLog,
      setMealOverride,
      resetDayMeals,
      autoBalanceDay,
      toggleMealDiscipline,
      setStrictWeekendMode,
      updateGroceryItem,
      addGroceryItem,
      deleteGroceryItem,
      resetGroceryTicks,
      restoreDefaultGrocery,
      updateEatingOut,
      addWorkoutLog,
      deleteWorkoutLog,
      updateProfile,
      updateCampaign,
      toggleTheme,
      loadDemoData,
      resetAllData,
      importAppState,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
