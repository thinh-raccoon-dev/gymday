export interface MealSlotTiming {
  title: string;
  timeRange: string;
  focus: string;
  isOptional?: boolean;
}

export interface MealSchedulePlan {
  mode: 'three_meals' | 'late_wake_bridge';
  caffeineCutoff: string;
  caffeineNote: string;
  lastMealCutoff: string;
  meals: MealSlotTiming[];
}

function parseTimeToMinutes(hhmm: string, fallback: number): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return fallback;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return fallback;
  return h * 60 + m;
}

function formatMinutesAsTime(totalMin: number): string {
  const normalized = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function formatRange(startMin: number, endMin: number): string {
  return `${formatMinutesAsTime(startMin)} – ${formatMinutesAsTime(endMin)}`;
}

export function buildFlexibleMealSchedule(wakeTime: string, sleepTime: string): MealSchedulePlan {
  const wakeMin = parseTimeToMinutes(wakeTime, 6 * 60 + 30);
  let sleepMin = parseTimeToMinutes(sleepTime, 24 * 60 + 30);

  // Wrap past-midnight sleep times (e.g., 00:30 or 01:00) into the next logical day
  if (sleepMin <= wakeMin + 180) {
    sleepMin += 1440;
  }

  const lastMealCutoffMin = sleepMin - 150; // 2.5h before sleep
  const idealDinnerEndMin = sleepMin - 150;
  const idealDinnerStartMin = sleepMin - 180; // 3h before sleep

  const isLateWake = wakeMin >= 9 * 60 + 30;
  const caffeineCutoff = '15:00';
  const caffeineNote = isLateWake
    ? 'Dậy muộn nên ưu tiên uống cà phê đen/trà trước 14:30 để dễ kéo giờ ngủ sớm.'
    : 'Ngưng toàn bộ cà phê, trà đậm và nước tăng lực sau 15:00 để bảo vệ giấc ngủ & giảm đau đầu.';

  if (isLateWake) {
    const meal1Start = wakeMin + 45;
    const meal1End = meal1Start + 30;
    const bridgeStart = Math.min(meal1Start + 255, idealDinnerStartMin - 180); // ~4h15 after meal 1
    const bridgeEnd = bridgeStart + 30;
    const dinnerStart = Math.max(bridgeStart + 180, idealDinnerStartMin);
    const dinnerEnd = Math.min(dinnerStart + 30, idealDinnerEndMin);

    return {
      mode: 'late_wake_bridge',
      caffeineCutoff,
      caffeineNote,
      lastMealCutoff: formatMinutesAsTime(lastMealCutoffMin),
      meals: [
        {
          title: 'Bữa 1 — Gộp Sáng & Trưa (Đạm + Rau + 1 nắm cơm)',
          timeRange: formatRange(meal1Start, meal1End),
          focus: 'Uống 300ml nước khi mới dậy, ăn đủ đạm (~45g) + rau để không thèm ăn vặt buổi chiều.',
        },
        {
          title: 'Bữa đệm nhẹ giàu đạm (Chống đói chiều)',
          timeRange: formatRange(bridgeStart, bridgeEnd),
          focus: '1 hộp sữa tươi không đường 180ml + 1–2 trứng luộc hoặc 1 quả ổi (đồ trữ phòng).',
        },
        {
          title: 'Bữa tối — Mua lẻ nấu ngay (Xong ≥ 2,5–3h trước ngủ)',
          timeRange: formatRange(dinnerStart, Math.max(dinnerStart + 20, dinnerEnd)),
          focus: 'Ưu tiên ức gà/thịt nạc/cá + 2 nắm rau + 1 nắm cơm gọn; nấu ăn hết ngay trong buổi.',
        },
        {
          title: 'Món cứu đói khuya (< 150 kcal — chỉ khi đói thật)',
          timeRange: `Sau ${formatMinutesAsTime(lastMealCutoffMin)} (chỉ dùng nếu đói cồn cào)`,
          focus: '1–2 quả trứng luộc, 1 quả ổi, dưa leo hoặc 1 hộp sữa không đường 180ml. Không mì gói.',
          isOptional: true,
        },
      ],
    };
  }

  const breakfastStart = wakeMin + 45;
  const breakfastEnd = breakfastStart + 30;
  const lunchStart = Math.max(breakfastStart + 240, 11 * 60 + 30);
  const lunchEnd = Math.min(lunchStart + 45, 13 * 60 + 30);
  const dinnerBase = Math.max(lunchStart + 330, 18 * 60 + 30);
  const dinnerStart = Math.min(dinnerBase, idealDinnerStartMin);
  const dinnerEnd = Math.min(dinnerStart + 45, idealDinnerEndMin);

  return {
    mode: 'three_meals',
    caffeineCutoff,
    caffeineNote,
    lastMealCutoff: formatMinutesAsTime(lastMealCutoffMin),
    meals: [
      {
        title: 'Bữa sáng — Đồ trữ phòng nhanh gọn',
        timeRange: formatRange(breakfastStart, breakfastEnd),
        focus: 'Uống 300ml nước trước, ăn trứng/yến mạch/khoai lang + sữa không đường (~15–20k).',
      },
      {
        title: 'Bữa trưa — Quán chọn lọc hoặc tự nấu nhanh',
        timeRange: formatRange(lunchStart, lunchEnd),
        focus: 'Ăn theo thứ tự Nước → Rau → Đạm → Cơm (1 nắm tay), bỏ da/mỡ/nước sốt béo.',
      },
      {
        title: 'Bữa tối — Mua lẻ nấu ngay trong buổi',
        timeRange: formatRange(dinnerStart, Math.max(dinnerStart + 30, dinnerEnd)),
        focus: `Hoàn thành trước ${formatMinutesAsTime(lastMealCutoffMin)} (cách giờ ngủ ≥ 2,5h). Không để thịt cá thừa qua đêm.`,
      },
      {
        title: 'Món cứu đói khuya (< 150 kcal — chỉ khi đói thật)',
        timeRange: `Trước ngủ nếu đói thật`,
        focus: 'Trứng luộc, ổi, dưa leo hoặc sữa tươi tiệt trùng không đường 180ml.',
        isOptional: true,
      },
    ],
  };
}
