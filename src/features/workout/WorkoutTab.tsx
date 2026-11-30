import { ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { SectionCard } from '../../components/SectionCard';
import { FORBIDDEN_EXERCISES } from '../../data/activities';
import { useApp } from '../../state/AppContext';
import { ActivityLibrary } from './ActivityLibrary';
import { CalisthenicsRunner } from './CalisthenicsRunner';
import { SleepGuide } from './SleepGuide';

export function WorkoutTab() {
  const { state, metrics } = useApp();
  const mustPinKneeWarning = state.profile.kneeSensitivity || metrics.currentBmi >= 30;
  const [expandedWarning, setExpandedWarning] = useState(true);

  return (
    <div className="space-y-5">
      {/* Prominent Red Knee-Safety Warning Box */}
      <SectionCard
        tone="danger"
        title="Cảnh Báo Đỏ — Bảo Vệ Tuyệt Đối Khớp Gối & Sức Khỏe"
        subtitle={
          mustPinKneeWarning
            ? `Đang khóa an toàn (BMI ${metrics.currentBmi.toFixed(1)} · Nhạy cảm khớp gối) — TUYỆT ĐỐI TRÁNH các bài gây sốc khớp bên dưới`
            : 'Các động tác cường độ va đập cao nên thận trọng khi mới bắt đầu'
        }
        action={
          !mustPinKneeWarning && (
            <button
              type="button"
              onClick={() => setExpandedWarning((v) => !v)}
              className="rounded-lg border border-[#FECACA] px-2.5 py-1 text-xs font-semibold text-[#991B1B]"
            >
              {expandedWarning ? 'Thu gọn' : 'Mở xem'}
            </button>
          )
        }
      >
        {(mustPinKneeWarning || expandedWarning) && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {FORBIDDEN_EXERCISES.map((ex) => (
                <div
                  key={ex.name}
                  className="rounded-xl border border-[#FECACA] bg-white/90 p-3 text-xs dark:border-[#5C2024] dark:bg-[#1E1012]"
                >
                  <div className="flex items-center gap-1.5 font-bold text-[#B91C1C] dark:text-[#FCA5A5]">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                    <span>KHÔNG: {ex.name}</span>
                  </div>
                  <p className="mt-1 text-[#6B2121] dark:text-[#E5B4B4]">{ex.reason}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-[#B91C1C] px-3.5 py-2.5 text-xs font-semibold text-white dark:bg-[#7F1D1D]">
              Nguyên tắc vàng: DỪNG NGAY LẬP TỨC nếu thấy đau nhói bên trong khớp gối (phân biệt rõ với cảm giác mỏi cơ đùi bình thường). Khi nhói, chuyển hoàn toàn sang các bài Tải gối = 0.
            </div>
          </div>
        )}
      </SectionCard>

      {/* Guided 15-min Low-Impact Calisthenics Runner */}
      <CalisthenicsRunner />

      {/* Inclusive Multi-Discipline Safe Activity Library + Custom Logger + History */}
      <ActivityLibrary />

      {/* 4-Step Sleep Progression & Headache Tips */}
      <SleepGuide />
    </div>
  );
}
