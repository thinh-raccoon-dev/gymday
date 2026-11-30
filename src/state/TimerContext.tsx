import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  loadCalisthenicsSessionFromJson,
  serializeCalisthenicsSession,
  type PersistedCalisthenicsSession,
} from '../domain/stateHelpers';
import { playGentleChime, sendMicroBreakNotification } from '../utils/sound';

const TIMER_STORAGE_KEY = 'gymday_microbreak_v1';
const WORKOUT_TIMER_STORAGE_KEY = 'gymday_calisthenics_v1';
const DEFAULT_DURATION_SEC = 60 * 60;

export type MicroBreakStatus = 'idle' | 'running' | 'paused' | 'done';

interface PersistedTimer {
  status: MicroBreakStatus;
  endTimeMs: number | null;
  remainingSec: number;
  completedCycles: number;
}

export function createIdleCalisthenicsSession(
  recommendedRounds: 2 | 3 = 2
): PersistedCalisthenicsSession {
  return {
    phase: 'setup',
    targetRounds: recommendedRounds,
    restSeconds: 50,
    plankSecondsPerSet: 25,
    currentRound: 1,
    exerciseIdx: 0,
    currentReps: 12,
    totalPushups: 0,
    totalSitToStand: 0,
    totalPlankSec: 0,
    kneeFeeling: 'ok',
    sessionNote: '',
    timerRunning: false,
    endTimeMs: null,
    remainingSec: 0,
    startedAtMs: null,
  };
}

interface TimerContextValue {
  status: MicroBreakStatus;
  remainingSec: number;
  completedCycles: number;
  notificationsEnabled: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
  acknowledgeBreakAndRestart: () => void;
  requestNotificationPermission: () => Promise<void>;

  // Persistent Calisthenics workout timer state (survives app tab & browser tab switches)
  workoutSession: PersistedCalisthenicsSession;
  updateWorkoutSession: (
    updater:
      | Partial<PersistedCalisthenicsSession>
      | ((prev: PersistedCalisthenicsSession) => PersistedCalisthenicsSession)
  ) => void;
  startWorkoutCountdown: (seconds: number, patch?: Partial<PersistedCalisthenicsSession>) => void;
  pauseWorkoutCountdown: () => void;
  resumeWorkoutCountdown: () => void;
  resetWorkoutSession: (recommendedRounds?: 2 | 3) => void;
}

const TimerContext = createContext<TimerContextValue | null>(null);

