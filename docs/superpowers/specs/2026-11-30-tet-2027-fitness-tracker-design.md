# Tài liệu Thiết kế — Web App Theo Dõi Giảm Cân & Tập Luyện Hằng Ngày (Chặng Tết Nguyên Đán 2027)

- **Ngày lập:** 30/11/2026
- **Trạng thái:** Chờ phê duyệt
- **Ngôn ngữ giao diện:** 100% tiếng Việt tự nhiên
- **Phạm vi triển khai:** 100% client-side SPA (React + TypeScript + Vite + Tailwind CSS + Recharts + Lucide Icons), lưu bền vững qua `localStorage`, sẵn sàng deploy tĩnh lên Vercel / Netlify / Cloudflare Pages, kèm cấu hình PWA cơ bản.

---

## 1. Mục tiêu, Bối cảnh & Ranh giới sản phẩm

### 1.1. Mục đích cốt lõi (Why)
Xây dựng một ứng dụng web theo dõi giảm mỡ bền vững, kỷ luật cao và thao tác siêu nhanh (check-in 10 giây trên điện thoại bằng 1 tay), phục vụ trực tiếp hoàn cảnh thực tế:
- Người dùng mặc định: **Nam, 22 tuổi · 167 cm · 115,0 kg (BMI ≈ 41,2)**, ngồi máy tính nhiều, **đôi khi mỏi khớp gối**, **hơi đau đầu nhẹ**, giờ ngủ thất thường (`01:00–02:00`), **KHÔNG CÓ TỦ LẠNH**, ngân sách ăn **60.000 – 90.000 VNĐ/ngày** (trần mặc định 90k/ngày), quỹ thời gian vận động tối giản.
- Không bắt người dùng đếm từng gam calo thủ công hằng ngày ở bước check-in, nhưng ở **Tab Thực Đơn** lại siết kỷ luật rất chặt theo khẩu phần gam, công thức nấu rõ ràng và cảnh báo macro/ngân sách tự động.
- Không bị khóa cứng trong một khoảng ngày duy nhất: ứng dụng vận hành như **app theo dõi sức khỏe & vận động hằng ngày dài hạn (vô hạn ngày)**, đồng thời gắn mặc định **Chặng mục tiêu trước Tết Đinh Mùi 2027 (`01/12/2026 → 06/02/2027`, 67 ngày / 9,5 tuần, mục tiêu giảm 3–5 kg về 110,0 kg vào Tuần 8 rồi giữ cân qua Tết)**.

### 1.2. Mục tiêu (Goals)
1. Check-in hằng ngày ≤ 10 giây trên điện thoại, tự đồng bộ thông minh giữa nước uống ↔ Thói quen 1 và buổi tập ↔ Thói quen 4, nhưng luôn cho người dùng ghi đè bằng tay.
2. Bảo vệ tuyệt đối khớp gối và an toàn sức khỏe (cảnh báo đỏ các động tác cấm ở mức BMI cao/gối nhạy cảm, nhắc đo huyết áp tuần đầu, cảnh báo sớm qua Auto-Coach).
3. Toàn bộ thực đơn và danh sách đi chợ tuân thủ điều kiện **Không có tủ lạnh** (chỉ đồ trữ phòng, rau củ bền, đồ tươi mua lẻ nấu ăn ngay trong buổi — nhắc không để thịt cá nấu thừa qua đêm), có tự động đề xuất món thay thế chuẩn macro, hướng dẫn nấu từng bước ≤ 15 phút và liên kết video YouTube không bao giờ hỏng link.
4. Thư viện vận động mở rộng cho mọi người (không bó hẹp 1 bộ môn): giữ mạch Calisthenics 15p hạ cấp độ có đồng hồ lai làm mặc định, bổ sung thư viện hoạt động đa dạng an toàn gối + tự ghi hoạt động tùy ý.
5. Lưu bền vững 100% ở `localStorage`, Sao lưu/Khôi phục JSON có kiểm tra hợp lệ, xuất CSV mở tốt trong Excel tiếng Việt (UTF-8 BOM), có chế độ Nạp dữ liệu mẫu Tuần 7 và Xóa về ban đầu.

### 1.3. Ngoài phạm vi (Non-goals) & Điều cấm kỵ (Anti-goals)
- **Non-goals:** Không xây dựng backend/database/tài khoản đăng nhập server; không gọi API bên thứ ba đòi API key; không làm mạng xã hội chia sẻ công khai; không tích hợp cảm biến sức khỏe phần cứng (Apple Health/Google Fit).
- **Anti-goals (nếu vi phạm coi như thất bại):**
  - Tuyệt đối KHÔNG gợi ý chạy bộ, nhảy dây, burpees, HIIT nhảy, squat sâu, hít đất sàn sớm cho người dùng ở mức 115 kg / có cờ nhạy cảm khớp gối.
  - Tuyệt đối KHÔNG khuyến nghị nhịn ăn cực đoan, cắt sạch tinh bột đột ngột, hoặc đề xuất trữ thịt cá chín qua đêm khi không có tủ lạnh.
  - Tuyệt đối KHÔNG để lỗi lệch múi giờ UTC (dùng `toISOString().slice(0, 10)` làm nhảy ngày ở múi giờ Việt Nam UTC+7).
  - Tuyệt đối KHÔNG để bộ đếm Micro-break 60p hoặc đồng hồ tập bị trôi/dừng khi người dùng chuyển tab trình duyệt hoặc chuyển tab trong app.

---

## 2. Lựa chọn Kiến trúc (Approaches)

Đã cân nhắc 2 hướng tổ chức mã nguồn trên nền **React + TypeScript + Vite + Tailwind CSS + Recharts + Lucide Icons** (loại bỏ IndexedDB vì yêu cầu dùng `localStorage` và dung lượng nhật ký nhiều năm chỉ vài chục KB):

