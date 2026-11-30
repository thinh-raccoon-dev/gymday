import type { AppState, KneeFeeling } from './types';

export type RunnerPhase = 'setup' | 'warmup' | 'exercise' | 'rest' | 'cooldown' | 'complete';

export interface PersistedCalisthenicsSession {
  phase: RunnerPhase;
  targetRounds: 2 | 3;
  restSeconds: number;
  plankSecondsPerSet: number;
  currentRound: number;
  exerciseIdx: number;
  currentReps: number;
  totalPushups: number;
  totalSitToStand: number;
  totalPlankSec: number;
  kneeFeeling: KneeFeeling;
  sessionNote: string;
  timerRunning: boolean;
  endTimeMs: number | null;
  remainingSec: number;
  startedAtMs: number | null;
}

export function serializeCalisthenicsSession(session: PersistedCalisthenicsSession): string {
  return JSON.stringify(session);
}

export function loadCalisthenicsSessionFromJson(
  raw: string | null,
  nowMs: number = Date.now()
): PersistedCalisthenicsSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedCalisthenicsSession>;
    if (!parsed || typeof parsed !== 'object') return null;
    const validPhases: RunnerPhase[] = ['setup', 'warmup', 'exercise', 'rest', 'cooldown', 'complete'];
    if (!parsed.phase || !validPhases.includes(parsed.phase)) return null;

    let remainingSec =
      typeof parsed.remainingSec === 'number' && Number.isFinite(parsed.remainingSec)
        ? Math.max(0, Math.round(parsed.remainingSec))
        : 0;
    let timerRunning = Boolean(parsed.timerRunning);
    let endTimeMs =
      typeof parsed.endTimeMs === 'number' && Number.isFinite(parsed.endTimeMs)
        ? parsed.endTimeMs
        : null;

    if (timerRunning && endTimeMs !== null) {
      const rem = Math.ceil((endTimeMs - nowMs) / 1000);
      if (rem <= 0) {
        remainingSec = 0;
        timerRunning = false;
        endTimeMs = null;
      } else {
        remainingSec = rem;
      }
    }

    return {
      phase: parsed.phase,
      targetRounds: parsed.targetRounds === 3 ? 3 : 2,
      restSeconds:
        typeof parsed.restSeconds === 'number' && Number.isFinite(parsed.restSeconds)
          ? Math.max(15, Math.min(180, Math.round(parsed.restSeconds)))
          : 50,
      plankSecondsPerSet:
        typeof parsed.plankSecondsPerSet === 'number' && Number.isFinite(parsed.plankSecondsPerSet)
          ? Math.max(10, Math.min(120, Math.round(parsed.plankSecondsPerSet)))
          : 25,
      currentRound:
        typeof parsed.currentRound === 'number' && Number.isFinite(parsed.currentRound)
          ? Math.max(1, Math.min(3, Math.round(parsed.currentRound)))
          : 1,
      exerciseIdx:
        typeof parsed.exerciseIdx === 'number' && Number.isFinite(parsed.exerciseIdx)
          ? Math.max(0, Math.min(4, Math.round(parsed.exerciseIdx)))
          : 0,
      currentReps:
        typeof parsed.currentReps === 'number' && Number.isFinite(parsed.currentReps)
          ? Math.max(1, Math.min(50, Math.round(parsed.currentReps)))
          : 12,
      totalPushups:
        typeof parsed.totalPushups === 'number' && Number.isFinite(parsed.totalPushups)
          ? Math.max(0, Math.round(parsed.totalPushups))
          : 0,
      totalSitToStand:
        typeof parsed.totalSitToStand === 'number' && Number.isFinite(parsed.totalSitToStand)
          ? Math.max(0, Math.round(parsed.totalSitToStand))
          : 0,
      totalPlankSec:
        typeof parsed.totalPlankSec === 'number' && Number.isFinite(parsed.totalPlankSec)
          ? Math.max(0, Math.round(parsed.totalPlankSec))
          : 0,
      kneeFeeling:
        parsed.kneeFeeling === 'mild_fatigue' || parsed.kneeFeeling === 'sharp_pain'
          ? parsed.kneeFeeling
          : 'ok',
      sessionNote: typeof parsed.sessionNote === 'string' ? parsed.sessionNote : '',
      timerRunning,
      endTimeMs,
      remainingSec,
      startedAtMs:
        typeof parsed.startedAtMs === 'number' && Number.isFinite(parsed.startedAtMs)
          ? parsed.startedAtMs
          : null,
    };
  } catch {
    return null;
  }
}

export function clampNumericDraft(
  raw: string,
  min: number,
  max: number,
  fallback: number,
  integer = true
): number {
  const trimmed = raw.trim().replace(',', '.');
  if (!trimmed) return fallback;
  const num = Number(trimmed);
  if (!Number.isFinite(num)) return fallback;
  const clamped = Math.min(max, Math.max(min, num));
  return integer ? Math.round(clamped) : Math.round(clamped * 10) / 10;
}

export function parseOptionalWaistInput(
  raw: string,
  existingWeightKg: number | undefined
): { ok: true; value: number | undefined } | { ok: false; error: string } {
  if (existingWeightKg === undefined) {
    return { ok: false, error: 'Vui lòng nhập cân nặng thực tế trước khi nhập vòng bụng.' };
  }
  const trimmed = raw.trim().replace(',', '.');
  if (!trimmed) {
    return { ok: true, value: undefined };
  }
  const val = Number(trimmed);
  if (!Number.isFinite(val) || val < 40 || val > 220) {
    return { ok: false, error: 'Vòng bụng hợp lệ nằm trong khoảng 40 – 220 cm.' };
  }
  return { ok: true, value: Math.round(val * 10) / 10 };
}

export function removeWorkoutFromState(prev: AppState, workoutId: string): AppState {
  const target = prev.workoutLogs.find((w) => w.id === workoutId);
  if (!target) return prev;

  const remainingWorkouts = prev.workoutLogs.filter((w) => w.id !== workoutId);
  const log = prev.dailyLogs[target.date];
  if (!log) {
    return { ...prev, workoutLogs: remainingWorkouts };
  }

  const nextMinutes = Math.max(0, log.exerciseMinutes - target.durationMin);
  const nextHabit4 =
    nextMinutes < 15 && log.habitOverrides?.walkOrWorkout !== false
      ? false
      : log.habits.walkOrWorkout;

  return {
    ...prev,
    workoutLogs: remainingWorkouts,
    dailyLogs: {
      ...prev.dailyLogs,
      [target.date]: {
        ...log,
        exerciseMinutes: nextMinutes,
        habits: {
          ...log.habits,
          walkOrWorkout: nextHabit4,
        },
        updatedAt: new Date().toISOString(),
      },
    },
  };
}
