import { addDays, diffDays, formatVnd } from './dateUtils';
import type { ComputedMetrics } from './formulas';
import { buildPhases, scoreDailyLog } from './timeline';
import type { AppState, DateKey } from './types';

export interface WeeklyDiagnosis {
  date: DateKey;
  deltaKg: number | null;
  weeklyRateKg: number | null;
  passDays: number;
  windowDays: number;
  severity: 'good' | 'info' | 'warn' | 'danger';
  title: string;
  advice: string;
  skippedEvaluation?: boolean;
}

export interface HealthAlert {
  id: string;
  severity: 'info' | 'warn' | 'danger';
  category: 'knee' | 'headache' | 'bp' | 'discipline' | 'budget';
  title: string;
  detail: string;
  actionTab?: 'dashboard' | 'progress' | 'meals' | 'grocery' | 'workout';
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function countPassDaysInWindow(
  state: AppState,
  fromExclusive: DateKey,
  toInclusive: DateKey
): { passDays: number; windowDays: number } {
  const rawSpan = Math.max(1, diffDays(fromExclusive, toInclusive));
  const effectiveSpan = Math.min(7, rawSpan);
  const start = addDays(toInclusive, -(effectiveSpan - 1));
  let passDays = 0;
  for (let i = 0; i < effectiveSpan; i++) {
    const key = addDays(start, i);
    if (scoreDailyLog(state.dailyLogs[key]).status === 'pass') {
      passDays += 1;
    }
  }
  return { passDays, windowDays: effectiveSpan };
}

export function diagnoseWeeklyWeighIns(
  state: AppState,
  metrics: ComputedMetrics
): WeeklyDiagnosis[] {
  const sorted = [...state.weighIns].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length === 0) return [];

  const phases = buildPhases(state.campaign);
  const maintenanceStart = phases[3].startDate;

  const results: WeeklyDiagnosis[] = [];
  let lastEvaluated: { date: DateKey; weightKg: number; wasHighComplianceFlat: boolean } | null = null;