- **Hướng A (Đã chọn) — Domain thuần TypeScript (`src/domain/`) + 2 React Context tách biệt (`AppStateContext` & `TimerContext`) + kiểm thử đơn vị bằng Vitest:**
  - Tách 100% logic công thức, trục thời gian, Auto-Coach, đề xuất thực đơn, kiểm tra JSON/CSV ra khỏi React UI để kiểm thử tự động độc lập.
  - Tách riêng `TimerContext` (chạy nhịp 1 giây theo mốc `Date.now()` cho Micro-break 60p và đồng hồ tập) để không gây vẽ lại biểu đồ Recharts hay Heatmap mỗi giây.
  - **Lý do chọn:** Không kéo thêm thư viện quản lý state ngoài, nhẹ, toàn bộ dữ liệu nằm gọn trong 1 cây state chuẩn hóa có `schemaVersion` giúp Export/Import JSON và đồng bộ chéo giữa các module cực kỳ tin cậy.
- **Hướng B (Không chọn) — Zustand + `persist` chia nhiều store theo từng tab:**
  - Phải thêm dependency ngoài và ghép tay nhiều slice khi Export/Import JSON hoặc đồng bộ liên kết chéo (Profile → Thực đơn → Auto-Coach).

---

## 3. Mô hình Dữ liệu & Lưu trữ (`src/domain/types.ts` & `storage.ts`)

### 3.1. Quy ước Ngày, Múi giờ & Ngày tham chiếu Dữ liệu mẫu
- Mọi khóa ngày (`DateKey`) dùng chuỗi địa phương `YYYY-MM-DD` được sinh bởi hàm `getLocalDateKey(date = new Date())` từ `getFullYear() / getMonth() / getDate()`. Không dùng `Date.toISOString().slice(0, 10)`.
- Mọi tính toán cộng/trừ ngày thao tác trên ngày lịch địa phương (`new Date(y, m - 1, d)` đặt `12:00:00` để tránh mọi biên đổi giờ).
- **Ngày "Hôm nay" giả lập khi bật Dữ liệu mẫu *(quyết định thiết kế)*:** Khi `isDemoData === true` (Nạp dữ liệu mẫu Tuần 7 — 45 ngày `2026-12-01 → 2027-01-14`), toàn bộ ứng dụng nhận `todayKey = '2027-01-14'` qua `AppStateContext` (truyền xuống `timeline.ts`, `autoCoach.ts`, tính Streak/KPI, mặc định Dashboard và gợi ý 3 vòng Calisthenics) kèm banner vàng gọn ở đầu trang: *"Đang xem Dữ liệu mẫu (giả lập ngày 14/01/2027 — Tuần 7) · [Xóa về ban đầu]"*. Khi `isDemoData === false`, luôn dùng ngày thực tế của thiết bị `getLocalDateKey()`.

### 3.2. Cấu trúc State gốc (`AppState`, lưu tại key `gymday_tet2027_state_v1`)
```ts
export interface AppState {
  schemaVersion: 1;
  theme: 'light' | 'dark';
  isDemoData: boolean;
  profile: UserProfile;
  campaign: CampaignConfig;
  dailyLogs: Record<DateKey, DailyLog>;
  weighIns: WeighInEntry[];           // Khóa duy nhất theo date (YYYY-MM-DD)
  healthLogs: HealthLogEntry[];       // Mặc định gợi ý Lần 1 (Tuần 1), Lần 2 (Trước Tết) + thêm tự do
  workoutLogs: WorkoutLogEntry[];     // Mọi buổi tập Calisthenics / Thư viện / Tự ghi
  mealPlanOverrides: Record<WeekdayKey, Partial<Record<MealSlotKey, string>>>; // Ghi đè recipeId khi user đổi món
  mealDisciplineByDate: Record<DateKey, MealDisciplineChecks>;
  strictWeekendMode: boolean;         // false = cho phép Van xả T7 có kiểm soát (<=300 kcal), true = siết chặt 100%
  grocery: GroceryState;
  schedulePrefs: { wakeTime: string; sleepTime: string }; // Mặc định "06:30" & mốc ngủ giai đoạn
}
```

### 3.3. Chi tiết các thực thể chính
- **`UserProfile`** (giá trị mặc định):
  - `gender: 'male' | 'female'` (`'male'`)
  - `age: number` (`22`)
  - `heightCm: number` (`167`)
  - `startWeightKg: number` (`115.0`)
  - `targetWeightKg: number` (`110.0`)
  - `dailyBudgetVnd: number` (`90000`)
  - `hasFridge: boolean` (`false`)
  - `kneeSensitivity: boolean` (`true`)
  - `mildHeadache: boolean` (`true`)
- **`CampaignConfig`** (giá trị mặc định):
  - `name: string` (`"Trước Tết Nguyên Đán Đinh Mùi 2027"`)
  - `startDate: DateKey` (`"2026-12-01"`)
  - `celebrationDate: DateKey` (`"2027-02-06"`) — ngày đích; ngày kết thúc giai đoạn 4 luôn là `celebrationDate - 1 ngày` (`"2027-02-05"`, tổng 67 ngày).
- **`DailyLog`**:
  - `date: DateKey`
  - `waterMl: number` (mặc định `0`)
  - `hadLiquidCalories: boolean` (mặc định `false` — nếu bật `true`, Thói quen 1 sẽ cảnh báo không đạt trừ khi user tự bật)
  - `habits: { noLiquidAndWater: boolean; plateRule: boolean; noLateJunk: boolean; walkOrWorkout: boolean; caffeineAndSleep: boolean }`
  - `habitOverrides?: { noLiquidAndWater?: boolean; walkOrWorkout?: boolean }` *(lưu trạng thái user cố tình tắt tay để auto-sync không bật đè lại)*
  - `exerciseMinutes: number`
  - `foodSpendVnd: number | null`
  - `bodyStatus: 'ok' | 'knee_mild' | 'headache_mild' | 'tired_rest'`
  - `note: string`
  - `updatedAt: string`
- **`WeighInEntry`**:
  - `id: string`, `date: DateKey`, `weightKg: number`, `waistCm?: number`, `note?: string`, `isMilestone?: boolean`
- **`HealthLogEntry`**:
  - `id: string`, `label: string` (VD `"Lần 1 (Tuần 1)"`, `"Lần 2 (Trước Tết)"`, hoặc nhãn tự nhập), `date: DateKey`, `systolic?: number`, `diastolic?: number`, `kneeFatigue: number` (`1–10`), `headachePerWeek: number`, `note?: string`
