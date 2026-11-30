import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBasket,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useState } from 'react';
import { SectionCard } from '../../components/SectionCard';
import { computeGrocerySummary } from '../../data/groceryDefaults';
import { formatVnd } from '../../domain/dateUtils';
import type { GroceryGroup } from '../../domain/types';
import { useApp } from '../../state/AppContext';

const GROUP_META: Array<{
  key: GroceryGroup;
  title: string;
  subtitle: string;
  badgeCls: string;
}> = [
  {
    key: 'pantry',
    title: 'Nhóm 1 — Đồ trữ phòng 7–14 ngày',
    subtitle: 'Mua 1 lần/tuần tại siêu thị/BHX/WinMart, để nơi thoáng mát không cần tủ lạnh',
    badgeCls:
      'bg-[#FEF9EA] text-[#936112] border-[#F0D58C] dark:bg-[#2B2312] dark:text-[#F8D98A] dark:border-[#5D4A1D]',
  },
  {
    key: 'produce',
    title: 'Nhóm 2 — Rau củ quả bền 2–5 ngày',
    subtitle: 'Bền tự nhiên ở nhiệt độ phòng, mua 2 lần/tuần để luôn giòn tươi',
    badgeCls:
      'bg-[#E5F2EC] text-[#135D43] border-[#B7DFCE] dark:bg-[#133529] dark:text-[#6EE7B7] dark:border-[#1E5641]',
  },
  {
    key: 'fresh',
    title: 'Nhóm 3 — Đồ tươi mua lẻ nấu ngay trong buổi',
    subtitle: 'Ghé chợ/BHX buổi chiều mua đúng 1 phần 200g cho bữa tối hôm đó',
    badgeCls:
      'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-[#2A1315] dark:text-[#FCA5A5] dark:border-[#5C2024]',
  },
];