function loadPersistedTimer(): PersistedTimer {
  if (typeof window === 'undefined') {
    return { status: 'idle', endTimeMs: null, remainingSec: DEFAULT_DURATION_SEC, completedCycles: 0 };
  }
  try {
    const raw = window.localStorage.getItem(TIMER_STORAGE_KEY);
    if (!raw) {
      return { status: 'idle', endTimeMs: null, remainingSec: DEFAULT_DURATION_SEC, completedCycles: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedTimer>;
    const completedCycles = typeof parsed.completedCycles === 'number' ? parsed.completedCycles : 0;
    if (parsed.status === 'running' && typeof parsed.endTimeMs === 'number') {
      const rem = Math.ceil((parsed.endTimeMs - Date.now()) / 1000);
      if (rem <= 0) {
        return { status: 'done', endTimeMs: null, remainingSec: 0, completedCycles };
      }
      return { status: 'running', endTimeMs: parsed.endTimeMs, remainingSec: rem, completedCycles };
    }
    if (parsed.status === 'paused' && typeof parsed.remainingSec === 'number') {
      return {
        status: 'paused',
        endTimeMs: null,
        remainingSec: Math.max(1, Math.min(DEFAULT_DURATION_SEC, Math.round(parsed.remainingSec))),
        completedCycles,
      };
    }
    if (parsed.status === 'done') {
      return { status: 'done', endTimeMs: null, remainingSec: 0, completedCycles };
    }
  } catch {
    // ignore
  }
  return { status: 'idle', endTimeMs: null, remainingSec: DEFAULT_DURATION_SEC, completedCycles: 0 };
}

function loadInitialWorkoutSession(): PersistedCalisthenicsSession {
  if (typeof window === 'undefined') return createIdleCalisthenicsSession(2);
  try {
    const raw = window.localStorage.getItem(WORKOUT_TIMER_STORAGE_KEY);
    const restored = loadCalisthenicsSessionFromJson(raw, Date.now());
    if (restored) return restored;
  } catch {
    // ignore
  }
  return createIdleCalisthenicsSession(2);
}

export function TimerProvider({ children }: { children: ReactNode }) {
  const [timer, setTimer] = useState<PersistedTimer>(() => loadPersistedTimer());
  const [workoutSession, setWorkoutSession] = useState<PersistedCalisthenicsSession>(() =>
    loadInitialWorkoutSession()
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission === 'granted'
      : false
  );
  const prevStatusRef = useRef<MicroBreakStatus>(timer.status);
  const prevWorkoutRunningRef = useRef<boolean>(workoutSession.timerRunning);

  useEffect(() => {
    try {
      window.localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timer));
    } catch {
      // ignore
    }
  }, [timer]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WORKOUT_TIMER_STORAGE_KEY,
        serializeCalisthenicsSession(workoutSession)
      );
    } catch {
      // ignore
    }
  }, [workoutSession]);

  // Trigger micro-break chime/notification purely on status transition into 'done'
  useEffect(() => {
    if (prevStatusRef.current === 'running' && timer.status === 'done') {
      playGentleChime();
      void sendMicroBreakNotification(
        'Đã đủ 60 phút ngồi máy — Đứng dậy 2 phút!',
        'Đi lấy 250ml nước, duỗi thẳng chân, xoay cổ chân 10 vòng để bảo vệ khớp gối.'
      );
    }
    prevStatusRef.current = timer.status;
  }, [timer.status]);

  // Trigger workout chime when timed workout phase finishes naturally at 0
  useEffect(() => {
    if (
      prevWorkoutRunningRef.current &&
      !workoutSession.timerRunning &&
      workoutSession.remainingSec === 0 &&
      workoutSession.phase !== 'setup' &&
      workoutSession.phase !== 'complete'
    ) {
      playGentleChime();
    }
    prevWorkoutRunningRef.current = workoutSession.timerRunning;
  }, [workoutSession.timerRunning, workoutSession.remainingSec, workoutSession.phase]);

  // Micro-break 1s tick
  useEffect(() => {
    if (timer.status !== 'running' || !timer.endTimeMs) return;

    const tick = () => {
      setTimer((prev) => {
        if (prev.status !== 'running' || !prev.endTimeMs) return prev;
        const rem = Math.ceil((prev.endTimeMs - Date.now()) / 1000);
        if (rem <= 0) {
          return {
            ...prev,
            status: 'done',
            endTimeMs: null,
            remainingSec: 0,
          };
        }
        if (rem === prev.remainingSec) return prev;
        return { ...prev, remainingSec: rem };
      });
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timer.status, timer.endTimeMs]);

  // Calisthenics root-level countdown tick (survives all tab switches)
  useEffect(() => {
    if (!workoutSession.timerRunning || !workoutSession.endTimeMs) return;

    const tick = () => {
      setWorkoutSession((prev) => {
        if (!prev.timerRunning || !prev.endTimeMs) return prev;
        const rem = Math.ceil((prev.endTimeMs - Date.now()) / 1000);
        if (rem <= 0) {
          return {
            ...prev,
            timerRunning: false,
            endTimeMs: null,
            remainingSec: 0,
          };
        }
        if (rem === prev.remainingSec) return prev;
        return { ...prev, remainingSec: rem };
      });
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [workoutSession.timerRunning, workoutSession.endTimeMs]);

  const start = useCallback(() => {
    setTimer((prev) => {
      const secs = prev.status === 'paused' && prev.remainingSec > 0 ? prev.remainingSec : DEFAULT_DURATION_SEC;
      return {
        ...prev,
        status: 'running',
        remainingSec: secs,
        endTimeMs: Date.now() + secs * 1000,
      };
    });
  }, []);

  const pause = useCallback(() => {
    setTimer((prev) => {
      if (prev.status !== 'running' || !prev.endTimeMs) return prev;
      const rem = Math.max(1, Math.ceil((prev.endTimeMs - Date.now()) / 1000));
      return { ...prev, status: 'paused', endTimeMs: null, remainingSec: rem };
    });
  }, []);

  const reset = useCallback(() => {
    setTimer((prev) => ({
      ...prev,
      status: 'idle',
      endTimeMs: null,
      remainingSec: DEFAULT_DURATION_SEC,
    }));
  }, []);

  const acknowledgeBreakAndRestart = useCallback(() => {
    setTimer((prev) => ({
      status: 'running',
      remainingSec: DEFAULT_DURATION_SEC,
      endTimeMs: Date.now() + DEFAULT_DURATION_SEC * 1000,
      completedCycles: prev.completedCycles + 1,
    }));
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const res = await Notification.requestPermission();
      setNotificationsEnabled(res === 'granted');
    } catch {
      // ignore
    }
  }, []);

  const updateWorkoutSession = useCallback(
    (
      updater:
        | Partial<PersistedCalisthenicsSession>
        | ((prev: PersistedCalisthenicsSession) => PersistedCalisthenicsSession)
    ) => {
      setWorkoutSession((prev) =>
        typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
      );
    },
    []
  );

  const startWorkoutCountdown = useCallback(
    (seconds: number, patch?: Partial<PersistedCalisthenicsSession>) => {
      const safeSec = Math.max(1, Math.round(seconds));
      setWorkoutSession((prev) => ({
        ...prev,
        ...(patch ?? {}),
        remainingSec: safeSec,
        endTimeMs: Date.now() + safeSec * 1000,
        timerRunning: true,
      }));
    },
    []
  );

  const pauseWorkoutCountdown = useCallback(() => {
    setWorkoutSession((prev) => {
      const rem =
        prev.timerRunning && prev.endTimeMs
          ? Math.max(0, Math.ceil((prev.endTimeMs - Date.now()) / 1000))
          : prev.remainingSec;
      return {
        ...prev,
        timerRunning: false,
        endTimeMs: null,
        remainingSec: rem,
      };
    });
  }, []);

  const resumeWorkoutCountdown = useCallback(() => {
    setWorkoutSession((prev) => {
      if (prev.remainingSec <= 0) return prev;
      return {
        ...prev,
        timerRunning: true,
        endTimeMs: Date.now() + prev.remainingSec * 1000,
      };
    });
  }, []);

  const resetWorkoutSession = useCallback((recommendedRounds: 2 | 3 = 2) => {
    setWorkoutSession((prev) => ({
      ...createIdleCalisthenicsSession(recommendedRounds),
      restSeconds: prev.restSeconds,
      plankSecondsPerSet: prev.plankSecondsPerSet,
    }));
  }, []);

  const value = useMemo<TimerContextValue>(
    () => ({
      status: timer.status,
      remainingSec: timer.remainingSec,
      completedCycles: timer.completedCycles,
      notificationsEnabled,
      start,
      pause,
      reset,
      acknowledgeBreakAndRestart,
      requestNotificationPermission,
      workoutSession,
      updateWorkoutSession,
      startWorkoutCountdown,
      pauseWorkoutCountdown,
      resumeWorkoutCountdown,
      resetWorkoutSession,
    }),
    [
      timer.status,
      timer.remainingSec,
      timer.completedCycles,
      notificationsEnabled,
      start,
      pause,
      reset,
      acknowledgeBreakAndRestart,
      requestNotificationPermission,
      workoutSession,
      updateWorkoutSession,
      startWorkoutCountdown,
      pauseWorkoutCountdown,
      resumeWorkoutCountdown,
      resetWorkoutSession,
    ]
  );

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useMicroBreakTimer(): TimerContextValue {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useMicroBreakTimer must be used inside TimerProvider');
  return ctx;
}