- **`WorkoutLogEntry`**:
  - `id: string`, `date: DateKey`, `title: string`, `category: 'calisthenics' | 'cardio' | 'strength' | 'mobility' | 'neat' | 'custom'`, `durationMin: number`, `rounds?: number`, `pushupReps?: number`, `sitToStandReps?: number`, `plankSeconds?: number`, `kneeFeeling: 'ok' | 'mild_fatigue' | 'sharp_pain'`, `note?: string`, `createdAt: string`
- **`GroceryState`**:
  - `items: GroceryItem[]` (`id`, `name`, `group: 'pantry' | 'produce' | 'fresh'`, `unit`, `quantity`, `unitPriceVnd`, `proteinPerUnitG`, `bought`, `safetyNote?`)
  - `eatingOutMealsPerWeek: number` (`4`), `eatingOutPriceVnd: number` (`30000`), `eatingOutProteinG: number` (`25`)

### 3.4. Bền vững, Đồng bộ & Sao lưu
- Mọi thay đổi `AppState` tự động lưu vào `localStorage` ngay lập tức (an toàn với `try/catch` khi bộ nhớ đầy hoặc chế độ duyệt ẩn danh).
- Lắng nghe sự kiện `window.addEventListener('storage', ...)` để đồng bộ nếu mở 2 tab trình duyệt cùng lúc.
- **Khởi tạo sạch:** Lần đầu mở app hoàn toàn sạch (`dailyLogs: {}`, `weighIns: []`, `workoutLogs: []`, `healthLogs: []` — hiển thị sẵn 11 dòng mốc cân trống để nhập, Tuần 0 hiển thị cân bắt đầu tham chiếu `115,0 kg`).
- **Export JSON:** Xuất file `gymday-backup-YYYY-MM-DD.json` chứa trọn vẹn `AppState`.
- **Import JSON:** Kiểm tra nghiêm ngặt cấu trúc JSON (`schemaVersion`, kiểu dữ liệu `profile`, `campaign`, `dailyLogs`, `weighIns`, `grocery`), hiện bản tóm tắt số ngày nhật ký/số lần cân/số buổi tập sẽ khôi phục trước khi xác nhận ghi đè; báo lỗi tiếng Việt rõ ràng nếu file hỏng.
- **Export CSV:** Có 2 nút xuất CSV có ký tự BOM `\uFEFF` (mở trực tiếp trong Excel không lỗi dấu tiếng Việt):
  1. `nhat-ky-hang-ngay-YYYY-MM-DD.csv` (Ngày, Điểm/5, Đánh giá, Nước ml, 5 cột thói quen, Phút vận động, Chi tiêu VNĐ, Tình trạng gối/đầu, Ghi chú).
  2. `tien-do-can-nang-YYYY-MM-DD.csv` (Ngày, Mốc, Cân nặng thực tế kg, Mục tiêu kế hoạch kg, Vòng bụng cm, Ghi chú).

---

## 4. Công thức & Logic Nghiệp vụ Thuần túy (`src/domain/`)

### 4.1. Công thức Sức khỏe & Mục tiêu (`formulas.ts`)
Dùng `currentWeightKg = latestWeighIn?.weightKg ?? profile.startWeightKg` cho chỉ số trực tiếp (và hiển thị song song `startBMI` theo `profile.startWeightKg`):
- `BMI = round1(weight / (heightCm / 100) ** 2)` → mặc định `115 / 1.67² = 41.2`
- `BMR (Mifflin-St Jeor)`:
  - Nam: `10 * weight + 6.25 * heightCm - 5 * age + 5` → `2088.75 ≈ 2.089 kcal`
  - Nữ: `10 * weight + 6.25 * heightCm - 5 * age - 161`
- `TDEE = Math.round(bmrRaw * 1.25)` → `2.611 kcal`
- `Calo ngầm = Math.max(profile.gender === 'male' ? 1500 : 1200, Math.round(tdeeRaw - 550))` → `2.061 kcal`
- `Đạm mục tiêu (g/ngày) = Math.round(Math.max(60, (heightCm - 100) * 1.8))` → `121 g/ngày`
- `Nước mục tiêu (lít/ngày) = Math.min(3.5, Math.round(weight * 0.028 * 10) / 10)` → `3,2 lít/ngày` (`3200 ml`)

### 4.2. Trục thời gian, 4 Giai đoạn & 11 Mốc cân (`timeline.ts`)
- **Mặc định Tết 2027 (`2026-12-01` → `2027-02-05`, đích `2027-02-06`, 67 ngày):**
  1. **GĐ 1 — Làm quen & Cắt rò rỉ calo:** `01/12/2026 – 14/12/2026` (14 ngày, Tuần 1–2) · Ngủ `Trước 01:00` · Đi bộ `15p` · Calisthenics `2 vòng`
  2. **GĐ 2 — Vào guồng ổn định:** `15/12/2026 – 11/01/2027` (28 ngày, Tuần 3–6) · Ngủ `Trước 00:30` (15/12–28/12) → `Trước 00:00` (29/12–11/01) · Đi bộ `20p` · Calisthenics `2 vòng` (Tuần 3–4) → `3 vòng` (Tuần 5–6)
  3. **GĐ 3 — Về đích sớm mục tiêu:** `12/01/2027 – 25/01/2027` (14 ngày, Tuần 7–8) · Ngủ `Quanh 23:30` · Đi bộ `20p` · Calisthenics `3 vòng`
  4. **GĐ 4 — Đệm cận Tết & Giữ cân:** `26/01/2027 – 05/02/2027` (11 ngày, 1,5 tuần) · Ngủ `Quanh 23:30` · Chế độ Giữ cân (0 tăng ngược)
- **Khi đổi `startDate` hoặc `celebrationDate` trong Cài đặt:**
  - Nếu khớp mặc định `2026-12-01 → 2027-02-06`, dùng nguyên mốc chính xác phía trên.
  - Nếu tùy chỉnh (tối thiểu 14 ngày): tự chia lại 4 giai đoạn liên tiếp theo đúng tỷ lệ `14:28:14:11` (không hở ngày, không trùng ngày), và sinh danh sách mốc cân gồm `startDate` (Tuần 0) + mọi sáng Chủ Nhật giữa `startDate` và `celebrationDate` + `celebrationDate` (Ngày đích).
