import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { diffDays, formatVnd, getLocalDateKey } from '../../domain/dateUtils';
import { computeMetrics } from '../../domain/formulas';
import { clampNumericDraft } from '../../domain/stateHelpers';
import {
  DEFAULT_CAMPAIGN,
  exportDailyLogsCsv,
  exportStateJson,
  exportWeighInsCsv,
  parseBackupJson,
  type BackupParseResult,
} from '../../domain/storage';
import { useApp } from '../../state/AppContext';

function downloadBlob(content: string, filename: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface ProfileDraft {
  age: string;
  heightCm: string;
  startWeightKg: string;
  targetWeightKg: string;
  dailyBudgetVnd: string;
}

export function SettingsModal() {
  const {
    state,
    isSettingsOpen,
    setSettingsOpen,
    updateProfile,
    updateCampaign,
    toggleTheme,
    loadDemoData,
    resetAllData,
    importAppState,
    latestWeightKg,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importCandidate, setImportCandidate] = useState<BackupParseResult | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [campaignError, setCampaignError] = useState<string | null>(null);

  const [draft, setDraft] = useState<ProfileDraft>({
    age: String(state.profile.age),
    heightCm: String(state.profile.heightCm),
    startWeightKg: String(state.profile.startWeightKg),
    targetWeightKg: String(state.profile.targetWeightKg),
    dailyBudgetVnd: String(state.profile.dailyBudgetVnd),
  });

  // Sync draft whenever modal opens or underlying profile resets/imports
  useEffect(() => {
    if (isSettingsOpen) {
      setDraft({
        age: String(state.profile.age),
        heightCm: String(state.profile.heightCm),
        startWeightKg: String(state.profile.startWeightKg),
        targetWeightKg: String(state.profile.targetWeightKg),
        dailyBudgetVnd: String(state.profile.dailyBudgetVnd),
      });
      setCampaignError(null);
    }
  }, [
    isSettingsOpen,
    state.profile.age,
    state.profile.heightCm,
    state.profile.startWeightKg,
    state.profile.targetWeightKg,
    state.profile.dailyBudgetVnd,
  ]);

  if (!isSettingsOpen) return null;

  const commitField = (
    field: keyof ProfileDraft,
    min: number,
    max: number,
    integer: boolean
  ) => {
    const currentFallback = state.profile[field];
    const clamped = clampNumericDraft(draft[field], min, max, currentFallback, integer);
    updateProfile({ [field]: clamped });
    setDraft((prev) => ({ ...prev, [field]: String(clamped) }));
  };

  const handleCampaignDateChange = (field: 'startDate' | 'celebrationDate', value: string) => {
    if (!value) return;
    const nextStart = field === 'startDate' ? value : state.campaign.startDate;
    const nextEnd = field === 'celebrationDate' ? value : state.campaign.celebrationDate;
    if (diffDays(nextStart, nextEnd) < 14) {
      setCampaignError('Ngày đích phải cách Ngày bắt đầu ít nhất 14 ngày để chia đủ 4 giai đoạn.');
      return;
    }
    setCampaignError(null);
    updateCampaign({ [field]: value });
  };

  const previewMetrics = computeMetrics(state.profile, latestWeightKg);
  const dateStamp = getLocalDateKey();

  const handleExportJson = () => {
    downloadBlob(
      exportStateJson(state),
      `gymday-backup-${dateStamp}.json`,
      'application/json;charset=utf-8'
    );
    setStatusMessage('Đã tải xuống tệp sao lưu JSON.');
  };

  const handleExportDailyCsv = () => {
    downloadBlob(
      exportDailyLogsCsv(state),
      `nhat-ky-hang-ngay-${dateStamp}.csv`,
      'text/csv;charset=utf-8'
    );
    setStatusMessage('Đã xuất CSV Nhật ký hằng ngày (mở trực tiếp trong Excel).');
  };

  const handleExportWeighCsv = () => {
    downloadBlob(
      exportWeighInsCsv(state),
      `tien-do-can-nang-${dateStamp}.csv`,
      'text/csv;charset=utf-8'
    );
    setStatusMessage('Đã xuất CSV Tiến độ cân nặng.');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setImportCandidate(parseBackupJson(text));
    };
    reader.onerror = () => {
      setImportCandidate({
        ok: false,
        error: 'Không thể đọc tệp từ thiết bị. Vui lòng kiểm tra quyền truy cập tệp và thử lại.',
      });
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const confirmImport = () => {
    if (importCandidate?.ok) {
      importAppState(importCandidate.state);
      setImportCandidate(null);
      setStatusMessage('Đã khôi phục dữ liệu từ tệp sao lưu thành công.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt và Sao lưu dữ liệu"
    >
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#DFE7E2] bg-white shadow-2xl dark:border-[#21352D] dark:bg-[#101B16] sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DFE7E2] px-5 py-4 dark:border-[#21352D]">
          <div>
            <h2 className="text-lg font-bold">Cài đặt & Sao lưu dữ liệu</h2>
            <p className="text-xs text-[#51635B] dark:text-[#94AAA0]">
              Lưu 100% trên trình duyệt thiết bị (localStorage)
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSettingsOpen(false);
              setConfirmReset(false);
              setImportCandidate(null);
            }}
            aria-label="Đóng cài đặt"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#51635B] hover:bg-[#EEF7F3] dark:text-[#94AAA0] dark:hover:bg-[#182B23]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {statusMessage && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#B7DFCE] bg-[#EEF7F3] px-3.5 py-2.5 text-sm text-[#135D43] dark:border-[#1E4738] dark:bg-[#10261E] dark:text-[#6EE7B7]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                className="text-xs underline"
              >
                Ẩn
              </button>
            </div>
          )}

          {/* Section 1: Theme */}
          <div className="flex items-center justify-between rounded-2xl border border-[#DFE7E2] bg-[#F8FAF8] p-4 dark:border-[#21352D] dark:bg-[#15241E]">
            <div>
              <div className="text-sm font-semibold">Giao diện Sáng / Tối (Dark Mode)</div>
              <div className="text-xs text-[#51635B] dark:text-[#94AAA0]">
                Dịu mắt khi check-in buổi tối muộn
              </div>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-xl bg-[#135D43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
            >
              {state.theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" />
                  Đang dùng Tối
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  Đang dùng Sáng
                </>
              )}
            </button>
          </div>

          {/* Section 2: Personal Profile */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#135D43] dark:text-[#34D399]">
              1. Hồ sơ cá nhân & Mục tiêu tự tính
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">Giới tính</span>
                <select
                  value={state.profile.gender}
                  onChange={(e) =>
                    updateProfile({ gender: e.target.value as 'male' | 'female' })
                  }
                  className="w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                >
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">Tuổi (14–90)</span>
                <input
                  type="number"
                  min={14}
                  max={90}
                  value={draft.age}
                  onChange={(e) => setDraft((p) => ({ ...p, age: e.target.value }))}
                  onBlur={() => commitField('age', 14, 90, true)}
                  className="tabular-nums w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">Chiều cao (cm)</span>
                <input
                  type="number"
                  min={120}
                  max={220}
                  value={draft.heightCm}
                  onChange={(e) => setDraft((p) => ({ ...p, heightCm: e.target.value }))}
                  onBlur={() => commitField('heightCm', 120, 220, true)}
                  className="tabular-nums w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">Cân bắt đầu (kg)</span>
                <input
                  type="number"
                  step={0.1}
                  min={35}
                  max={250}
                  value={draft.startWeightKg}
                  onChange={(e) => setDraft((p) => ({ ...p, startWeightKg: e.target.value }))}
                  onBlur={() => commitField('startWeightKg', 35, 250, false)}
                  className="tabular-nums w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">Mục tiêu (kg)</span>
                <input
                  type="number"
                  step={0.1}
                  min={35}
                  max={250}
                  value={draft.targetWeightKg}
                  onChange={(e) => setDraft((p) => ({ ...p, targetWeightKg: e.target.value }))}
                  onBlur={() => commitField('targetWeightKg', 35, 250, false)}
                  className="tabular-nums w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">
                  Trần chi tiêu/ngày (đ)
                </span>
                <input
                  type="number"
                  step={5000}
                  min={30000}
                  max={1000000}
                  value={draft.dailyBudgetVnd}
                  onChange={(e) => setDraft((p) => ({ ...p, dailyBudgetVnd: e.target.value }))}
                  onBlur={() => commitField('dailyBudgetVnd', 30000, 1000000, true)}
                  className="tabular-nums w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DFE7E2] px-3 py-2 text-xs dark:border-[#263C33]">
                <input
                  type="checkbox"
                  checked={!state.profile.hasFridge}
                  onChange={(e) => updateProfile({ hasFridge: !e.target.checked })}
                  className="accent-[#135D43]"
                />
                <span>Không có tủ lạnh (bật cảnh báo đồ tươi)</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DFE7E2] px-3 py-2 text-xs dark:border-[#263C33]">
                <input
                  type="checkbox"
                  checked={state.profile.kneeSensitivity}
                  onChange={(e) => updateProfile({ kneeSensitivity: e.target.checked })}
                  className="accent-[#135D43]"
                />
                <span>Nhạy cảm khớp gối</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DFE7E2] px-3 py-2 text-xs dark:border-[#263C33]">
                <input
                  type="checkbox"
                  checked={state.profile.mildHeadache}
                  onChange={(e) => updateProfile({ mildHeadache: e.target.checked })}
                  className="accent-[#135D43]"
                />
                <span>Hơi đau đầu nhẹ (nhắc nước & huyết áp)</span>
              </label>
            </div>

            <div className="rounded-2xl border border-[#C5E2D4] bg-[#EEF7F3] p-3.5 dark:border-[#1E4738] dark:bg-[#10261E]">
              <div className="mb-2 text-xs font-semibold text-[#135D43] dark:text-[#6EE7B7]">
                Chỉ số tự tính theo công thức Mifflin-St Jeor (tham khảo, không cần đếm calo hằng ngày)
              </div>
              <div className="grid grid-cols-3 gap-2 text-center sm:grid-cols-6">
                {[
                  { label: 'BMI', val: previewMetrics.currentBmi.toFixed(1) },
                  { label: 'BMR', val: `${previewMetrics.bmrKcal}` },
                  { label: 'TDEE', val: `${previewMetrics.tdeeKcal}` },
                  { label: 'Calo ngầm', val: `${previewMetrics.targetKcal}` },
                  { label: 'Đạm/ngày', val: `${previewMetrics.targetProteinG}g` },
                  { label: 'Nước/ngày', val: `${previewMetrics.targetWaterL}L` },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-white/90 px-2 py-1.5 dark:bg-[#152D24]"
                  >
                    <div className="text-[11px] text-[#51635B] dark:text-[#94AAA0]">
                      {item.label}
                    </div>
                    <div className="tabular-nums text-sm font-bold text-[#14221C] dark:text-[#ECF3EF]">
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Active Campaign */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#135D43] dark:text-[#34D399]">
                2. Chặng mục tiêu đang chạy (Nhật ký vẫn ghi vô hạn ngày)
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCampaignError(null);
                  updateCampaign(DEFAULT_CAMPAIGN);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#135D43] hover:underline dark:text-[#34D399]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Khôi phục lịch Tết 2027
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-xs sm:col-span-3">
                <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">Tên chặng mục tiêu</span>
                <input
                  type="text"
                  value={state.campaign.name}
                  onChange={(e) => updateCampaign({ name: e.target.value })}
                  className="w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">Ngày bắt đầu</span>
                <input
                  type="date"
                  value={state.campaign.startDate}
                  onChange={(e) => handleCampaignDateChange('startDate', e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#51635B] dark:text-[#94AAA0]">Ngày đích (Mùng 1 Tết)</span>
                <input
                  type="date"
                  value={state.campaign.celebrationDate}
                  onChange={(e) => handleCampaignDateChange('celebrationDate', e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#DFE7E2] bg-white px-3 py-2 text-sm dark:border-[#263C33] dark:bg-[#162620]"
                />
              </label>
              <div className="flex items-end text-xs text-[#51635B] dark:text-[#94AAA0]">
                Trần ăn: {formatVnd(state.profile.dailyBudgetVnd)}/ngày
              </div>
            </div>
            {campaignError && (
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B] dark:border-[#5C2024] dark:bg-[#2A1315] dark:text-[#FCA5A5]">
                {campaignError}
              </div>
            )}
          </div>

          {/* Section 4: Backup & Restore */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#135D43] dark:text-[#34D399]">
              3. Sao lưu & Khôi phục giữa Điện thoại / Máy tính
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#135D43] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4834] dark:bg-[#2BB682] dark:text-[#082218]"
              >
                <Download className="h-4 w-4" />
                Xuất sao lưu JSON đầy đủ
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#135D43] px-4 py-2.5 text-sm font-semibold text-[#135D43] hover:bg-[#EEF7F3] dark:border-[#34D399] dark:text-[#34D399] dark:hover:bg-[#16362A]"
              >
                <Upload className="h-4 w-4" />
                Nhập khôi phục JSON
              </button>
              <button
                type="button"
                onClick={handleExportDailyCsv}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#DFE7E2] px-4 py-2 text-xs font-medium hover:bg-[#F4F7F5] dark:border-[#263C33] dark:hover:bg-[#182B23]"
              >
                <FileSpreadsheet className="h-4 w-4 text-[#135D43] dark:text-[#34D399]" />
                Xuất CSV Nhật ký hằng ngày
              </button>
              <button
                type="button"
                onClick={handleExportWeighCsv}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#DFE7E2] px-4 py-2 text-xs font-medium hover:bg-[#F4F7F5] dark:border-[#263C33] dark:hover:bg-[#182B23]"
              >
                <FileSpreadsheet className="h-4 w-4 text-[#B97D19] dark:text-[#F0BA49]" />
                Xuất CSV Lịch sử cân nặng
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />

            {importCandidate && !importCandidate.ok && (
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#991B1B] dark:border-[#5C2024] dark:bg-[#2A1315] dark:text-[#FCA5A5]">
                {importCandidate.error}
              </div>
            )}

            {importCandidate && importCandidate.ok && (
              <div className="rounded-xl border border-[#F0D58C] bg-[#FEF9EA] p-3.5 text-xs dark:border-[#4A3B18] dark:bg-[#231D10]">
                <p className="font-semibold text-[#664106] dark:text-[#FCE7A8]">
                  Tệp JSON hợp lệ! Sẵn sàng khôi phục:
                </p>
                <p className="mt-1 text-[#734E0E] dark:text-[#E7CA7F]">
                  {importCandidate.summary.dailyCount} ngày nhật ký ·{' '}
                  {importCandidate.summary.weighInCount} lần cân ·{' '}
                  {importCandidate.summary.workoutCount} buổi tập ·{' '}
                  {importCandidate.summary.healthCount} sổ sức khỏe.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={confirmImport}
                    className="rounded-lg bg-[#135D43] px-3 py-1.5 font-semibold text-white"
                  >
                    Xác nhận ghi đè dữ liệu hiện tại
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportCandidate(null)}
                    className="rounded-lg border border-[#D4B668] px-3 py-1.5 font-medium"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Section 5: Demo & Reset */}
          <div className="space-y-3 border-t border-[#DFE7E2] pt-4 dark:border-[#21352D]">
            <h3 className="text-sm font-bold text-[#135D43] dark:text-[#34D399]">
              4. Dữ liệu mẫu xem thử & Đặt lại ban đầu
            </h3>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  loadDemoData();
                  setStatusMessage('Đã nạp dữ liệu mẫu 45 ngày (Tuần 7 — giả lập 14/01/2027).');
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D49424] bg-[#FEF9EA] px-4 py-2.5 text-xs font-semibold text-[#734E0E] hover:bg-[#FDF0CC] dark:border-[#7B5A18] dark:bg-[#261F10] dark:text-[#F8D98A]"
              >
                <Database className="h-4 w-4" />
                Nạp dữ liệu mẫu để xem thử (Tuần 7)
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] dark:border-[#5C2024] dark:bg-[#2A1315] dark:text-[#FCA5A5]"
                >
                  <Trash2 className="h-4 w-4" />
                  Xóa về ban đầu
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#F87171] bg-[#FEF2F2] px-3 py-2 text-xs dark:bg-[#2A1315]">
                  <AlertTriangle className="h-4 w-4 text-[#DC2626]" />
                  <span className="font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    Chắc chắn xóa toàn bộ nhật ký?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      resetAllData();
                      setConfirmReset(false);
                      setStatusMessage('Đã xóa toàn bộ nhật ký về trạng thái sạch ban đầu.');
                    }}
                    className="rounded-lg bg-[#DC2626] px-2.5 py-1 font-semibold text-white"
                  >
                    Xác nhận xóa
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-[#E5B4B4] px-2.5 py-1 font-medium"
                  >
                    Hủy
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
