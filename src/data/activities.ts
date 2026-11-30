import type { ActivityItem } from '../domain/types';

export const FORBIDDEN_EXERCISES = [
  { name: 'Chạy bộ sớm (115 kg)', reason: 'Tải va đập gấp 3–4 lần trọng lượng cơ thể lên sụn khớp gối.' },
  { name: 'Nhảy dây', reason: 'Chấn động lặp lại dày đặc gây quá tải cổ chân & gối.' },
  { name: 'Burpees / HIIT bật nhảy', reason: 'Gây áp lực lớn lên khớp gối, cổ tay và đẩy nhịp tim tăng vọt dễ gây đau đầu.' },
  { name: 'Squat sâu (Deep Squat)', reason: 'Gập gối quá sâu dưới trọng lượng lớn dễ gây nhói mặt trước xương bánh chè.' },
  { name: 'Hít đất sàn sớm', reason: 'Áp lực lớn lên cổ tay, vai và dễ võng thắt lưng; hãy dùng tường/mép bàn trước.' },
  { name: 'Nín thở gồng cứng khi Plank', reason: 'Làm tăng đột ngột huyết áp tạm thời — luôn thở đều nhịp khi giữ tư thế.' },
];

export interface CalisthenicsExerciseSpec {
  id: string;
  order: number;
  name: string;
  week5Upgrade?: string;
  mode: 'reps' | 'timer';
  targetReps?: string;
  defaultReps?: number;
  defaultSeconds?: number;
  kneeLoad: string;
  cue: string;
  safetyNote?: string;
  trackField?: 'pushupReps' | 'sitToStandReps' | 'plankSeconds';
}

export const CALISTHENICS_CIRCUIT: CalisthenicsExerciseSpec[] = [
  {
    id: 'cal-wall-pushup',
    order: 1,
    name: 'Chống đẩy tường (Wall Push-up)',
    week5Upgrade: 'Tuần 5+: hạ xuống chống đẩy mép bàn/bệ bếp chắc chắn',
    mode: 'reps',
    targetReps: '10–15 lần',
    defaultReps: 12,
    kneeLoad: 'Tải gối = 0',
    cue: 'Đặt 2 tay rộng hơn vai ngang ngực lên tường, giữ thân thẳng như tấm ván, gập khuỷu chậm 2 giây rồi đẩy ra.',
    trackField: 'pushupReps',
  },
  {
    id: 'cal-sit-to-stand',
    order: 2,
    name: 'Đứng lên – Ngồi xuống ghế chắc (Chair Sit-to-Stand)',
    mode: 'reps',
    targetReps: '10–12 lần',
    defaultReps: 10,
    kneeLoad: 'Rất thấp (kiểm soát)',
    cue: 'Ngồi ghế chắc ngang đầu gối, đẩy hông ra sau khi ngồi xuống chậm rãi; giữ đầu gối mở thẳng theo hướng mũi chân.',
    safetyNote: 'Nếu thấy nhói khớp gối, lót thêm gối đệm nâng chiều cao ghế hoặc bỏ qua bài này.',
    trackField: 'sitToStandReps',
  },
  {
    id: 'cal-doorway-row',
    order: 3,
    name: 'Kéo thân bằng khung cửa (Doorway Row)',
    mode: 'reps',
    targetReps: '10–12 lần',
    defaultReps: 12,
    kneeLoad: 'Tải gối = 0',
    cue: 'Đứng sát khung cửa, 2 tay nắm chắc mép khung, ngả nhẹ người ra sau rồi kéo ngực tiến gần khung cửa, siết 2 bả vai.',
  },
  {
    id: 'cal-glute-bridge',
    order: 4,
    name: 'Nằm nâng hông (Glute Bridge)',
    mode: 'reps',
    targetReps: '12–15 lần',
    defaultReps: 12,
    kneeLoad: 'Tải gối = 0 (tốt cho gối)',
    cue: 'Nằm ngửa trên thảm/sàn, co gối đặt bàn chân phẳng, siết cơ mông đẩy hông lên thẳng hàng với vai, giữ 1 giây trên đỉnh rồi hạ chậm.',
  },
  {
    id: 'cal-incline-plank',
    order: 5,
    name: 'Plank nghiêng tường / bàn (Incline Plank)',
    mode: 'timer',
    defaultSeconds: 25,
    kneeLoad: 'Tải gối = 0',
    cue: 'Chống 2 cẳng tay hoặc bàn tay lên mép bàn chắc chắn/tường, siết nhẹ bụng, không võng lưng.',
    safetyNote: 'QUAN TRỌNG: Thở ra hít vào đều đặn từng giây — TUYỆT ĐỐI không nín thở!',
    trackField: 'plankSeconds',
  },
];