- **Mốc đặc biệt trên lịch:**
  - `2027-01-01`: Tết Dương lịch
  - `2027-01-24` & `2027-01-25` (hoặc cuối GĐ 3 nếu đổi lịch): Chốt 8 tuần giảm chính
  - `2027-01-30`: 23 tháng Chạp – Ông Công Ông Táo
  - `2027-02-05`: 29 Tết – Giao thừa
  - `2027-02-06`: Mùng 1 Tết Đinh Mùi
- **Đường cân nặng Mục tiêu kế hoạch (`getPlannedWeightOnDate`):**
  - Giảm tuyến tính từ `profile.startWeightKg` tại `startDate` về `profile.targetWeightKg` tại ngày Chủ Nhật chốt GĐ 3 (`2027-01-24` với lịch mặc định), sau đó giữ phẳng ngang `profile.targetWeightKg` xuyên suốt GĐ 4 tới `celebrationDate` và về sau.
- **Trạng thái ngoài khung chặng (Nhật ký vô hạn):**
  - Trước `startDate` (ví dụ `30/11/2026`): Header hiện *"Chuẩn bị khởi hành · Còn X ngày tới ngày bắt đầu · Còn Y ngày tới Mùng 1 Tết"*, vẫn cho chấm công đầy đủ ngày hôm nay và bất kỳ ngày nào.
  - Trong chặng: *"Ngày thứ X/67 · GĐ K · Mốc ngủ: ..."*.
  - Sau `celebrationDate`: *"Chế độ duy trì hằng ngày"* — nhật ký, cân nặng và tập luyện tiếp tục vô hạn không bị khóa.

### 4.3. Quy tắc Chấm điểm & Đồng bộ Check-in 10 giây
- Điểm ngày = số thói quen bật `true` trên tổng 5 thói quen:
  - `≥ 4/5` → **ĐẠT** (Xanh Emerald)
  - `3/5` → **GẦN ĐẠT** (Vàng Amber)
  - `≤ 2/5` (khi ngày đã có tương tác ghi nhận) → **CẦN CHỈNH** (Đỏ Rose)
  - Chưa tương tác → **Chưa ghi** (Xám Slate)
- **Auto-sync thông minh (luôn cho ghi đè tay):**
  - Bấm `+250ml` / `+500ml`: khi `waterMl >= targetWaterMl` và `!hadLiquidCalories` và user chưa tự tắt tay (`!habitOverrides.noLiquidAndWater`), tự động bật `habits.noLiquidAndWater = true`. Nếu user bật cờ `"Lỡ uống đồ ngọt / calo lỏng"`, tự tắt `habits.noLiquidAndWater = false` (kèm nhắc nhẹ).
  - Hoàn thành bài tập / ghi hoạt động ở Tab 5 cho ngày `D`: tự cộng `durationMin` vào `dailyLogs[D].exerciseMinutes`; nếu tổng `exerciseMinutes >= 15` và user chưa tắt tay (`!habitOverrides.walkOrWorkout`), tự động bật `habits.walkOrWorkout = true`.
- **Chuỗi Streak:** Đếm số ngày liên tiếp đạt `≥ 4/5` tính ngược từ hôm nay (nếu hôm nay chưa chốt xong nhưng hôm qua ĐẠT thì vẫn giữ chuỗi từ hôm qua, không làm mất streak oan vào buổi sáng).

### 4.4. Bộ tính Lịch ăn Linh hoạt theo Giờ dậy (`mealSchedule.ts`)
- Đầu vào: `wakeTime` (chọn nhanh `06:30`, `08:00`, `10:30` hoặc nhập tự do `HH:MM`) và `sleepTime` (mặc định bằng mốc ngủ giai đoạn hiện tại, VD `01:00`, xử lý đúng qua nửa đêm bằng cách cộng +24h khi `sleepMinutes < wakeMinutes`).
- Luôn hiển thị thẻ nổi bật: **Cắt caffeine lúc `15:00`** (ghi chú thêm nếu dậy ≥ 10:00: ưu tiên uống cà phê trước `14:30`).
- **Nhánh dậy sớm / vừa (`wakeTime < 09:30` — 3 bữa chuẩn):**
  - Bữa sáng (đồ trữ phòng): `wake + 45p`
  - Bữa trưa: `max(Bữa sáng + 4h, 11:30)` (gợi ý khung `11:30–13:00`)
  - Bữa tối (kết thúc ≥ 2,5–3h trước ngủ): `min(Bữa trưa + 5h30p, sleep - 3h)`
  - Cứu đói khuya (chỉ khi đói thật): `< 150 kcal` (trứng luộc / ổi / sữa UHT 180ml)
- **Nhánh dậy muộn (`wakeTime >= 09:30` — 2 bữa chính + 1 bữa đệm đạm):**
  - Bữa 1 (Gộp Sáng–Trưa): `wake + 45p` (VD dậy `10:30` → `11:15`)
  - Bữa đệm nhẹ giàu đạm: `Bữa 1 + 4h15p` (VD `~15:30`)
  - Bữa tối: trong khung `sleep - 3h` đến `sleep - 2h30p` (đảm bảo ngưng ăn ≥ 2,5h trước ngủ)

