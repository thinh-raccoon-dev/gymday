import {
  AlertTriangle,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  RefreshCw,
  Youtube,
} from 'lucide-react';
import { useState } from 'react';
import { getYoutubeRecipeUrl } from '../../data/recipes';
import { formatVnd } from '../../domain/dateUtils';
import type { GroceryGroup, Recipe } from '../../domain/types';

const STORAGE_TAG: Record<GroceryGroup, { label: string; cls: string }> = {
  pantry: {
    label: 'Trữ phòng 7–14 ngày',
    cls: 'bg-[#FEF9EA] text-[#936112] dark:bg-[#2B2312] dark:text-[#F8D98A]',
  },
  produce: {
    label: 'Rau củ bền 2–5 ngày',
    cls: 'bg-[#E5F2EC] text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]',
  },
  fresh: {
    label: 'Mua lẻ nấu ngay',
    cls: 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-[#2A1315] dark:text-[#FCA5A5]',
  },
};

interface RecipeCardProps {
  slotLabel: string;
  slotHint: string;
  recipe: Recipe;
  hasFridge: boolean;
  isOptional?: boolean;
  onSwap: () => void;
}

export function RecipeCard({
  slotLabel,
  slotHint,
  recipe,
  hasFridge,
  isOptional = false,
  onSwap,
}: RecipeCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article
      className={`rounded-2xl border p-4 transition-colors ${
        isOptional
          ? 'border-dashed border-[#CBD8D1] bg-[#FAFCFB] dark:border-[#283E34] dark:bg-[#14201B]'
          : 'border-[#DFE7E2] bg-white dark:border-[#21352D] dark:bg-[#121E19]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[#EEF7F3] px-2.5 py-0.5 text-xs font-bold text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]">
              {slotLabel}
            </span>
            <span className="text-xs text-[#51635B] dark:text-[#94AAA0]">{slotHint}</span>
          </div>
          <h3 className="mt-2 text-base font-bold text-[#14221C] dark:text-[#ECF3EF]">
            {recipe.name}
          </h3>
          <p className="mt-0.5 text-xs text-[#51635B] dark:text-[#94AAA0]">{recipe.shortDesc}</p>
        </div>

        {/* Macro & Cost Pills */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          <span className="tabular-nums rounded-lg bg-[#E5F2EC] px-2.5 py-1 font-bold text-[#135D43] dark:bg-[#133529] dark:text-[#6EE7B7]">
            {recipe.proteinG}g đạm
          </span>
          <span className="tabular-nums rounded-lg bg-[#F1F5F3] px-2.5 py-1 font-semibold text-[#394A43] dark:bg-[#1B2D25] dark:text-[#D1E0D9]">
            {recipe.kcal} kcal
          </span>
          <span className="tabular-nums rounded-lg bg-[#FEF9EA] px-2.5 py-1 font-bold text-[#936112] dark:bg-[#2B2312] dark:text-[#F8D98A]">
            {formatVnd(recipe.costVnd)}
          </span>
        </div>
      </div>

      {/* No-fridge food safety warning for fresh dinner */}
      {recipe.noOvernightWarning && !hasFridge && (
        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-[#FEF2F2] px-3 py-1.5 text-[11px] font-semibold text-[#B91C1C] dark:bg-[#2A1315] dark:text-[#FCA5A5]">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          Không tủ lạnh: mua đúng phần 200g, nấu ăn hết ngay trong buổi tối — KHÔNG để thịt cá thừa qua đêm.
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#135D43] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
        >
          <ChefHat className="h-3.5 w-3.5" />
          <span>Cách chế biến ({recipe.prepMinutes}p)</span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={onSwap}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE7E2] bg-white px-3 py-1.5 text-xs font-semibold text-[#14221C] hover:bg-[#F4F7F5] dark:border-[#263C33] dark:bg-[#15221C] dark:text-[#ECF3EF] dark:hover:bg-[#1B2E26]"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#135D43] dark:text-[#34D399]" />
          Đề xuất món khác
        </button>

        <a
          href={getYoutubeRecipeUrl(recipe.youtubeQuery)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] dark:border-[#5C2024] dark:bg-[#2A1315] dark:text-[#FCA5A5]"
        >
          <Youtube className="h-3.5 w-3.5" />
          Video hướng dẫn
          <ExternalLink className="h-3 w-3 opacity-75" />
        </a>

        <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-[#51635B] dark:text-[#94AAA0]">
          <Clock className="h-3 w-3" />
          {recipe.method}
        </span>
      </div>

      {/* Expandable Recipe Drawer */}
      {expanded && (
        <div className="mt-3.5 space-y-3 border-t border-[#DFE7E2] pt-3.5 text-xs dark:border-[#21352D]">
          <div>
            <div className="mb-1.5 font-bold text-[#14221C] dark:text-[#ECF3EF]">
              Nguyên liệu định lượng chính xác
            </div>
            <ul className="space-y-1.5">
              {recipe.ingredients.map((ing) => (
                <li
                  key={`${ing.name}-${ing.amount}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F6F9F7] px-2.5 py-1.5 dark:bg-[#16251F]"
                >
                  <span>
                    <strong>{ing.name}</strong> — <span className="tabular-nums">{ing.amount}</span>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STORAGE_TAG[ing.storage].cls}`}
                  >
                    {STORAGE_TAG[ing.storage].label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-1.5 font-bold text-[#14221C] dark:text-[#ECF3EF]">
              Các bước chế biến nhanh (ít dầu mỡ)
            </div>
            <ol className="space-y-1.5 pl-4 text-[#394A43] dark:text-[#C5D6CE] list-decimal">
              {recipe.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl border border-[#C5E2D4] bg-[#EEF7F3] px-3 py-2 text-[#135D43] dark:border-[#1E4738] dark:bg-[#10261E] dark:text-[#86EFAC]">
            <strong>Mẹo kỷ luật:</strong> {recipe.disciplineTip}
          </div>
        </div>
      )}
    </article>
  );
}