  for (let i = 0; i < sorted.length; i++) {
    const entry = sorted[i];

    if (i === 0) {
      results.push({
        date: entry.date,
        deltaKg: null,
        weeklyRateKg: null,
        passDays: 0,
        windowDays: 0,
        severity: 'info',
        title: 'Mốc khởi điểm',
        advice: 'Đã ghi nhận cân nặng ban đầu làm chuẩn so sánh cho các tuần tiếp theo.',
      });
      lastEvaluated = { date: entry.date, weightKg: entry.weightKg, wasHighComplianceFlat: false };
      continue;
    }

    const daysBetween = diffDays(lastEvaluated!.date, entry.date);
    const deltaKg = round1(entry.weightKg - lastEvaluated!.weightKg);

    // Filter out noisy <5-day mid-week weigh-ins from weekly rate diagnosis
    if (daysBetween < 5) {
      results.push({
        date: entry.date,
        deltaKg,
        weeklyRateKg: null,
        passDays: 0,
        windowDays: daysBetween,
        severity: 'info',
        title: 'Đo tham khảo giữa tuần',
        advice: 'Đo tham khảo giữa tuần — chờ đủ ≥ 5 ngày giữa 2 lần cân để đánh giá xu hướng chính xác (tránh nhiễu cân nước).',
        skippedEvaluation: true,
      });
      continue;
    }

    const weeksElapsed = daysBetween / 7;
    const weeklyRateKg = round1(deltaKg / weeksElapsed); // negative = weight loss
    const weeklyLossKg = -weeklyRateKg;
    const { passDays, windowDays } = countPassDaysInWindow(state, lastEvaluated!.date, entry.date);
    const passRatio = passDays / Math.max(1, windowDays);
    const isLowCompliance = windowDays >= 7 ? passDays < 4 : passRatio < 0.57;
    const isHighCompliance = windowDays >= 7 ? passDays >= 5 : passRatio >= 0.7;
    const isMaintenance = entry.date >= maintenanceStart;
    const daysSinceCampaignStart = diffDays(state.campaign.startDate, entry.date);
    const isFromWeek2Onwards = daysSinceCampaignStart >= 10;

    let severity: WeeklyDiagnosis['severity'] = 'info';
    let title = '';
    let advice = '';
    const isCurrentFlat = deltaKg >= -0.1;

    // Rule 1: Maintenance phase (Phase 4 / Pre-Tet -> Mung 1)
    if (isMaintenance) {
      if (deltaKg <= 0.5) {
        severity = 'good';
        title = 'Giữ cân xuất sắc';
        advice = 'Giữ cân xuất sắc qua mùa tiệc! Tiếp tục duy trì Quy tắc Đĩa Ăn và đi bộ nhẹ mỗi ngày.';
      } else {
        severity = 'warn';
        title = 'Cân nhích nhẹ mùa tiệc';
        advice = `Cân nhích +${deltaKg.toFixed(1)} kg qua mùa tiệc — Quay lại Quy tắc Đĩa Ăn, uống đủ ${metrics.targetWaterL}L nước và đi bộ 20p trong 2–3 ngày tới.`;
      }
    }
    // Rule 2 (Safety Override): Dropping > 1.5 kg/week from Week 2 onwards ALWAYS warns even if compliance is low
    else if (isFromWeek2Onwards && weeklyLossKg > 1.5) {
      severity = 'warn';
      title = 'Giảm hơi nhanh';
      advice = `Giảm hơi nhanh (${weeklyLossKg.toFixed(1)} kg/tuần) — Đảm bảo ăn đủ ~${metrics.targetProteinG}g đạm/ngày & không bỏ bữa để giữ cơ và tránh đau đầu.`;
    }
    // Rule 3 (Compliance Gate): Low compliance overrides normal pace praise
    else if (isLowCompliance) {
      severity = 'warn';
      title = 'Ưu tiên kéo lại nhịp thói quen';
      advice = `Mới đạt ${passDays}/${windowDays} ngày ĐẠT — Kéo tỷ lệ tuân thủ lên ≥ 4–5 ngày/tuần trước khi siết ăn.`;
    }
    // Rule 4: 2 consecutive flat weeks with high compliance
    else if (isCurrentFlat && isHighCompliance && lastEvaluated!.wasHighComplianceFlat) {
      severity = 'warn';
      title = 'Chững cân 2 tuần liên tiếp';
      advice = 'Chững 2 tuần dù kỷ luật tốt: Giảm 1/3 chén cơm tối hoặc tăng đi bộ thêm 5 phút/ngày.';
    }
    // Rule 5: On track safe loss 0.3 - 1.2 kg/week
    else if (weeklyLossKg >= 0.3 && weeklyLossKg <= 1.2) {
      severity = 'good';
      title = 'Đúng nhịp an toàn';
      advice = 'Đúng nhịp an toàn — Giữ nguyên chiến lược!';
    }
    // Transition ranges so no valid week has a blank message
    else if (weeklyLossKg > 1.2) {
      severity = 'good';
      title = 'Giảm tốt (sát ngưỡng nhanh)';
      advice = `Giảm ${weeklyLossKg.toFixed(1)} kg/tuần — Nhớ giữ đủ ~${metrics.targetProteinG}g đạm/ngày và uống đủ nước để giữ sức bền.`;
    } else if (weeklyLossKg > 0.1) {
      severity = 'info';
      title = 'Giảm chậm nhưng đúng hướng';
      advice = `Giảm nhẹ ${weeklyLossKg.toFixed(1)} kg/tuần — Tiếp tục giữ đều 5 thói quen cốt lõi và kiểm tra lại lượng nước/muối buổi tối.`;
    } else {
      severity = 'info';
      title = 'Tạm chững tuần đầu';
      advice = 'Cân tạm đi ngang 1 tuần (rất bình thường do giữ nước/giấc ngủ) — Tiếp tục giữ ≥ 5 ngày ĐẠT/tuần và theo dõi thêm Chủ Nhật tới.';
    }

    results.push({
      date: entry.date,
      deltaKg,
      weeklyRateKg,
      passDays,
      windowDays,
      severity,
      title,
      advice,
    });

    lastEvaluated = {
      date: entry.date,
      weightKg: entry.weightKg,
      wasHighComplianceFlat: isCurrentFlat && isHighCompliance,
    };
  }

  return results;
}