### 4.5. Auto-Coach Toàn diện (`autoCoach.ts`)
- **Phân tích từng mốc cân tuần *(quyết định thiết kế về dữ liệu & thứ tự ưu tiên)*:**
  - Biểu đồ vẽ **toàn bộ** mọi bản ghi cân nặng (cả 11 mốc lẫn ngày cân tự thêm).
  - Tuy nhiên, để tránh nhiễu dao động nước 1–2 ngày làm phóng đại tốc độ giảm cân khi quy đổi `weeklyRate = delta / (daysBetween / 7)`, bộ chẩn đoán tuần chỉ tính tốc độ tuần trên các cặp bản ghi cách nhau **≥ 5 ngày** (nếu người dùng ghi thêm cân giữa tuần cách lần trước < 5 ngày, dòng đó gắn nhãn *"Đo tham khảo giữa tuần — chờ đủ ≥ 5 ngày để chẩn đoán xu hướng"*). Nếu bỏ lỡ 1 Chủ Nhật, tự động so với lần cân gần nhất trước đó (≥ 5 ngày).
  - **Thứ tự ưu tiên chẩn đoán (An toàn sức khỏe lên trên hết):**
    1. **Giai đoạn Cận Tết (GĐ 4 / từ Tuần 9 → Mùng 1):** `delta <= +0.5 kg` → Xanh: *"Giữ cân xuất sắc qua mùa tiệc!"*; `delta > +0.5 kg` → Vàng: *"Cân nhích nhẹ mùa tiệc (+X,X kg) — Quay lại Quy tắc Đĩa Ăn, đủ nước và đi bộ 20p trong 2 ngày tới."*
    2. **Ưu tiên an toàn — Giảm quá nhanh (từ Tuần 2 trở đi):** tốc độ giảm `> 1.5 kg/tuần` → Vàng/Cam: *"Giảm hơi nhanh (>1,5 kg/tuần) — Đảm bảo ăn đủ ~[proteinTarget]g đạm/ngày & không bỏ bữa để giữ cơ và tránh đau đầu."* *(luôn cảnh báo kể cả khi số ngày ĐẠT thấp, tránh trường hợp nhịn ăn).*
    3. **Cổng kỷ luật — Tuân thủ thấp:** `passDays < 4` trong cửa sổ 7 ngày của tuần đó (hoặc tỷ lệ `< 57%` với tuần thiếu ngày như Tuần 1) → Vàng: *"Kéo tỷ lệ tuân thủ lên ≥ 4–5 ngày/tuần trước khi siết ăn."*
    4. **Chững cân 2 tuần liên tiếp:** 2 mốc cân hợp lệ (≥ 5 ngày) liên tiếp đều có `delta >= -0.1 kg` **VÀ** cả 2 tuần đều đạt tuân thủ cao (`≥ 5 ngày ĐẠT/tuần` hoặc `≥ 70%`) → Cam: *"Chững 2 tuần dù kỷ luật tốt: Giảm 1/3 chén cơm tối hoặc tăng đi bộ thêm 5 phút/ngày."*
    5. **Đúng nhịp an toàn:** tốc độ giảm `0.3 – 1.2 kg/tuần` → Xanh: *"Đúng nhịp an toàn — Giữ nguyên chiến lược!"*
    6. **Các khoảng chuyển tiếp** (`1.2 < loss <= 1.5 kg/tuần`, hoặc chững tuần đầu tiên chưa đủ 2 tuần liên tiếp): đưa khuyến nghị nhẹ nhàng rõ ràng để không bao giờ trống chẩn đoán.
- **Quét chéo An toàn Sức khỏe & Kỷ luật (7–14 ngày gần nhất tính đến `todayKey` + Sổ sức khỏe):**
  - **Cảnh báo khớp gối (ưu tiên đau nhói tức thì):** Chỉ cần **≥ 1 buổi tập** trong 7 ngày gần nhất ghi `kneeFeeling === 'sharp_pain'` → kích hoạt **NGAY LẬP TỨC** cảnh báo đỏ yêu cầu dừng động tác gây nhói và chuyển sang bài tải gối = 0. Đối với mỏi nhẹ (`knee_mild` / `mild_fatigue`), kích hoạt khi `≥ 3` lần trong 7 ngày HOẶC Sổ sức khỏe ghi `kneeFatigue ≥ 6/10`.
  - **Cảnh báo đau đầu:** Khi `profile.mildHeadache` bật hoặc ghi `headache_mild` ≥ 3 ngày gần đây / `headachePerWeek ≥ 3` → nhắc rà soát lượng nước (~3,2L), không cắt tinh bột đột ngột, giữ mốc caffeine `15:00`, đo huyết áp.
  - **Cảnh báo huyết áp:** Nếu chưa ghi lần đo nào ở Tuần 1+ (khi `mildHeadache` bật hoặc BMI ≥ 30) → nhắc đo 1 lần; nếu đã ghi `systolic ≥ 140` hoặc `diastolic ≥ 90` mmHg → cảnh báo đỏ y tế: nghỉ 5 phút đo lại ngày khác, trao đổi bác sĩ, tuyệt đối không nín thở khi Plank.
  - **Cảnh báo kỷ luật ăn & chi tiêu:** Nếu TB chi tiêu 7 ngày gần nhất `> dailyBudgetVnd` hoặc tỷ lệ đạt Thói quen 2 (Đĩa Ăn) `< 50%` → nhắc đối chiếu Tab 3 & Tab 4.

### 4.6. Tác động của các cờ Hồ sơ (`hasFridge`, `kneeSensitivity`, `mildHeadache`) *(quyết định thiết kế)*
- 3 cờ này giữ nguyên bộ công thức 0 tủ lạnh, danh mục đi chợ và thư viện bài tập an toàn gối làm nền tảng chung, đồng thời điều chỉnh **mức độ cảnh báo, checklist và nhắc nhở chủ động**:
  - `hasFridge === false` (mặc định): hiển thị nổi bật cảnh báo đỏ an toàn thực phẩm *"KHÔNG để thịt cá nấu thừa qua đêm"* ở Tab 3 & Tab 4 và khóa bước checklist không trữ thừa; khi đổi sang `true`, chuyển cảnh báo đỏ đó thành ghi chú bảo quản tủ mát nhẹ nhàng.
  - `kneeSensitivity === true` **HOẶC** `currentBMI >= 30`: ghim cố định hộp cảnh báo đỏ các bài cấm ở đầu Tab 5 và kích hoạt quét cảnh báo gối trong Auto-Coach; chỉ khi cả hai đều không thỏa mới cho thu gọn hộp cảnh báo.
  - `mildHeadache === true`: bật thẻ nhắc đo huyết áp tuần đầu ở Dashboard và cảnh báo đau đầu chủ động trong Auto-Coach; nếu tắt, chỉ hiện cảnh báo khi người dùng thực tế ghi nhận triệu chứng đau đầu hoặc huyết áp cao.

---

## 5. Thiết kế Chi tiết 6 Module & Giao diện

