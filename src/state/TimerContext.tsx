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
import { playGentleChime, sendMicroBreakNotification } from '../utils/sound';

const TIMER_STORAGE_KEY = 'gymday_microbreak_v1';
const DEFAULT_DURATION_SEC = 60 * 60;

export type MicroBreakStatus = 'idle' | 'running' | 'paused' | 'done';

interface PersistedTimer {
  status: MicroBreakStatus;
  endTimeMs: number | null;
  remainingSec: number;
  completedCycles: number;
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

export function TimerProvider({ children }: { children: ReactNode }) {
  const [timer, setTimer] = useState<PersistedTimer>(() => loadPersistedTimer());
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission === 'granted'
      : false
  );
  const alertedRef = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timer));
    } catch {
      // ignore
    }
  }, [timer]);

  useEffect(() => {
    if (timer.status !== 'running' || !timer.endTimeMs) return;
    alertedRef.current = false;

    const tick = () => {
      setTimer((prev) => {
        if (prev.status !== 'running' || !prev.endTimeMs) return prev;
        const rem = Math.ceil((prev.endTimeMs - Date.now()) / 1000);
        if (rem <= 0) {
          if (!alertedRef.current) {
            alertedRef.current = true;
            playGentleChime();
            void sendMicroBreakNotification(
              'Đã đủ 60 phút ngồi máy — Đứng dậy 2 phút!',
              'Đi lấy 250ml nước, duỗi thẳng chân, xoay cổ chân 10 vòng để bảo vệ khớp gối.'
            );
          }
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
    ]
  );

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useMicroBreakTimer(): TimerContextValue {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useMicroBreakTimer must be used inside TimerProvider');
  return ctx;
}
