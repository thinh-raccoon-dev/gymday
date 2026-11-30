import type { GroceryState } from '../domain/types';

export const DEFAULT_GROCERY_STATE: GroceryState = {
  eatingOutMealsPerWeek: 4,
  eatingOutPriceVnd: 30000,
  eatingOutProteinG: 25,
  items: [
    // Nhóm 1: Trữ phòng 7–14 ngày
    {
      id: 'g-eggs',
      name: 'Trứng gà tươi (vỉ 10 quả)',
      group: 'pantry',
      unit: 'vỉ 10 quả',
      quantity: 2,
      unitPriceVnd: 30000,
      proteinPerUnitG: 62,
      bought: false,
      safetyNote: 'Để chỗ thoáng mát tránh nắng trực tiếp, dùng tốt 7–10 ngày.',
    },
    {
      id: 'g-tuna',
      name: 'Cá ngừ hộp ngâm nước (175g)',
      group: 'pantry',
      unit: 'hộp',
      quantity: 2,
      unitPriceVnd: 25000,
      proteinPerUnitG: 32,
      bought: false,
      safetyNote: 'Chọn loại ngâm nước (in water). Khui ra ăn hết trong ngày.',
    },
    {
      id: 'g-uht',
      name: 'Sữa tươi tiệt trùng UHT không đường 180ml (lốc 4)',
      group: 'pantry',
      unit: 'lốc 4 hộp',
      quantity: 2,
      unitPriceVnd: 28000,
      proteinPerUnitG: 24,
      bought: false,
      safetyNote: 'Hộp nhỏ 180ml uống hết 1 lần, không cần bảo quản lạnh.',
    },
    {
      id: 'g-oats',
      name: 'Yến mạch cán dẹt (túi 500g — dùng 2 tuần)',
      group: 'pantry',
      unit: 'phần/tuần (250g)',
      quantity: 1,
      unitPriceVnd: 18000,
      proteinPerUnitG: 32,
      bought: false,
      safetyNote: 'Đóng kín miệng túi hoặc cho vào hũ kín tránh ẩm.',
    },
    {
      id: 'g-sweetpotato',
      name: 'Khoai lang mật/Nhật',
      group: 'pantry',
      unit: 'kg',
      quantity: 1,
      unitPriceVnd: 22000,
      proteinPerUnitG: 16,
      bought: false,
      safetyNote: 'Để rổ thoáng khô, bền 7–14 ngày.',
    },
    {
      id: 'g-rice',
      name: 'Gạo nấu cơm (~1kg/tuần)',
      group: 'pantry',
      unit: 'kg',
      quantity: 1,
      unitPriceVnd: 20000,
      proteinPerUnitG: 70,
      bought: false,
    },
    {
      id: 'g-coffee-zero',
      name: 'Cà phê đen không đường / Trà túi lọc & Nước ngọt 0 calo',
      group: 'pantry',
      unit: 'combo tuần',
      quantity: 1,
      unitPriceVnd: 20000,
      proteinPerUnitG: 0,
      bought: false,
      safetyNote: 'Nhớ cắt caffeine sau 15:00.',
    },

    // Nhóm 2: Rau củ quả bền 2–5 ngày
    {
      id: 'g-cabbage',
      name: 'Bắp cải / Cải thảo (cây vừa)',
      group: 'produce',
      unit: 'cây (~800g)',
      quantity: 1,
      unitPriceVnd: 15000,
      proteinPerUnitG: 10,
      bought: false,
      safetyNote: 'Bền 3–5 ngày ở nhiệt độ phòng; tách bẹ ăn dần từ ngoài vào.',
    },
    {
      id: 'g-gourd',
      name: 'Bí đao / Su su / Cà rốt',
      group: 'produce',
      unit: 'kg',
      quantity: 1,
      unitPriceVnd: 18000,
      proteinPerUnitG: 8,
      bought: false,
      safetyNote: 'Để nơi râm mát dùng tốt 3–5 ngày.',
    },
    {
      id: 'g-cucumber',
      name: 'Dưa leo & Cà chua',
      group: 'produce',
      unit: 'kg',
      quantity: 1,
      unitPriceVnd: 20000,
      proteinPerUnitG: 7,
      bought: false,
    },
    {
      id: 'g-guava',
      name: 'Ổi giòn (cứu đói khuya <150 kcal)',
      group: 'produce',
      unit: 'kg',
      quantity: 1,
      unitPriceVnd: 18000,
      proteinPerUnitG: 10,
      bought: false,
    },

    // Nhóm 3: Đồ tươi mua lẻ nấu ngay trong buổi — KHÔNG để qua đêm
    {
      id: 'g-chicken',
      name: 'Ức gà tươi khay lẻ 200g (mua chiều về nấu ngay)',
      group: 'fresh',
      unit: 'khay 200g',
      quantity: 4,
      unitPriceVnd: 18000,
      proteinPerUnitG: 46,
      bought: false,
      safetyNote: 'Mua lẻ từng buổi tại BHX/WinMart/chợ — nấu ăn hết ngay, KHÔNG để qua đêm.',
    },
    {
      id: 'g-pork',
      name: 'Thịt thăn heo nạc lẻ 200g',
      group: 'fresh',
      unit: 'phần 200g',
      quantity: 2,
      unitPriceVnd: 24000,
      proteinPerUnitG: 44,
      bought: false,
      safetyNote: 'Mua buổi chiều nấu hết trong tối hôm đó.',
    },
    {
      id: 'g-tofu',
      name: 'Đậu hũ trắng tươi (2 bìa/lần mua)',
      group: 'fresh',
      unit: 'cặp 2 bìa',
      quantity: 2,
      unitPriceVnd: 10000,
      proteinPerUnitG: 20,
      bought: false,
      safetyNote: 'Đậu hũ rất nhanh chua khi không có tủ lạnh — chỉ mua sát giờ nấu.',
    },
    {
      id: 'g-fish',
      name: 'Cá basa phi lê / Tôm tươi 200g',
      group: 'fresh',
      unit: 'phần 200g',
      quantity: 1,
      unitPriceVnd: 22000,
      proteinPerUnitG: 40,
      bought: false,
      safetyNote: 'Nấu ăn hết ngay trong buổi tối.',
    },
    {
      id: 'g-greens',
      name: 'Rau lá xanh (bó nhỏ ăn trong 1 bữa)',
      group: 'fresh',
      unit: 'bó nhỏ',
      quantity: 2,
      unitPriceVnd: 7000,
      proteinPerUnitG: 4,
      bought: false,
    },
  ],
};