export function GroceryTab() {
  const {
    state,
    metrics,
    updateGroceryItem,
    addGroceryItem,
    deleteGroceryItem,
    resetGroceryTicks,
    restoreDefaultGrocery,
    updateEatingOut,
  } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState<GroceryGroup>('pantry');
  const [newUnit, setNewUnit] = useState('phần');
  const [newQty, setNewQty] = useState(1);
  const [newPrice, setNewPrice] = useState(20000);
  const [newProtein, setNewProtein] = useState(20);

  const summary = computeGrocerySummary(state.grocery, state.profile.dailyBudgetVnd);

  const handleAddItem = () => {
    if (!newName.trim()) return;
    addGroceryItem({
      name: newName.trim(),
      group: newGroup,
      unit: newUnit.trim() || 'phần',
      quantity: Math.max(1, newQty),
      unitPriceVnd: Math.max(0, newPrice),
      proteinPerUnitG: Math.max(0, newProtein),
    });
    setNewName('');
    setNewQty(1);
    setNewPrice(20000);
    setNewProtein(20);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-5">
      {/* Live Budget & Protein Summary */}
      <SectionCard
        title="Máy Tính Ngân Sách Đi Chợ Không Tủ Lạnh"
        subtitle={`Trần ngân sách mục tiêu: ${formatVnd(state.profile.dailyBudgetVnd)}/ngày · Đạm mục tiêu: ~${metrics.targetProteinG}g/ngày`}
        tone={summary.isWithinBudget ? 'emerald' : 'danger'}
        action={
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
              summary.isWithinBudget
                ? 'bg-[#135D43] text-white dark:bg-[#2BB682] dark:text-[#082218]'
                : 'bg-[#DC2626] text-white'
            }`}
          >
            {summary.isWithinBudget ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                TRONG NGÂN SÁCH (dư {formatVnd(summary.dailyBudgetDiffVnd)}/ngày)
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4" />
                VƯỢT NGÂN SÁCH (+{formatVnd(Math.abs(summary.dailyBudgetDiffVnd))}/ngày)
              </>
            )}
          </span>
        }
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-white/90 p-3.5 dark:bg-[#12221B]">
            <div className="text-xs text-[#51635B] dark:text-[#94AAA0]">Tổng giỏ tuần</div>
            <div className="mt-1 tabular-nums text-xl font-bold">
              {formatVnd(summary.weeklyTotalVnd)}
            </div>
            <div className="tabular-nums text-[11px] text-[#51635B] dark:text-[#94AAA0]">
              Chợ {formatVnd(summary.groceriesTotalVnd)} + Quán {formatVnd(summary.eatingOutTotalVnd)}
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 p-3.5 dark:bg-[#12221B]">
            <div className="text-xs text-[#51635B] dark:text-[#94AAA0]">Chi phí TB / ngày</div>
            <div
              className={`mt-1 tabular-nums text-xl font-bold ${
                summary.isWithinBudget
                  ? 'text-[#135D43] dark:text-[#34D399]'
                  : 'text-[#DC2626] dark:text-[#FCA5A5]'
              }`}
            >
              {formatVnd(summary.dailyAvgVnd)}
            </div>
            <div className="tabular-nums text-[11px] text-[#51635B] dark:text-[#94AAA0]">
              Trần {formatVnd(state.profile.dailyBudgetVnd)}/ngày
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 p-3.5 dark:bg-[#12221B]">
            <div className="text-xs text-[#51635B] dark:text-[#94AAA0]">Tổng đạm ước tính</div>
            <div className="mt-1 tabular-nums text-xl font-bold text-[#135D43] dark:text-[#34D399]">
              {summary.weeklyProteinG}g
            </div>
            <div className="tabular-nums text-[11px] text-[#51635B] dark:text-[#94AAA0]">
              TB ~{summary.dailyAvgProteinG}g / ngày
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 p-3.5 dark:bg-[#12221B]">
            <div className="text-xs text-[#51635B] dark:text-[#94AAA0]">Tiến độ mua sắm</div>
            <div className="mt-1 tabular-nums text-xl font-bold">
              {summary.boughtCount}/{summary.totalItemsCount}
            </div>
            <div className="text-[11px] text-[#51635B] dark:text-[#94AAA0]">món đã tick mua</div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm món mới
          </button>
          <button
            type="button"
            onClick={resetGroceryTicks}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#B7DFCE] bg-white px-3.5 py-2 text-xs font-semibold text-[#135D43] hover:bg-[#F4F9F6] dark:border-[#24513F] dark:bg-[#132920] dark:text-[#6EE7B7]"
          >
            <ShoppingBasket className="h-3.5 w-3.5" />
            Reset dấu tick cho tuần mới
          </button>
          <button
            type="button"
            onClick={restoreDefaultGrocery}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-xs font-medium text-[#51635B] hover:bg-[#F4F7F5] dark:border-[#263C33] dark:bg-[#15221C] dark:text-[#94AAA0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Khôi phục giỏ mặc định
          </button>
        </div>

        {/* Add Custom Item Form */}
        {showAddForm && (
          <div className="mt-4 rounded-2xl border border-[#C5E2D4] bg-white p-4 dark:border-[#24513F] dark:bg-[#13261E]">
            <div className="mb-2.5 text-xs font-bold">Thêm món vào danh sách đi chợ</div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-6">
              <label className="col-span-2 space-y-1 text-xs">
                <span>Tên món</span>
                <input
                  type="text"
                  placeholder="VD: Chuối chín, Ức vịt..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>
              <label className="col-span-2 space-y-1 text-xs sm:col-span-1">
                <span>Nhóm bảo quản</span>
                <select
                  value={newGroup}
                  onChange={(e) => setNewGroup(e.target.value as GroceryGroup)}
                  className="w-full rounded-xl border border-[#DFE7E2] bg-white px-2.5 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                >
                  <option value="pantry">Trữ phòng</option>
                  <option value="produce">Rau bền</option>
                  <option value="fresh">Đồ tươi</option>
                </select>
              </label>
              <label className="space-y-1 text-xs">
                <span>Đơn vị</span>
                <input
                  type="text"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  className="w-full rounded-xl border border-[#DFE7E2] bg-white px-2.5 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span>Đơn giá (đ)</span>
                <input
                  type="number"
                  step={1000}
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value) || 0)}
                  className="tabular-nums w-full rounded-xl border border-[#DFE7E2] bg-white px-2.5 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span>Đạm/đơn vị (g)</span>
                <input
                  type="number"
                  value={newProtein}
                  onChange={(e) => setNewProtein(Number(e.target.value) || 0)}
                  className="tabular-nums w-full rounded-xl border border-[#DFE7E2] bg-white px-2.5 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleAddItem}
                className="rounded-xl bg-[#135D43] px-4 py-2 text-xs font-semibold text-white"
              >
                Thêm vào giỏ
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-xl border border-[#DFE7E2] px-3 py-2 text-xs"
              >
                Hủy
              </button>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Eating-Out Lunches Card */}
      <SectionCard
        title="Tiền ăn trưa ngoài / tuần (Quán chọn lọc)"
        subtitle="Mặc định 4 bữa × 30.000đ = 120.000đ/tuần (~25g đạm/bữa)"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">Số bữa ăn quán / tuần</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateEatingOut(
                    Math.max(0, state.grocery.eatingOutMealsPerWeek - 1),
                    state.grocery.eatingOutPriceVnd,
                    state.grocery.eatingOutProteinG
                  )
                }
                aria-label="Giảm số bữa ăn ngoài"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFE7E2] bg-[#F8FAF8] dark:border-[#263C33] dark:bg-[#15221C]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="tabular-nums min-w-[3rem] text-center text-base font-bold">
                {state.grocery.eatingOutMealsPerWeek} bữa
              </span>
              <button
                type="button"
                onClick={() =>
                  updateEatingOut(
                    state.grocery.eatingOutMealsPerWeek + 1,
                    state.grocery.eatingOutPriceVnd,
                    state.grocery.eatingOutProteinG
                  )
                }
                aria-label="Tăng số bữa ăn ngoài"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFE7E2] bg-[#F8FAF8] dark:border-[#263C33] dark:bg-[#15221C]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">Đơn giá TB / bữa (VNĐ)</span>
            <input
              type="number"
              step={2000}
              min={0}
              value={state.grocery.eatingOutPriceVnd}
              onChange={(e) =>
                updateEatingOut(
                  state.grocery.eatingOutMealsPerWeek,
                  Number(e.target.value) || 0,
                  state.grocery.eatingOutProteinG
                )
              }
              className="tabular-nums w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm font-semibold dark:border-[#263C33] dark:bg-[#15221C]"
            />
          </label>

          <div className="flex items-center justify-between rounded-2xl bg-[#F4F7F5] px-4 py-3 dark:bg-[#16251F]">
            <div className="flex items-center gap-2 text-xs text-[#51635B] dark:text-[#94AAA0]">
              <Utensils className="h-4 w-4 text-[#135D43] dark:text-[#34D399]" />
              <span>Tổng ăn ngoài tuần</span>
            </div>
            <div className="tabular-nums text-base font-bold">
              {formatVnd(summary.eatingOutTotalVnd)}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 3 Storage Groups */}
      {GROUP_META.map((group) => {
        const items = state.grocery.items.filter((i) => i.group === group.key);
        const groupTotal = items.reduce((s, i) => s + i.quantity * i.unitPriceVnd, 0);

        return (
          <SectionCard
            key={group.key}
            title={group.title}
            subtitle={group.subtitle}
            action={
              <span
                className={`tabular-nums rounded-full border px-3 py-1 text-xs font-bold ${group.badgeCls}`}
              >
                {formatVnd(groupTotal)}
              </span>
            }
          >
            {group.key === 'fresh' && !state.profile.hasFridge && (
              <div className="mb-3.5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs font-medium text-[#991B1B] dark:border-[#5C2024] dark:bg-[#2A1315] dark:text-[#FCA5A5]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Cảnh báo An toàn Thực phẩm (Không tủ lạnh):</strong> Thịt gà, thịt heo, cá, tôm và đậu hũ tươi chỉ mua lẻ đúng khẩu phần 1 buổi (200g) vào chiều đi làm/học về và nấu ăn hết ngay — <strong>TUYỆT ĐỐI KHÔNG để thịt cá nấu thừa qua đêm ở nhiệt độ phòng.</strong>
                </span>
              </div>
            )}

            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-col gap-2.5 rounded-2xl border p-3 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                    item.bought
                      ? 'border-[#C5E2D4] bg-[#EEF7F3]/60 opacity-80 dark:border-[#1E4738] dark:bg-[#10261E]/60'
                      : 'border-[#DFE7E2] bg-white dark:border-[#21352D] dark:bg-[#15221C]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => updateGroceryItem(item.id, { bought: !item.bought })}
                      aria-label={`Đánh dấu đã mua ${item.name}`}
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        item.bought
                          ? 'border-[#135D43] bg-[#135D43] text-white dark:border-[#2BB682] dark:bg-[#2BB682] dark:text-[#082218]'
                          : 'border-[#C6D4CD] bg-white text-transparent dark:border-[#304A40] dark:bg-[#121E19]'
                      }`}
                    >
                      <Check className="h-4 w-4 stroke-[2.5]" />
                    </button>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-semibold ${
                          item.bought ? 'line-through text-[#51635B] dark:text-[#8CA298]' : ''
                        }`}
                      >
                        {item.name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap gap-x-3 text-[11px] text-[#51635B] dark:text-[#94AAA0]">
                        <span>Đơn vị: {item.unit}</span>
                        <span className="tabular-nums font-medium text-[#135D43] dark:text-[#6EE7B7]">
                          ~{item.proteinPerUnitG * item.quantity}g đạm
                        </span>
                      </div>
                      {item.safetyNote && (
                        <p className="mt-0.5 text-[11px] text-[#7D5714] dark:text-[#DFC075]">
                          {item.safetyNote}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quantity + Unit Price + Subtotal + Delete */}
                  <div className="flex flex-wrap items-center gap-2 pl-9 sm:pl-0">
                    <div className="inline-flex items-center rounded-xl border border-[#DFE7E2] bg-[#F8FAF8] dark:border-[#263C33] dark:bg-[#101B16]">
                      <button
                        type="button"
                        onClick={() =>
                          updateGroceryItem(item.id, { quantity: Math.max(0, item.quantity - 1) })
                        }
                        aria-label={`Giảm số lượng ${item.name}`}
                        className="flex h-8 w-8 items-center justify-center hover:bg-[#E8EFEA] dark:hover:bg-[#1D2F27]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="tabular-nums w-7 text-center text-xs font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateGroceryItem(item.id, { quantity: item.quantity + 1 })}
                        aria-label={`Tăng số lượng ${item.name}`}
                        className="flex h-8 w-8 items-center justify-center hover:bg-[#E8EFEA] dark:hover:bg-[#1D2F27]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <input
                      type="number"
                      step={1000}
                      min={0}
                      aria-label={`Đơn giá ${item.name}`}
                      value={item.unitPriceVnd}
                      onChange={(e) =>
                        updateGroceryItem(item.id, {
                          unitPriceVnd: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="tabular-nums w-24 rounded-xl border border-[#DFE7E2] bg-white px-2.5 py-1.5 text-right text-xs font-semibold dark:border-[#263C33] dark:bg-[#101B16]"
                    />

                    <span className="tabular-nums min-w-[4.5rem] text-right text-xs font-bold">
                      {formatVnd(item.quantity * item.unitPriceVnd)}
                    </span>

                    <button
                      type="button"
                      onClick={() => deleteGroceryItem(item.id)}
                      aria-label={`Xóa ${item.name}`}
                      className="rounded-lg p-1.5 text-[#8CA097] hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:hover:bg-[#2A1315]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        );
      })}
    </div>
  );
}