export const ACTIVITY_LIBRARY: ActivityItem[] = [
  // 1. Đi bộ & Cardio êm khớp
  {
    id: 'act-walk-20',
    title: 'Đi bộ ngoài trời nhịp đều (hoặc tách 2×10 phút)',
    category: 'cardio',
    durationMin: 20,
    kneeLoad: 'low',
    kneeLoadLabel: 'Tải gối thấp',
    benefit: 'Đốt mỡ bền vững, cải thiện tuần hoàn não giảm đau đầu và không gây sốc khớp gối.',
    steps: [
      'Đi giày đế êm trên mặt phẳng, sải bước ngắn vừa phải, đánh tay tự nhiên.',
      'Tốc độ vừa đủ để vẫn nói chuyện được từng câu ngắn (không thở dốc).',
      'Bận quá có thể chia 10 phút sau ăn trưa + 10 phút chiều tối.',
    ],
    youtubeQuery: 'kỹ thuật đi bộ giảm cân đúng cách không đau đầu gối',
  },
  {
    id: 'act-walk-indoor',
    title: 'Đi bộ tại chỗ trong phòng (Leslie Sansone / Low-impact)',
    category: 'cardio',
    durationMin: 15,
    kneeLoad: 'low',
    kneeLoadLabel: 'Tải gối thấp',
    benefit: 'Tập được ngay cả khi trời mưa, tối muộn hoặc ngại ra ngoài; 0 bật nhảy.',
    steps: [
      'Bước đều tại chỗ kết hợp bước sang ngang 2 nhịp và vung tay ngang ngực.',
      'Giữ bàn chân tiếp đất êm, tuyệt đối không nhảy cao.',
    ],
    youtubeQuery: 'đi bộ tại chỗ giảm cân 15 phút không nhảy an toàn khớp gối',
  },
  {
    id: 'act-cycling',
    title: 'Đạp xe tĩnh / Đạp xe nhẹ mặt phẳng',
    category: 'cardio',
    durationMin: 20,
    kneeLoad: 'very_low',
    kneeLoadLabel: 'Tải gối rất thấp',
    benefit: 'Bôi trơn khớp gối cực tốt vì trọng lượng cơ thể được yên xe nâng đỡ.',
    steps: [
      'Chỉnh yên đủ cao sao cho chân gần duỗi thẳng ở điểm thấp nhất (tránh gập gối quá gắt).',
      'Đạp kháng lực nhẹ–vừa với nhịp đều 60–75 vòng/phút.',
    ],
    youtubeQuery: 'đạp xe giảm cân đúng tư thế không đau đầu gối',
  },
  {
    id: 'act-swim-walk',
    title: 'Bơi lội chậm hoặc đi bộ dưới nước',
    category: 'cardio',
    durationMin: 25,
    kneeLoad: 'zero',
    kneeLoadLabel: 'Tải gối = 0',
    benefit: 'Lực đẩy của nước triệt tiêu tới 80% trọng lực lên khớp gối và đốt calo rất hiệu quả.',
    steps: [
      'Đi bộ trong làn nước ngang ngực hoặc bơi sải/bơi ngửa chậm (hạn chế đạp chân ếch mạnh nếu đang đau mặt trong gối).',
      'Uống bổ sung nước trước và sau khi lên bờ.',
    ],
    youtubeQuery: 'bài tập đi bộ dưới nước giảm cân bảo vệ khớp gối',
  },

  // 2. Kháng lực tại nhà & Gym nhẹ cho mọi người
  {
    id: 'act-upper-chair',
    title: 'Tập thân trên ngồi ghế (Chai nước 1L / Tạ tay nhẹ)',
    category: 'strength',
    durationMin: 15,
    kneeLoad: 'zero',
    kneeLoadLabel: 'Tải gối = 0',
    benefit: 'Giữ và tăng cơ vai, tay, lưng mà không đặt bất kỳ áp lực nào lên đầu gối.',
    steps: [
      'Ngồi thẳng lưng trên ghế chắc, dùng 2 chai nước 1L hoặc tạ 2–4 kg.',
      'Thực hiện 3 vòng: Đẩy vai qua đầu (12 lần) → Gập bắp tay trước (12 lần) → Dang tay ngang (10 lần).',
    ],
    youtubeQuery: 'bài tập thân trên ngồi ghế giảm mỡ tay vai cho người mới',
  },
  {
    id: 'act-band-pull',
    title: 'Kéo dây kháng lực mở vai & khỏe lưng',
    category: 'strength',
    durationMin: 12,
    kneeLoad: 'zero',
    kneeLoadLabel: 'Tải gối = 0',
    benefit: 'Chống gù lưng do ngồi máy tính lâu và tăng khối cơ phần lưng trên.',
    steps: [
      'Cầm dây kháng lực ngang ngực kéo tách sang 2 bên (Band Pull-Apart) 3×15 lần.',
      'Ngồi duỗi chân móc dây vào lòng bàn chân kéo chèo lưng (Seated Row) 3×12 lần.',
    ],
    youtubeQuery: 'bài tập lưng vai với dây kháng lực tại nhà cho dân văn phòng',
  },
  {
    id: 'act-knee-rehab',
    title: 'Tập khỏe cơ đùi trước & mông bảo vệ khớp gối (Nằm sàn)',
    category: 'strength',
    durationMin: 10,
    kneeLoad: 'zero',
    kneeLoadLabel: 'Tải gối = 0',
    benefit: 'Cơ đùi trước và cơ mông khỏe là "giảm xóc tự nhiên" tốt nhất cho khớp gối.',
    steps: [
      'Nằm ngửa nâng chân thẳng (Straight Leg Raise): 3×10 lần mỗi chân.',
      'Nằm nghiêng mở gối vỏ sò (Clamshell): 3×12 lần mỗi bên.',
      'Nằm nâng hông (Glute Bridge): 3×12 lần.',
    ],
    youtubeQuery: 'bài tập vật lý trị liệu tăng sức mạnh cơ bảo vệ khớp gối',
  },
  {
    id: 'act-shadow-box',
    title: 'Boxing đứng nhẹ không bật nhảy (Cardio thân trên)',
    category: 'strength',
    durationMin: 12,
    kneeLoad: 'very_low',
    kneeLoadLabel: 'Tải gối rất thấp',
    benefit: 'Giải tỏa stress làm việc cực đã, đốt calo nhanh mà bàn chân vẫn bám vững trên sàn.',
    steps: [
      'Đứng rộng bằng vai, gối hơi chùng rất nhẹ (không nhún sâu).',
      'Đấm thẳng trái-phải, móc ngang 40 giây / nghỉ 20 giây × 10 hiệp.',
    ],
    youtubeQuery: 'shadow boxing giảm cân tại nhà không nhảy cho người mới',
  },

  // 3. Giãn cơ văn phòng & Giảm đau đầu
  {
    id: 'act-neck-shoulder',
    title: 'Giãn cơ cổ – vai – gáy giảm đau đầu căng cơ',
    category: 'mobility',
    durationMin: 8,
    kneeLoad: 'zero',
    kneeLoadLabel: 'Tải gối = 0',
    benefit: 'Thả lỏng cơ thang và cơ gáy bị co cứng khi ngồi máy tính — nguyên nhân phổ biến gây đau đầu nhẹ.',
    steps: [
      'Nghiêng đầu nhẹ sang mỗi bên giữ 20 giây (không kéo giật mạnh).',
      'Xoay mở khớp vai chậm 10 vòng ra sau, ưỡn ngực mở lồng ngực ở khung cửa 30 giây.',
      'Kéo cằm nhẹ vào cổ (Chin Tuck) 10 lần giúp thẳng đốt sống cổ.',
    ],
    youtubeQuery: 'bài tập giãn cơ cổ vai gáy giảm đau đầu cho dân văn phòng',
  },
  {
    id: 'act-hip-back-stretch',
    title: 'Giãn hông, lưng dưới & gân kheo (Sau 1 ngày ngồi nhiều)',
    category: 'mobility',
    durationMin: 10,
    kneeLoad: 'zero',
    kneeLoadLabel: 'Tải gối = 0',
    benefit: 'Giảm áp lực kéo căng từ cơ đùi sau/hông xuống khớp gối và giảm đau thắt lưng.',
    steps: [
      'Tư thế Mèo – Bò (Cat-Cow) chậm rãi theo hơi thở 10 nhịp (lót khăn êm dưới gối).',
      'Nằm ngửa ôm nhẹ 1 gối về ngực 30 giây mỗi bên.',
      'Duỗi cơ bắp chân dựa tường 30 giây mỗi bên.',
    ],
    youtubeQuery: 'bài tập giãn cơ lưng dưới và hông trước khi đi ngủ 10 phút',
  },
  {
    id: 'act-breathing-sleep',
    title: 'Hít thở 4-7-8 & Thư giãn hạ nhịp trước ngủ',
    category: 'mobility',
    durationMin: 6,
    kneeLoad: 'zero',
    kneeLoadLabel: 'Tải gối = 0',
    benefit: 'Kéo thần kinh về trạng thái nghỉ, hỗ trợ vào giấc sớm dần về 23:30 và ổn định huyết áp.',
    steps: [
      'Tắt màn hình điện thoại, nằm thoải mái hít vào bằng mũi 4 giây.',
      'Giữ nhẹ 4–7 giây (không gồng cứng), thở ra êm dài bằng miệng 8 giây; lặp lại 6–8 chu kỳ.',
    ],
    youtubeQuery: 'kỹ thuật thở 4 7 8 giúp ngủ ngon giảm căng thẳng',
  },

  // 4. Vận động đời thường (NEAT)
  {
    id: 'act-neat-market',
    title: 'Đi bộ ra chợ / BHX / WinMart mua đồ tươi buổi chiều',
    category: 'neat',
    durationMin: 15,
    kneeLoad: 'low',
    kneeLoadLabel: 'Tải gối thấp',
    benefit: 'Một công đôi việc: vừa có đồ tươi ăn tối không cần tủ lạnh, vừa hoàn thành KPI vận động.',
    steps: [
      'Gửi xe xa hơn hoặc đi bộ trực tiếp nếu chợ/siêu thị cách nhà <1 km.',
      'Chia đều túi xách sang 2 tay khi xách về để cân bằng cột sống & gối.',
    ],
    youtubeQuery: 'NEAT là gì cách tăng đốt calo hàng ngày không cần tập nặng',
  },
  {
    id: 'act-neat-chores',
    title: 'Dọn phòng, lau nhà, sắp xếp góc làm việc tích cực',
    category: 'neat',
    durationMin: 20,
    kneeLoad: 'very_low',
    kneeLoadLabel: 'Tải gối rất thấp',
    benefit: 'Tiêu hao ~80–120 kcal tự nhiên, giảm thời gian ngồi liên tục và làm mới không gian sống.',
    steps: [
      'Dùng cây lau nhà cán dài đứng thẳng lưng thay vì ngồi xổm gập gối lâu.',
      'Bật 1 playlist nhạc vui 20 phút và di chuyển liên tục.',
    ],
    youtubeQuery: 'vận động nhẹ đốt calo trong ngày giảm mỡ bền vững',
  },
  {
    id: 'act-neat-stand',
    title: 'Đứng làm việc / Đứng nghe điện thoại & đi lại quanh phòng',
    category: 'neat',
    durationMin: 15,
    kneeLoad: 'very_low',
    kneeLoadLabel: 'Tải gối rất thấp',
    benefit: 'Cắt chuỗi ngồi ì ạch gây cứng khớp gối và tích mỡ bụng.',
    steps: [
      'Mỗi khi có cuộc gọi hoặc họp chỉ cần nghe, hãy đứng dậy đi lại nhẹ nhàng trong phòng.',
      'Kết hợp xoay cổ chân và nhón gót nhẹ tại chỗ để bơm máu tĩnh mạch chân.',
    ],
    youtubeQuery: 'tác hại ngồi lâu và bài tập micro break cho người ngồi máy tính',
  },
];