### 5.1. Hệ thống Thị giác & Điều hướng (Health Journal cao cấp)
- **Bảng màu:**
  - **Light Mode:** Nền `#F5F7F5` (trắng ngả xô thơm nhẹ), thẻ `#FFFFFF` viền `#E2E8E3`, màu chính Xanh Rừng `#145C43` (Forest Emerald), nền nhấn nhạt `#E7F3EE`, điểm nhấn Vàng Ấm Tết `#C48A24` / nền vàng ấm `#FEF7E6` cho các mốc Tết & chuỗi Streak.
  - **Dark Mode:** Nền `#0C1411` (than lá thông dịu mắt ban đêm), thẻ `#13201B` viền `#22362E`, màu chính `#34D399`, Vàng Ấm Tết `#F2BE4F`.
- **Phông chữ:** `Be Vietnam Pro` (Google Fonts) kèm `tabular-nums` cho toàn bộ số liệu cân nặng, đồng hồ, calo, tiền VNĐ.
- **Điều hướng:**
  - **Mobile (`< 1024px`):** Sticky Header gọn (tiêu đề + badge đếm ngược Tết + nút chuyển Sáng/Tối + nút Cài đặt) + **Bottom Navigation Bar 5 tab chính** (`Hôm nay`, `Tiến độ`, `Thực đơn`, `Đi chợ`, `Tập & Ngủ`) tôn trọng `safe-area-inset-bottom`.
  - **Desktop (`>= 1024px`):** Sidebar trái cố định `260px` gồm thương hiệu, thẻ đếm ngược nhỏ, 5 tab chính, nút Cài đặt & Sáng/Tối ở đáy; vùng nội dung chính rộng thoáng `max-w-5xl`.
- **Thanh Micro-break 60 phút nổi xuyên suốt:** Khi đang bật (hoặc vừa hết giờ), hiển thị 1 thanh gọn nổi phía trên Bottom Nav (mobile) / góc dưới phải (desktop) với đồng hồ đếm ngược, nút Tạm dừng/Reset, và hộp nhắc đứng dậy 2 phút kèm âm thanh Web Audio dịu nhẹ + tùy chọn Notification trình duyệt.

### 5.2. Tab 1 — Hôm Nay & Tổng Quan (Dashboard)
1. **Hero Banner Đếm ngược:** Đếm ngược đến Mùng 1 Tết (`06/02/2027`), hiển thị rõ `Ngày thứ X/67 · Giai đoạn mấy · Mốc ngủ hôm nay` (hoặc banner Chuẩn bị khởi hành / Duy trì hằng ngày nếu ngoài chặng). Kèm thanh chọn ngày nhanh `< Hôm qua | Hôm nay | Chọn ngày >`.
2. **Thẻ nhắc sức khỏe tuần đầu** (tự ẩn khi đã ghi Lần 1 Huyết áp trong Sổ Sức Khỏe): nút bấm nhảy thẳng sang Sổ sức khỏe ở Tab 2.
3. **Thẻ Check-in Nhanh 10 Giây:**
   - 5 nút toggle cỡ lớn dễ chạm 1 tay; riêng Thói quen 1 nhúng sẵn thanh tiến độ nước (`ml / 3.200ml`), nút `+250ml`, `+500ml`, `-250ml` và nút gạt nhỏ *"Lỡ uống đồ ngọt"*; Thói quen 4 hiện badge cuối tuần `"+ 15p Calisthenics"` hoặc số phút đã đồng bộ từ Tab 5.
   - Huy hiệu điểm tức thì `X/5 — ĐẠT / GẦN ĐẠT / CẦN CHỈNH`.
   - Ô nhập nhanh: Phút vận động (kèm chip `15p / 20p / 35p`), Chi tiêu ăn hôm nay VNĐ (kèm chip `60k / 75k / 90k / TB giỏ chợ` và đổi cảnh báo đỏ nếu vượt trần), Tình trạng gối/đầu (4 nút pill), Ghi chú ngắn.
4. **Thẻ KPI 5 chỉ số:** Cân nặng hiện tại (+ BMI), Tổng đã giảm, Thanh tiến độ `% mục tiêu`, Chuỗi Streak & Tổng ngày ĐẠT, Chi tiêu ăn TB/ngày.
5. **Công cụ Lịch ăn Linh hoạt theo Giờ dậy** + **Thẻ điều khiển Micro-break 60 phút**.
6. **Lưới Lịch Heatmap:** Chuyển đổi giữa **`Chặng mục tiêu (67 ngày)`** (gắn icon sao/vàng cho 5 mốc lễ Tết) và **`Lịch theo tháng`** (lướt tự do mọi tháng/năm). Bấm vào bất kỳ ô ngày nào sẽ nạp ngày đó lên khu vực Check-in để xem hoặc chấm bù.

### 5.3. Tab 2 — Tiến Độ Tuần & Auto-Coach
1. **Thẻ Chẩn đoán Auto-Coach Toàn diện:** Hiển thị chẩn đoán tuần gần nhất nổi bật nhất + danh sách các cảnh báo chéo sức khỏe/kỷ luật (nếu có).
2. **2 Biểu đồ Recharts:**
   - Biểu đồ đường so sánh **Đường Mục tiêu kế hoạch** (nét đứt vàng/xám, giảm về 110 kg ở Tuần 8 rồi đi ngang) vs **Đường Cân nặng thực tế** (nét liền xanh emerald, nối mượt khi thiếu tuần).
   - Biểu đồ cột **Tỷ lệ ngày ĐẠT (%) theo 4 Giai đoạn** kèm nhãn số ngày `X/Y`.
3. **Bảng 11 Mốc Cân + Thêm Ngày Bất Kỳ:** Nhập trực tiếp Cân nặng (kg), Vòng bụng ngang rốn (cm — có nhãn nhắc đo 2 tuần/lần), tự hiện chênh lệch tuần, số ngày ĐẠT tuần đó và tag chẩn đoán mini. Có nút `"+ Ghi cân ngày bất kỳ"` để dùng vô hạn.
4. **Sổ Chỉ Số Sức Khỏe Cơ Bản:** Nhập/sửa Lần 1 (Tuần 1), Lần 2 (Trước Tết) và thêm lần đo mới (Huyết áp mmHg có phân loại ngưỡng tham khảo, Mỏi gối 1–10, Đau đầu lần/tuần) kèm khung lưu ý an toàn y tế rõ ràng.

