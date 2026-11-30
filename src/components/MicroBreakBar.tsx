import { Dumbbell, Pause, Play, RotateCcw, Sparkles, Timer } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { useMicroBreakTimer } from '../state/TimerContext';

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function MicroBreakBar() {
  const { activeTab, setActiveTab } = useApp();
  const {
    status,
    remainingSec,
    start,
    pause,
    reset,
    acknowledgeBreakAndRestart,
    workoutSession,
  } = useMicroBreakTimer();

  const showWorkoutPill = workoutSession.phase !== 'setup' && activeTab !== 'workout';
  const showMicroBreak = status !== 'idle';

  if (!showMicroBreak && !showWorkoutPill) return null;

  return (
    <div className="fixed bottom-[76px] right-3 z-40 flex flex-col items-end gap-2 lg:bottom-6 lg:right-6">
      {showWorkoutPill && (
        <button
          type="button"
          onClick={() => setActiveTab('workout')}
          className="inline-flex items-center gap-2 rounded-full border border-[#135D43] bg-[#135D43] px-3.5 py-2 text-xs font-bold text-white shadow-md hover:bg-[#0F4834] dark:border-[#34D399] dark:bg-[#196D4E]"
        >
          <Dumbbell className="h-3.5 w-3.5 text-[#F0BA49]" />
          <span>
            Đang tập Calisthenics (V{workoutSession.currentRound}/{workoutSession.targetRounds})
          </span>
          {workoutSession.remainingSec > 0 && (
            <span className="tabular-nums rounded-full bg-black/20 px-2 py-0.5 text-[11px]">
              {formatClock(workoutSession.remainingSec)}
            </span>
          )}
        </button>
      )}

      {status === 'done' && (
        <div
          role="alert"
          className="w-[min(calc(100vw-1.5rem),26rem)] rounded-2xl border border-[#D49424] bg-[#FEF9EA] p-4 shadow-lg dark:border-[#936112] dark:bg-[#231D10]"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D49424] text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#664106] dark:text-[#F8D98A]">
                Đã đủ 60 phút ngồi máy — Đứng dậy 2 phút nhé!
              </p>
              <ul className="mt-1.5 space-y-1 text-xs text-[#734E0E] dark:text-[#E7CA7F]">
                <li>• Đi lấy thêm 250ml nước lọc</li>
                <li>• Duỗi thẳng 2 chân, xoay cổ chân 10 vòng mỗi bên</li>
                <li>• Thả lỏng vai gáy & nhìn xa 20 giây giảm đau đầu</li>
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={acknowledgeBreakAndRestart}
                  className="rounded-xl bg-[#135D43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
                >
                  Đã đứng dậy 2p — Chạy 60p tiếp
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-xl border border-[#DFC075] px-3 py-2 text-xs font-medium text-[#734E0E] hover:bg-[#FCEEC8] dark:border-[#5D4A1D] dark:text-[#E7CA7F] dark:hover:bg-[#322814]"
                >
                  Tắt bộ đếm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {(status === 'running' || status === 'paused') && (
        <div className="flex items-center gap-2.5 rounded-full border border-[#C5E2D4] bg-white/95 px-3.5 py-2 shadow-md backdrop-blur dark:border-[#214839] dark:bg-[#121E19]/95">
          <Timer className="h-4 w-4 text-[#135D43] dark:text-[#34D399]" />
          <div className="leading-tight">
            <span className="block text-[11px] text-[#51635B] dark:text-[#94AAA0]">Micro-break</span>
            <span className="tabular-nums text-sm font-semibold text-[#14221C] dark:text-[#ECF3EF]">
              {formatClock(remainingSec)}
            </span>
          </div>
          {status === 'running' ? (
            <button
              type="button"
              onClick={pause}
              aria-label="Tạm dừng Micro-break"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF7F3] text-[#135D43] hover:bg-[#D5ECE2] dark:bg-[#183329] dark:text-[#34D399]"
            >
              <Pause className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={start}
              aria-label="Tiếp tục Micro-break"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#135D43] text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={reset}
            aria-label="Đặt lại Micro-break"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#51635B] hover:bg-[#EEF7F3] dark:text-[#94AAA0] dark:hover:bg-[#1A2D25]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
