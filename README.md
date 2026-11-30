# gymday

Web App **theo dõi giảm cân, dinh dưỡng không tủ lạnh kỷ luật cao và tập luyện an toàn khớp gối hằng ngày** (chặng mục tiêu mặc định trước Tết Nguyên Đán Đinh Mùi 2027: `01/12/2026 → 06/02/2027`, mở rộng ghi nhật ký không giới hạn ngày).

## Tính năng chính
- **100% Client-side & PWA:** Lưu dữ liệu bền vững bằng `localStorage` (+ `navigator.storage.persist()`), có **Sao lưu / Khôi phục JSON** và xuất **CSV** mở tốt trong Excel tiếng Việt; hỗ trợ cài lên màn hình chính điện thoại (Add to Home Screen).
- **Tab 1 — Hôm nay & Tổng quan:** Đếm ngược Tết 2027, Check-in 10 giây 5 thói quen (tích hợp nút nước `+250ml/+500ml`), Lịch ăn linh hoạt theo giờ dậy/ngủ, 5 thẻ KPI, bộ đếm **Micro-break 60 phút** nổi xuyên suốt mọi tab và Lưới lịch Heatmap 2 chế độ (*Chặng mục tiêu* / *Lịch từng tháng*).
- **Tab 2 — Tiến độ & Auto-Coach:** Bảng 11 mốc cân + ghi cân bất kỳ ngày nào, 2 biểu đồ Recharts, **Auto-Coach toàn diện** (5 quy tắc cân nặng + quét chéo cảnh báo gối/đau đầu/huyết áp) và Sổ Chỉ Số Sức Khỏe.
- **Tab 3 — Thực đơn 0 tủ lạnh kỷ luật cao:** 29 món Việt Nam trữ phòng / mua lẻ nấu ngay ≤15p, tự cân bằng macro & ngân sách, hướng dẫn từng bước, video YouTube, Smart Swaps và Cẩm nang 1,5 tuần cận Tết.
- **Tab 4 — Đi chợ không tủ lạnh:** Chia 3 nhóm bảo quản có cảnh báo an toàn thực phẩm, tự tính ngân sách tuần/ngày & tổng đạm.
- **Tab 5 — Tập luyện 0 đồng an toàn gối & Giấc ngủ:** Hộp cảnh báo đỏ các động tác cấm, đồng hồ lai dẫn đường 15 phút Calisthenics hạ cấp độ (chạy bền vững khi chuyển tab), Thư viện 14 hoạt động đa dạng + tự ghi bài tập và lộ trình giấc ngủ 4 nấc.

## Chạy cục bộ & Build

```bash
npm install
npm run dev      # Chạy phát triển cục bộ
npm test         # Chạy toàn bộ kiểm thử đơn vị (Vitest)
npm run build    # Kiểm tra TypeScript & build bản tĩnh vào thư mục dist/
```
