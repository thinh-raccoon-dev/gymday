import {
  CheckCircle2,
  Dumbbell,
  FastForward,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  Timer,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SectionCard } from '../../components/SectionCard';
import { CALISTHENICS_CIRCUIT } from '../../data/activities';
import { getDayContext } from '../../domain/timeline';
import type { KneeFeeling } from '../../domain/types';
import { useApp } from '../../state/AppContext';
import { playGentleChime } from '../../utils/sound';

type RunnerPhase = 'setup' | 'warmup' | 'exercise' | 'rest' | 'cooldown' | 'complete';

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CalisthenicsRunner() {
  const { state, selectedDate, addWorkoutLog } = useApp();
  const dayCtx = getDayContext(selectedDate, state.campaign);

  const [targetRounds, setTargetRounds] = useState<2 | 3>(dayCtx.recommendedRounds);
  const [restSeconds, setRestSeconds] = useState<number>(50);
  const [plankSecondsPerSet, setPlankSecondsPerSet] = useState<number>(25);

  const [phase, setPhase] = useState<RunnerPhase>('setup');
  const [currentRound, setCurrentRound] = useState(1);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [currentReps, setCurrentReps] = useState(12);

  // Totals accumulated during session
  const [totalPushups, setTotalPushups] = useState(0);
  const [totalSitToStand, setTotalSitToStand] = useState(0);
  const [totalPlankSec, setTotalPlankSec] = useState(0);
  const [kneeFeeling, setKneeFeeling] = useState<KneeFeeling>('ok');
  const [sessionNote, setSessionNote] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);

  // Timestamp-based countdown for warmup, plank, rest, cooldown
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const endTimeRef = useRef<number | null>(null);
  const startClockRef = useRef<number | null>(null);

  const currentExercise = CALISTHENICS_CIRCUIT[exerciseIdx];

  const startCountdown = (seconds: number) => {
    setTimerSec(seconds);
    endTimeRef.current = Date.now() + seconds * 1000;
    setTimerRunning(true);
  };

  const pauseCountdown = () => {
    if (endTimeRef.current) {
      const rem = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setTimerSec(rem);
    }
    endTimeRef.current = null;
    setTimerRunning(false);
  };

  const resumeCountdown = () => {
    if (timerSec <= 0) return;
    endTimeRef.current = Date.now() + timerSec * 1000;
    setTimerRunning(true);
  };

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      if (!endTimeRef.current) return;
      const rem = Math.ceil((endTimeRef.current - Date.now()) / 1000);
      if (rem <= 0) {
        setTimerSec(0);
        setTimerRunning(false);
        endTimeRef.current = null;
        playGentleChime();
      } else {
        setTimerSec(rem);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const beginSession = () => {
    setSavedFeedback(false);
    setCurrentRound(1);
    setExerciseIdx(0);
    setTotalPushups(0);
    setTotalSitToStand(0);
    setTotalPlankSec(0);
    setKneeFeeling('ok');
    setSessionNote('');
    startClockRef.current = Date.now();
    setPhase('warmup');
    startCountdown(180); // 3m warmup
  };

  const enterExercise = (roundNum: number, idx: number) => {
    const ex = CALISTHENICS_CIRCUIT[idx];
    setCurrentRound(roundNum);
    setExerciseIdx(idx);
    setPhase('exercise');
    if (ex.mode === 'timer') {
      startCountdown(plankSecondsPerSet);
    } else {
      setTimerRunning(false);
      endTimeRef.current = null;
      setCurrentReps(ex.defaultReps ?? 12);
    }
  };

  const finishCurrentExercise = () => {
    const ex = CALISTHENICS_CIRCUIT[exerciseIdx];
    if (ex.trackField === 'pushupReps') {
      setTotalPushups((p) => p + currentReps);
    } else if (ex.trackField === 'sitToStandReps') {
      setTotalSitToStand((p) => p + currentReps);
    } else if (ex.trackField === 'plankSeconds') {
      const elapsedPlank = Math.max(5, plankSecondsPerSet - timerSec);
      setTotalPlankSec((p) => p + (timerSec === 0 ? plankSecondsPerSet : elapsedPlank));
    }

    const isLastExInRound = exerciseIdx === CALISTHENICS_CIRCUIT.length - 1;
    const isLastRound = currentRound >= targetRounds;

    if (isLastExInRound && isLastRound) {
      setPhase('cooldown');
      startCountdown(120); // 2m cooldown
      return;
    }

    setPhase('rest');
    startCountdown(restSeconds);
  };

  const advanceAfterRest = () => {
    const isLastExInRound = exerciseIdx === CALISTHENICS_CIRCUIT.length - 1;
    if (isLastExInRound) {
      enterExercise(currentRound + 1, 0);
    } else {
      enterExercise(currentRound, exerciseIdx + 1);
    }
  };

  const handleSaveWorkout = () => {
    const elapsedMin = startClockRef.current
      ? Math.max(10, Math.min(45, Math.round((Date.now() - startClockRef.current) / 60000)))
      : 15;
    addWorkoutLog({
      date: selectedDate,
      title: `Calisthenics Hạ Cấp Độ (${targetRounds} vòng)`,
      category: 'calisthenics',
      durationMin: Math.max(15, elapsedMin),
      rounds: targetRounds,
      pushupReps: totalPushups || undefined,
      sitToStandReps: totalSitToStand || undefined,
      plankSeconds: totalPlankSec || undefined,
      kneeFeeling,
      note: sessionNote.trim() || undefined,
    });
    setSavedFeedback(true);
    setPhase('setup');
  };

  return (
    <SectionCard
      title="Chế Độ Tập Calisthenics Hạ Cấp Độ 15 Phút (Có Đồng Hồ Dẫn Đường)"
      subtitle={`Khởi động 3p → Mạch 5 bài êm khớp (${targetRounds} vòng, nghỉ ${restSeconds}s) → Giãn cơ 2p`}
      tone="emerald"
      action={
        phase !== 'setup' && (
          <button
            type="button"
            onClick={() => {
              pauseCountdown();
              setPhase('setup');
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-[#B7DFCE] bg-white px-3 py-1.5 text-xs font-semibold text-[#135D43] dark:border-[#24513F] dark:bg-[#132920] dark:text-[#6EE7B7]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Thoát buổi tập
          </button>
        )
      }
    >
      {savedFeedback && (
        <div className="mb-3 flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-[#135D43] dark:bg-[#12261E] dark:text-[#6EE7B7]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Đã lưu kết quả buổi tập vào nhật ký và tự động đồng bộ phút vận động + Thói quen 4 cho ngày đang chọn!
        </div>
      )}

      {phase === 'setup' && (
        <div className="space-y-4">
          {/* Config pills */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl bg-white/90 p-4 dark:bg-[#12221B] sm:grid-cols-3">
            <div>
              <span className="block text-xs font-medium text-[#51635B] dark:text-[#94AAA0]">
                Số vòng (Gợi ý giai đoạn: {dayCtx.recommendedRounds} vòng)
              </span>
              <div className="mt-1.5 flex gap-1.5">
                {([2, 3] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setTargetRounds(r)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                      targetRounds === r
                        ? 'bg-[#135D43] text-white dark:bg-[#2BB682] dark:text-[#082218]'
                        : 'bg-[#EEF3F0] text-[#394A43] dark:bg-[#1B2D25] dark:text-[#BFD1C9]'
                    }`}
                  >
                    {r} vòng {r === 2 ? '(Tuần 1–4)' : '(Tuần 5+)'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#51635B] dark:text-[#94AAA0]">
                Nghỉ giữa bài
              </span>
              <div className="mt-1.5 flex gap-1.5">
                {[45, 50, 60].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRestSeconds(s)}
                    className={`tabular-nums rounded-xl px-3 py-2 text-xs font-bold ${
                      restSeconds === s
                        ? 'bg-[#135D43] text-white dark:bg-[#2BB682] dark:text-[#082218]'
                        : 'bg-[#EEF3F0] text-[#394A43] dark:bg-[#1B2D25] dark:text-[#BFD1C9]'
                    }`}
                  >
                    {s}s
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#51635B] dark:text-[#94AAA0]">
                Giây Plank nghiêng
              </span>
              <div className="mt-1.5 flex gap-1.5">
                {[20, 25, 30].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPlankSecondsPerSet(s)}
                    className={`tabular-nums rounded-xl px-3 py-2 text-xs font-bold ${
                      plankSecondsPerSet === s
                        ? 'bg-[#135D43] text-white dark:bg-[#2BB682] dark:text-[#082218]'
                        : 'bg-[#EEF3F0] text-[#394A43] dark:bg-[#1B2D25] dark:text-[#BFD1C9]'
                    }`}
                  >
                    {s}s
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5 Exercises Preview */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {CALISTHENICS_CIRCUIT.map((ex) => (
              <div
                key={ex.id}
                className="rounded-xl border border-[#C5E2D4] bg-white/85 p-3 text-xs dark:border-[#1E4738] dark:bg-[#12221B]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#135D43] dark:text-[#34D399]">Bài {ex.order}</span>
                  <span className="rounded-full bg-[#EEF7F3] px-2 py-0.5 text-[10px] font-semibold text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]">
                    {ex.kneeLoad}
                  </span>
                </div>
                <div className="mt-1.5 font-bold text-[#14221C] dark:text-[#ECF3EF]">{ex.name}</div>
                <div className="mt-1 text-[11px] text-[#51635B] dark:text-[#94AAA0]">
                  {ex.mode === 'timer' ? `${plankSecondsPerSet} giây · thở đều` : ex.targetReps}
                </div>
                {ex.week5Upgrade && (
                  <div className="mt-1 text-[10px] font-medium text-[#936112] dark:text-[#F0BA49]">
                    {ex.week5Upgrade}
                  </div>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={beginSession}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#135D43] px-5 py-3.5 text-sm font-bold text-white shadow-xs hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218] sm:w-auto"
          >
            <Play className="h-4 w-4 fill-current" />
            Bắt đầu tập 15 phút ngay
          </button>
        </div>
      )}

      {/* WARMUP OR COOLDOWN STAGE */}
      {(phase === 'warmup' || phase === 'cooldown') && (
        <div className="rounded-2xl bg-white p-5 text-center dark:bg-[#12221B]">
          <span className="rounded-full bg-[#FEF9EA] px-3 py-1 text-xs font-bold text-[#936112] dark:bg-[#2B2312] dark:text-[#F8D98A]">
            {phase === 'warmup' ? 'Giai đoạn 1 — Khởi động khớp (3 phút)' : 'Giai đoạn 3 — Giãn cơ hồi phục (2 phút)'}
          </span>
          <div className="mt-4 tabular-nums text-5xl font-bold text-[#135D43] dark:text-[#34D399]">
            {formatSec(timerSec)}
          </div>
          <p className="mx-auto mt-3 max-w-md text-xs text-[#51635B] dark:text-[#94AAA0]">
            {phase === 'warmup'
              ? 'Xoay nhẹ cổ tay, khớp vai, hông, cổ chân và đi bộ nâng gối nhẹ tại chỗ (không bật nhảy) để làm ấm dịch khớp.'
              : 'Giãn ngực áp khung cửa 30s, duỗi nhẹ cơ đùi sau và hít thở sâu 4-7-8 giúp hạ nhịp tim êm ái.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {timerRunning ? (
              <button
                type="button"
                onClick={pauseCountdown}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE7E2] px-4 py-2 text-xs font-semibold dark:border-[#263C33]"
              >
                <Pause className="h-4 w-4" /> Tạm dừng
              </button>
            ) : (
              <button
                type="button"
                onClick={resumeCountdown}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE7E2] px-4 py-2 text-xs font-semibold dark:border-[#263C33]"
              >
                <Play className="h-4 w-4" /> Tiếp tục
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                pauseCountdown();
                if (phase === 'warmup') enterExercise(1, 0);
                else setPhase('complete');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-5 py-2 text-xs font-bold text-white dark:bg-[#2BB682] dark:text-[#082218]"
            >
              <FastForward className="h-4 w-4" />
              {phase === 'warmup' ? 'Vào bài tập 1 ngay' : 'Hoàn thành & Lưu kết quả'}
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE EXERCISE STAGE */}
      {phase === 'exercise' && currentExercise && (
        <div className="rounded-2xl bg-white p-5 dark:bg-[#12221B]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[#135D43] px-3 py-1 text-xs font-bold text-white dark:bg-[#2BB682] dark:text-[#082218]">
              Vòng {currentRound}/{targetRounds} · Bài {exerciseIdx + 1}/5
            </span>
            <span className="rounded-full bg-[#EEF7F3] px-3 py-1 text-xs font-semibold text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]">
              {currentExercise.kneeLoad}
            </span>
          </div>

          <h3 className="mt-3 text-xl font-bold">{currentExercise.name}</h3>
          <p className="mt-1.5 text-sm text-[#394A43] dark:text-[#C5D6CE]">{currentExercise.cue}</p>

          {currentExercise.safetyNote && (
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B] dark:bg-[#2A1315] dark:text-[#FCA5A5]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{currentExercise.safetyNote}</span>
            </div>
          )}

          {currentExercise.mode === 'timer' ? (
            <div className="mt-5 text-center">
              <div className="tabular-nums text-5xl font-bold text-[#135D43] dark:text-[#34D399]">
                {formatSec(timerSec)}
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {timerRunning ? (
                  <button
                    type="button"
                    onClick={pauseCountdown}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE7E2] px-4 py-2.5 text-xs font-semibold dark:border-[#263C33]"
                  >
                    <Pause className="h-4 w-4" /> Tạm dừng
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resumeCountdown}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE7E2] px-4 py-2.5 text-xs font-semibold dark:border-[#263C33]"
                  >
                    <Play className="h-4 w-4" /> Tiếp tục
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    pauseCountdown();
                    finishCurrentExercise();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-5 py-2.5 text-xs font-bold text-white dark:bg-[#2BB682] dark:text-[#082218]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Hoàn thành Plank → Tiếp
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded-2xl bg-[#F4F7F5] p-4 dark:bg-[#172821] sm:flex-row">
              <div>
                <div className="text-xs font-medium text-[#51635B] dark:text-[#94AAA0]">
                  Số lần (Rep) thực hiện hiệp này (Gợi ý: {currentExercise.targetReps})
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setCurrentReps((r) => Math.max(1, r - 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DFE7E2] bg-white dark:border-[#263C33] dark:bg-[#121E19]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="tabular-nums min-w-[3.5rem] text-center text-2xl font-bold">
                    {currentReps}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentReps((r) => Math.min(50, r + 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DFE7E2] bg-white dark:border-[#263C33] dark:bg-[#121E19]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={finishCurrentExercise}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#135D43] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218] sm:w-auto"
              >
                <CheckCircle2 className="h-4 w-4" />
                Xong hiệp → Nghỉ {restSeconds}s
              </button>
            </div>
          )}
        </div>
      )}

      {/* REST STAGE */}
      {phase === 'rest' && (
        <div className="rounded-2xl bg-white p-5 text-center dark:bg-[#12221B]">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF7F3] px-3 py-1 text-xs font-bold text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]">
            <Timer className="h-3.5 w-3.5" />
            Nghỉ hồi nhịp thở (45–60s)
          </div>
          <div className="mt-4 tabular-nums text-5xl font-bold text-[#B97D19] dark:text-[#F0BA49]">
            {formatSec(timerSec)}
          </div>
          <p className="mt-2 text-xs text-[#51635B] dark:text-[#94AAA0]">
            Nhấp 1 ngụm nước nhỏ, thả lỏng vai · Chuẩn bị bài tiếp theo:{' '}
            <strong>
              {
                CALISTHENICS_CIRCUIT[
                  exerciseIdx === CALISTHENICS_CIRCUIT.length - 1 ? 0 : exerciseIdx + 1
                ].name
              }
            </strong>
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => startCountdown(timerSec + 15)}
              className="rounded-xl border border-[#DFE7E2] px-3.5 py-2 text-xs font-semibold dark:border-[#263C33]"
            >
              +15 giây nghỉ
            </button>
            <button
              type="button"
              onClick={() => {
                pauseCountdown();
                advanceAfterRest();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-5 py-2 text-xs font-bold text-white dark:bg-[#2BB682] dark:text-[#082218]"
            >
              <FastForward className="h-4 w-4" />
              {timerSec === 0 ? 'Vào bài tiếp theo!' : 'Bỏ qua nghỉ → Tập tiếp'}
            </button>
          </div>
        </div>
      )}

      {/* COMPLETE & SAVE STAGE */}
      {phase === 'complete' && (
        <div className="space-y-4 rounded-2xl bg-white p-5 dark:bg-[#12221B]">
          <div className="flex items-center gap-2 text-base font-bold text-[#135D43] dark:text-[#34D399]">
            <Dumbbell className="h-5 w-5" />
            <span>Xuất sắc! Lưu kết quả buổi tập 15 phút</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-[#F4F7F5] p-3 dark:bg-[#172821]">
              <div className="text-[11px] text-[#51635B] dark:text-[#94AAA0]">Tổng chống đẩy</div>
              <div className="tabular-nums mt-1 text-lg font-bold">{totalPushups} lần</div>
            </div>
            <div className="rounded-xl bg-[#F4F7F5] p-3 dark:bg-[#172821]">
              <div className="text-[11px] text-[#51635B] dark:text-[#94AAA0]">Tổng ngồi-đứng</div>
              <div className="tabular-nums mt-1 text-lg font-bold">{totalSitToStand} lần</div>
            </div>
            <div className="rounded-xl bg-[#F4F7F5] p-3 dark:bg-[#172821]">
              <div className="text-[11px] text-[#51635B] dark:text-[#94AAA0]">Tổng Plank</div>
              <div className="tabular-nums mt-1 text-lg font-bold">{totalPlankSec} giây</div>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold">Cảm giác khớp gối sau buổi tập</span>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'ok' as const, label: 'Ổn, rất êm' },
                { key: 'mild_fatigue' as const, label: 'Hơi mỏi nhẹ' },
                { key: 'sharp_pain' as const, label: 'Nhói khớp gối (cần cảnh báo)' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setKneeFeeling(opt.key)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                    kneeFeeling === opt.key
                      ? opt.key === 'sharp_pain'
                        ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                        : 'border-[#135D43] bg-[#135D43] text-white'
                      : 'border-[#DFE7E2] bg-white text-[#51635B] dark:border-[#263C33] dark:bg-[#15221C] dark:text-[#94AAA0]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            placeholder="Ghi chú ngắn (VD: Đã chuyển sang chống đẩy mép bàn chắc chắn)..."
            value={sessionNote}
            onChange={(e) => setSessionNote(e.target.value)}
            className="w-full rounded-xl border border-[#DFE7E2] bg-white px-3.5 py-2.5 text-sm dark:border-[#263C33] dark:bg-[#15221C]"
          />

          <button
            type="button"
            onClick={handleSaveWorkout}
            className="inline-flex items-center gap-2 rounded-xl bg-[#135D43] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
          >
            <CheckCircle2 className="h-4 w-4" />
            Lưu buổi tập & Đồng bộ Tab Hôm Nay
          </button>
        </div>
      )}
    </SectionCard>
  );
}