export const SLEEP_STEPS = [
  { step: 1, phaseLabel: 'Tuần 1–2 (GĐ 1)', target: 'Trước 01:00', tip: 'Ngưng màn hình rực sáng lúc 00:30, đặt điện thoại xa tay với.' },
  { step: 2, phaseLabel: 'Tuần 3–4 (GĐ 2a)', target: 'Trước 00:30', tip: 'Kéo sớm thêm 30 phút; bật Dark Mode sau 21:00.' },
  { step: 3, phaseLabel: 'Tuần 5–6 (GĐ 2b)', target: 'Trước 00:00', tip: 'Chốt giờ vào giường trước nửa đêm; giữ giờ dậy bớt chênh lệch cuối tuần.' },
  { step: 4, phaseLabel: 'Tuần 7–Tết (GĐ 3–4)', target: 'Quanh 23:30', tip: 'Nhịp sinh học ổn định giúp giảm rõ cơn thèm ăn đêm và hết đau đầu sáng.' },
];

export const HEADACHE_TIPS = [
  {
    title: '1. Chia đều ~3,2L nước & không cắt tinh bột đột ngột',
    detail: 'Mất nước nhẹ buổi chiều hoặc bỏ sạch cơm gây hạ đường huyết là nguyên nhân hàng đầu gây đau đầu khi mới giảm cân. Luôn giữ 1 nắm tay cơm/khoai ở bữa chính.',
  },
  {
    title: '2. Quy tắc 20-20-20 & Micro-break thả lỏng cổ-vai-gáy',
    detail: 'Mỗi 20 phút nhìn xa 6 mét trong 20 giây; mỗi 60 phút đứng dậy 2 phút xoay vai, nghiêng cổ nhẹ và đi lấy nước.',
  },
  {
    title: '3. Cắt caffeine sau 15:00 & đo huyết áp 1 lần tuần đầu',
    detail: 'Uống cà phê muộn làm ngủ nông dẫn tới đau đầu âm ỉ hôm sau. Hãy đo thử huyết áp 1 lần tại nhà thuốc/phòng khám và lưu vào Sổ Sức Khỏe ở Tab Tiến Độ.',
  },
];