### 5.4. Tab 3 — Thực Đơn Kỷ Luật Cao (0 Tủ Lạnh) & Tự Động Đề Xuất
1. **Thanh Kỷ Luật Dinh Dưỡng Ngày Đang Chọn *(quyết định thiết kế về cách tính & đồng bộ hồ sơ)*:**
   - Tổng dinh dưỡng chuẩn trong ngày được tính từ **3 bữa chính (Sáng + Trưa + Tối)** — mặc định đạt sát `~121g đạm · ~1.980–2.060 kcal · ~78.000–86.000đ/ngày`.
   - **Món cứu đói khuya (`<150 kcal`):** Hiển thị riêng ở khung thứ 4 dạng tùy chọn *"Chỉ dùng khi đói thật"*, mặc định **không cộng vào tổng 3 bữa chính**, kèm công tắc gạt nhanh `"Hôm nay có dùng món cứu đói"` để xem tổng cộng dồn khi thực sự ăn.
   - **Van xả Thứ 7 (`strictWeekendMode === false`):** Hiển thị như hạn mức bổ sung có kiểm soát (`+≤300 kcal`, 1 món/ly yêu thích) giúp nới trần cảnh báo calo riêng Thứ 7 thêm `+300 kcal` mà không phá kỷ luật T2–T6 & CN; khi bật `strictWeekendMode = true`, Thứ 7 áp dụng đúng trần siết chặt như mọi ngày khác.
   - **Thích ứng khi người dùng sửa Hồ sơ cá nhân:** Giữ nguyên khối lượng gam thực tế dễ nấu của ngân hàng ≥ 28 công thức (tránh ra số lẻ vô lý kiểu `137,4g` thịt), nút **"Tự động cân bằng lại chuẩn macro"** chọn tổ hợp 3 bữa gần mục tiêu nhất trong ngân sách; nếu mục tiêu hồ sơ tùy chỉnh lệch `> 12%` so với tổng 3 bữa, hiển thị thêm thẻ gợi ý tinh chỉnh khẩu phần trực quan (VD: *"Gợi ý theo hồ sơ của bạn: giảm 1/2 chén cơm trưa/tối (-100 kcal)"* hoặc *"Thêm 1 quả trứng luộc (+6g đạm)"*).
   - Tự bật cảnh báo kỷ luật đỏ/vàng nếu thay món làm hụt đạm (`< mục tiêu - 10g`), vượt calo (`> mục tiêu + 80`, cộng thêm `+300` vào T7 nếu mở Van xả) hoặc vượt trần ngân sách.
2. **Thẻ Quy tắc Đĩa Ăn & Bàn Tay + Checklist Kỷ luật Bữa ăn:** Minh họa trực quan tỷ lệ đĩa (Đạm `1,5–2 lòng bàn tay`, Rau `2 nắm tay`, Tinh bột `1 nắm tay gọn`, Dầu `≤1 đốt ngón cái`), thứ tự ăn `Nước → Rau → Đạm → Cơm`, và 5 ô tick kỷ luật hằng ngày (bao gồm nhắc không để thịt cá nấu thừa qua đêm).
3. **Thực Đơn Xoay Vòng 7 Ngày (T2 → CN, tự nổi bật hôm nay):**
   - Chia rõ 4 khung mỗi ngày: Sáng trữ phòng (`~15–20k`), Trưa quán chọn lọc/nấu nhanh (`~25–35k`), Tối mua lẻ nấu ngay (`~25–30k`), Món cứu đói khuya `<150 kcal` (0 tủ lạnh). Thứ 7 có nút chuyển giữa *Chế độ Siết chặt 100%* và *Van xả có kiểm soát (1 món ≤300 kcal)*.
   - **Ngân hàng ≥ 28 món ăn thực tế tại Việt Nam** (chia theo từng bữa, không cần tủ lạnh).
   - Mỗi thẻ bữa ăn có 3 thao tác ngay tại chỗ:
     - **Mở rộng "Cách chế biến (≤15p)"**: nguyên liệu chi tiết theo gam + tag bảo quản + 3–5 bước nấu ít dầu + mẹo kỷ luật giữ ngon.
     - **Nút "Đề xuất món khác"**: xoay sang món thay thế phù hợp macro & ngân sách trong ngân hàng công thức (lưu override vào `localStorage`).
     - **Nút "Video hướng dẫn (YouTube)"**: mở tab mới tìm kiếm chính xác tên món trên YouTube (`https://www.youtube.com/results?search_query=...`) để 100% không bao giờ lỗi link chết.
4. **Bảng Đổi Món Thông Minh (Smart Swaps):** So sánh trực quan kcal tiết kiệm được mỗi lần đổi và ước tính giảm bao nhiêu calo/tuần.
5. **Cẩm nang 1,5 Tuần Cận Tết:** Checklist tương tác 3 bước đi tiệc tất niên (lót dạ trước 30p → gắp rau/đạm trước → 1 bia xen 1 nước lọc) + 5 mẹo từ chối khéo trên mâm cơm gia đình về quê.

### 5.5. Tab 4 — Đi Chợ Không Tủ Lạnh (Máy Tính Ngân Sách)
- Thẻ tổng hợp trực tiếp: **Tổng giỏ tuần**, **Chi phí TB/ngày**, **Tổng đạm/tuần (TB g/ngày)**, huy hiệu xanh **TRONG NGÂN SÁCH** hoặc đỏ **VƯỢT NGÂN SÁCH** so với trần ngân sách/ngày trong hồ sơ.
- Danh sách chia 3 nhóm bảo quản có tag màu + cảnh báo an toàn thực phẩm nổi bật ở nhóm 3 (*"Đồ tươi mua lẻ nấu ngay trong buổi — KHÔNG để qua đêm"*).
- Tăng/giảm số lượng, sửa trực tiếp đơn giá VNĐ, thêm/xóa món, chỉnh số bữa ăn trưa ngoài/tuần (mặc định `4 × 30.000đ = 120.000đ`), tick **Đã mua**, nút **"Reset dấu tick cho tuần mới"** và **"Khôi phục danh mục gốc"**.