export function diagnoseCrossModuleHealth(
  state: AppState,
  metrics: ComputedMetrics,
  todayKey: DateKey
): HealthAlert[] {
  const alerts: HealthAlert[] = [];
  const last7Keys: DateKey[] = [];
  for (let i = 0; i < 7; i++) {
    last7Keys.push(addDays(todayKey, -i));
  }
  const last7Set = new Set(last7Keys);

  // 1. Immediate sharp knee pain in workouts (single incident -> danger!)
  const recentWorkouts = state.workoutLogs.filter((w) => last7Set.has(w.date));
  const hasSharpPain = recentWorkouts.some((w) => w.kneeFeeling === 'sharp_pain');
  const mildKneeWorkoutCount = recentWorkouts.filter((w) => w.kneeFeeling === 'mild_fatigue').length;
  const recentLogs = last7Keys.map((k) => state.dailyLogs[k]).filter(Boolean);
  const mildKneeDailyCount = recentLogs.filter((l) => l.bodyStatus === 'knee_mild').length;
  const latestHealth = [...state.healthLogs].sort((a, b) => b.date.localeCompare(a.date))[0];

  if (hasSharpPain) {
    alerts.push({
      id: 'alert-knee-sharp',
      severity: 'danger',
      category: 'knee',
      title: 'Cảnh báo khớp gối tức thì (có dấu hiệu đau nhói)',
      detail:
        'Bạn vừa ghi nhận cảm giác nhói khớp gối khi tập trong 7 ngày gần đây. Hãy DỪNG ngay bài gây nhói (đặc biệt đứng lên ngồi xuống ghế), nghỉ ngơi và chỉ chọn bài tải gối = 0 (Glute Bridge, giãn cơ, tập thân trên ngồi ghế).',
      actionTab: 'workout',
    });
  } else if (
    mildKneeDailyCount + mildKneeWorkoutCount >= 3 ||
    (latestHealth && latestHealth.kneeFatigue >= 6)
  ) {
    alerts.push({
      id: 'alert-knee-mild',
      severity: 'warn',
      category: 'knee',
      title: 'Khớp gối đang có dấu hiệu mỏi tích lũy',
      detail:
        'Ghi nhận nhiều ngày mỏi gối gần đây. Hãy giảm đi bộ xuống 10–15p trên mặt phẳng êm, tách làm 2 lượt ngắn và bật bộ đếm Micro-break 60 phút khi ngồi máy.',
      actionTab: 'workout',
    });
  }

  // 2. Blood pressure medical check (evaluate ONLY the latest BP reading for active danger)
  const bpEntries = [...state.healthLogs]
    .filter((h) => h.systolic !== undefined || h.diastolic !== undefined)
    .sort((a, b) => b.date.localeCompare(a.date));
  const latestBpEntry = bpEntries[0];

  if (
    latestBpEntry &&
    ((latestBpEntry.systolic ?? 0) >= 140 || (latestBpEntry.diastolic ?? 0) >= 90)
  ) {
    const sysLabel = latestBpEntry.systolic ?? '?';
    const diaLabel = latestBpEntry.diastolic ?? '?';
    alerts.push({
      id: 'alert-bp-high',
      severity: 'danger',
      category: 'bp',
      title: `Huyết áp gần nhất ở ngưỡng cao (${sysLabel}/${diaLabel} mmHg)`,
      detail:
        'Ngưỡng ≥ 140/90 mmHg cần lưu ý y tế: hãy ngồi nghỉ yên 5 phút rồi đo lại vào buổi sáng khác và trao đổi với bác sĩ. Giảm muối/nước dùng quán và TUYỆT ĐỐI không nín thở khi tập Plank.',
      actionTab: 'progress',
    });
  } else if (bpEntries.length === 0 && (state.profile.mildHeadache || metrics.currentBmi >= 30)) {
    alerts.push({
      id: 'alert-bp-reminder',
      severity: 'info',
      category: 'bp',
      title: 'Nhắc đo thử huyết áp 1 lần',
      detail:
        'Bạn chưa lưu chỉ số huyết áp lần đầu. Hãy đo thử 1 lần ở nhà thuốc hoặc phòng khám trong tuần đầu và ghi vào Sổ Sức Khỏe bên dưới để theo dõi an toàn hơn.',
      actionTab: 'progress',
    });
  }

  // 3. Headache scan
  const headacheDays = recentLogs.filter((l) => l.bodyStatus === 'headache_mild').length;
  if (headacheDays >= 3 || (latestHealth && latestHealth.headachePerWeek >= 3)) {
    alerts.push({
      id: 'alert-headache',
      severity: 'warn',
      category: 'headache',
      title: 'Tần suất đau đầu nhẹ đang tăng',
      detail: `Kiểm tra lại lượng nước uống (mục tiêu ${metrics.targetWaterL}L/ngày), KHÔNG cắt bỏ tinh bột đột ngột, giữ mốc cắt caffeine 15:00 và tập giãn cổ-vai-gáy 8 phút.`,
      actionTab: 'workout',
    });
  }

  // 4. Budget & Plate Discipline scan (only when >= 3 days logged in last 7 days)
  const spendLogs = recentLogs.filter((l) => l.foodSpendVnd !== null && l.foodSpendVnd > 0);
  if (spendLogs.length >= 3) {
    const avgSpend = Math.round(
      spendLogs.reduce((s, l) => s + (l.foodSpendVnd ?? 0), 0) / spendLogs.length
    );
    if (avgSpend > state.profile.dailyBudgetVnd) {
      alerts.push({
        id: 'alert-budget',
        severity: 'warn',
        category: 'budget',
        title: `Chi tiêu ăn 7 ngày gần đây vượt trần (${formatVnd(avgSpend)}/ngày)`,
        detail: `Vượt trần ${formatVnd(state.profile.dailyBudgetVnd)}/ngày — Kiểm tra lại Tab Đi Chợ Không Tủ Lạnh để tối ưu đồ trữ phòng (trứng, cá ngừ, yến mạch) và giảm bữa ăn ngoài.`,
        actionTab: 'grocery',
      });
    }
  }

  if (recentLogs.length >= 4) {
    const platePassCount = recentLogs.filter((l) => l.habits.plateRule).length;
    if (platePassCount / recentLogs.length < 0.5) {
      alerts.push({
        id: 'alert-plate',
        severity: 'warn',
        category: 'discipline',
        title: 'Tỷ lệ ăn chuẩn Đĩa Ăn dưới 50% tuần qua',
        detail:
          'Mở lại Tab Thực Đơn 0 Tủ Lạnh để chọn nhanh món nấu ≤15p và bật checklist kỷ luật từng bữa giúp giữ đúng ~' +
          `${metrics.targetProteinG}g đạm/ngày.`,
        actionTab: 'meals',
      });
    }
  }

  return alerts;
}