export interface GrocerySummary {
  groceriesTotalVnd: number;
  eatingOutTotalVnd: number;
  weeklyTotalVnd: number;
  dailyAvgVnd: number;
  weeklyProteinG: number;
  dailyAvgProteinG: number;
  dailyBudgetDiffVnd: number; // positive = under budget, negative = over budget
  isWithinBudget: boolean;
  boughtCount: number;
  totalItemsCount: number;
}

export function computeGrocerySummary(
  grocery: GroceryState,
  dailyBudgetVnd: number
): GrocerySummary {
  const groceriesTotalVnd = grocery.items.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.unitPriceVnd),
    0
  );
  const eatingOutTotalVnd =
    Math.max(0, grocery.eatingOutMealsPerWeek) * Math.max(0, grocery.eatingOutPriceVnd);
  const weeklyTotalVnd = groceriesTotalVnd + eatingOutTotalVnd;
  const dailyAvgVnd = Math.round(weeklyTotalVnd / 7);

  const groceriesProteinG = grocery.items.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.proteinPerUnitG),
    0
  );
  const eatingOutProteinG =
    Math.max(0, grocery.eatingOutMealsPerWeek) * Math.max(0, grocery.eatingOutProteinG);
  const weeklyProteinG = Math.round(groceriesProteinG + eatingOutProteinG);
  const dailyAvgProteinG = Math.round(weeklyProteinG / 7);

  const dailyBudgetDiffVnd = dailyBudgetVnd - dailyAvgVnd;
  const boughtCount = grocery.items.filter((i) => i.bought).length;

  return {
    groceriesTotalVnd,
    eatingOutTotalVnd,
    weeklyTotalVnd,
    dailyAvgVnd,
    weeklyProteinG,
    dailyAvgProteinG,
    dailyBudgetDiffVnd,
    isWithinBudget: dailyAvgVnd <= dailyBudgetVnd,
    boughtCount,
    totalItemsCount: grocery.items.length,
  };
}