### 5.6. Tab 5 — Tập Luyện 0 Đồng Đa Dạng (An Toàn Gối) & Giấc Ngủ
1. **Hộp Cảnh Báo Đỏ An Toàn Khớp Gối:** Liệt kê 6 bài tuyệt đối tránh ở mức 115 kg (chạy bộ, nhảy dây, burpees, HIIT nhảy, squat sâu, hít đất sàn sớm) và nguyên tắc dừng ngay khi nhói khớp gối.
2. **Mạch Calisthenics Hạ Cấp Độ 15 Phút (Đồng hồ lai dẫn đường):**
   - Chọn số vòng (`2 vòng` Tuần 1–4 / `3 vòng` Tuần 5+, tự gợi ý theo tuần hiện tại) & thời gian nghỉ (`45s / 50s / 60s`).
   - Chạy lần lượt: Khởi động 3 phút (đếm ngược) → 5 bài tập (Chống đẩy tường/mép bàn, Đứng lên-Ngồi xuống ghế, Kéo khung cửa, Nằm nâng hông Glute Bridge — tải gối = 0: bấm *"Xong hiệp"* + ghi rep → tự chạy đếm ngược nghỉ; riêng Plank nghiêng tường/bàn chạy đếm ngược kèm nhắc thở đều) → Giãn cơ 2 phút (đếm ngược) → Form lưu kết quả buổi tập (số vòng, rep chống đẩy, rep ngồi đứng, giây plank, cảm giác gối) tự đồng bộ sang Tab 1.
3. **Thư viện Gợi ý Bài tập & Hoạt động Đa dạng cho mọi người (≥ 14 hoạt động an toàn gối):**
   - Lọc theo 4 nhóm: *Đi bộ & Cardio êm khớp*, *Kháng lực tại nhà*, *Giãn cơ văn phòng & Giảm đau đầu*, *Vận động đời thường (NEAT)*.
   - Mỗi thẻ có hướng dẫn kỹ thuật ngắn, mức tải gối, link YouTube tham khảo và nút **"Ghi nhanh đã tập"** (1 chạm ghi log & cộng phút vào Tab 1).
4. **"+ Tự Ghi Hoạt Động / Bài Tập Tùy Ý"** & **Nhật ký tập luyện gần đây** (xem tổng phút tuần, lịch sử từng buổi, xóa buổi ghi nhầm).
5. **Lộ trình Giấc Ngủ 4 Nấc (`01:00 → 00:30 → 00:00 → 23:30`)** + Thẻ cắt caffeine `15:00` + 3 mẹo giảm đau đầu nhẹ khi ngồi máy.

### 5.7. Modal Cài Đặt, Sao Lưu & PWA
- Chỉnh toàn bộ thông số Hồ sơ cá nhân (xem trực tiếp công thức BMI/BMR/TDEE/Calo/Đạm/Nước cập nhật theo thời gian thực) và Chặng mục tiêu (Tên, Ngày bắt đầu, Ngày đích).
- Chuyển Giao diện Sáng / Tối.
- Xuất JSON, Xuất CSV (Nhật ký ngày + Cân nặng), Nhập JSON (có bước xác nhận & xem trước).
- Nút **"Nạp dữ liệu mẫu để xem thử (Tuần 7 — 45 ngày)"** và nút **"Xóa về ban đầu"** (có xác nhận 2 bước tránh bấm nhầm).
- **Cấu hình PWA & Thông báo *(quyết định thiết kế)*:** Cung cấp `public/manifest.webmanifest`, bộ icon PWA (`192x192`, `512x512`, `apple-touch-icon`), thẻ meta iOS/Android, và một **Service Worker gọn nhẹ (`public/sw.js` hoặc plugin PWA)** cache app shell để cài lên màn hình chính chạy mượt cả khi mất mạng (kèm font fallback hệ thống khi offline) và hỗ trợ `ServiceWorkerRegistration.showNotification()` trên Android Chrome với fallback an toàn sang `new Notification()` + chuông Web Audio API trên mọi trình duyệt.

---

## 6. Những phần để cho bước Triển khai quyết định (Left to Builder)
- Chia nhỏ chi tiết component UI trong từng thư mục `src/features/*` và tên class Tailwind cụ thể.
- Chi tiết kịch bản âm thanh Web Audio API (tần số/độ dài tiếng chuông nhẹ) và thiết kế file icon SVG/PNG cho PWA.
- Bộ dữ liệu chi tiết cho 28+ công thức món ăn không tủ lạnh và 14+ hoạt động vận động an toàn khớp gối (phải kiểm chứng tổng đạm/calo/chi phí của từng ngày trong thực đơn 7 ngày khớp sát mục tiêu ~121g đạm, ~2.020 kcal, ~80k VNĐ/ngày).

---

## 7. Tiêu chí Kiểm chứng trước khi Bàn giao
1. **Unit Tests (Vitest):** Kiểm thử đầy đủ `formulas.ts`, `timeline.ts` (gồm cả lịch mặc định 67 ngày lẫn đổi ngày bắt đầu, ngày ngoài khung), `autoCoach.ts` (tất cả 5 quy tắc cân nặng + bỏ lỡ Chủ Nhật + cảnh báo chéo gối/đau đầu/huyết áp), `mealSchedule.ts` (dậy 06:30 vs 10:30, ngủ qua nửa đêm), `mealEngine.ts` (tổng đạm/calo/chi phí 7 ngày), và `storage.ts` (Export/Import JSON & CSV UTF-8 BOM).
2. **Build sạch:** `npm run build` và `npx tsc --noEmit` chạy thành công với 0 lỗi TypeScript / Vite.
3. **Kiểm tra trực quan thực tế trên trình duyệt (Mobile 390px & Desktop 1280px):** Kiểm tra cả Light Mode & Dark Mode, nạp/xóa dữ liệu mẫu, đồng hồ Micro-break & Calisthenics, tương tác Heatmap, biểu đồ Recharts, và lưu/khôi phục `localStorage` qua reload trang.
