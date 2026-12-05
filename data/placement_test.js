// Tiếng Trung Dễ Hiểu · data/placement_test.js — Ngân hàng 36 câu Test trình độ HSK 3.0 nhanh trong 3 phút (Phiếu 011).
// Nạp lười qua loadDataScriptOnce("data/placement_test.js") khi học viên bấm mở modal Test trình độ (100% tương thích file:///).
// 4 cấp (HSK 1–4) × 3 kỹ năng (listening / vocab / grammar) × 3 tầng độ khó trong quyển (tier 1–3) + 9 nấc quy đổi lộ trình HSK X · Bài Y.
window.HSK_PLACEMENT_TEST = {
  version: "2026-12-04",
  estimatedMinutes: 3,
  minQuestions: 12,
  maxQuestions: 15,
  skills: {
    listening: {
      id: "listening",
      label: "Nghe hiểu",
      zh: "听",
      desc: "Nghe câu ngắn tiếng Trung và nắm ý chính"
    },
    vocab: {
      id: "vocab",
      label: "Từ vựng",
      zh: "词",
      desc: "Nhận diện chữ Hán, lượng từ và cách dùng tự nhiên"
    },
    grammar: {
      id: "grammar",
      label: "Ngữ pháp",
      zh: "法",
      desc: "Trật tự câu, hư từ, liên từ và bổ ngữ HSK 3.0"
    }
  },
  // Bảng quy đổi điểm năng lực thích ứng (thang 1.00–5.00) sang đúng quyển & bài trong 68 bài của web.
  // Lưu ý: hsk4b có lessonOffset = 10 trong BOOK_META, nên lessonNum = 1 hiển thị là "Bài 11", lessonNum = 8 là "Bài 18".
  bands: [
    {
      id: "hsk1_start",
      minRating: 0,
      maxRating: 1.4,
      levelNum: 1,
      bookId: "hsk1",
      lessonNum: 1,
      label: "HSK 1 · Bài 01",
      seal: "一",
      title: "Mới bắt đầu từ gốc (HSK 1)",
      summary: "Bạn nên đi từ Bài 01 để nắm chắc phát âm Pinyin, 4 thanh điệu, câu chào hỏi và trật tự câu cơ bản nhất.",
      nextTip: "Mở Bài 01 nghe đọc mẫu 5 phút rồi lật 10 thẻ từ vựng đầu tiên."
    },
    {
      id: "hsk1_mid",
      minRating: 1.4,
      maxRating: 1.9,
      levelNum: 1,
      bookId: "hsk1",
      lessonNum: 8,
      label: "HSK 1 · Bài 08",
      seal: "一",
      title: "Nền tảng HSK 1 (giữa quyển)",
      summary: "Bạn đã quen chào hỏi, số đếm và giờ giấc cơ bản. Có thể vào từ nửa sau HSK 1 để luyện câu địa điểm 在, mua sắm và thì tiếp diễn.",
      nextTip: "Bắt đầu từ HSK 1 Bài 08 và ôn nhanh bảng từ vựng các bài 01–07 khi cần."
    },
    {
      id: "hsk2_start",
      minRating: 1.9,
      maxRating: 2.4,
      levelNum: 2,
      bookId: "hsk2",
      lessonNum: 1,
      label: "HSK 2 · Bài 01",
      seal: "二",
      title: "Vững HSK 1 · Lên HSK 2",
      summary: "Bạn đã nắm khá chắc kiến thức HSK 1. Hãy bước sang HSK 2 để làm chủ câu nhấn mạnh 是……的, bổ ngữ xu hướng và giao tiếp hằng ngày.",
      nextTip: "Vào ngay HSK 2 Bài 01, kết hợp luyện thêm 1 video Shadowing HSK 1–2 mỗi ngày."
    },
    {
      id: "hsk2_mid",
      minRating: 2.4,
      maxRating: 2.9,
      levelNum: 2,
      bookId: "hsk2",
      lessonNum: 8,
      label: "HSK 2 · Bài 08",
      seal: "二",
      title: "Sơ trung cấp (HSK 2 giữa quyển)",
      summary: "Bạn hiểu tốt hội thoại sinh hoạt cơ bản. Nửa sau HSK 2 sẽ giúp bạn vững câu so sánh 比, cặp liên từ 虽然……但是…… và phân biệt 再 / 又.",
      nextTip: "Vào HSK 2 Bài 08, chú ý làm kỹ mục Ngữ pháp và Bài tập nâng cao."
    },
    {
      id: "hsk3_start",
      minRating: 2.9,
      maxRating: 3.4,
      levelNum: 3,
      bookId: "hsk3",
      lessonNum: 1,
      label: "HSK 3 · Bài 01",
      seal: "三",
      title: "Vững HSK 2 · Lên HSK 3",
      summary: "Nền sơ cấp của bạn rất ổn! Hãy chuyển sang HSK 3 để rèn phản xạ phân biệt 就 / 才, bổ ngữ mức độ và đọc đoạn văn dài hơn.",
      nextTip: "Bắt đầu HSK 3 Bài 01 và tắt dần Pinyin ở tab Bài khóa để quen mặt chữ Hán."
    },
    {
      id: "hsk3_mid",
      minRating: 3.4,
      maxRating: 3.9,
      levelNum: 3,
      bookId: "hsk3",
      lessonNum: 10,
      label: "HSK 3 · Bài 10",
      seal: "三",
      title: "Trung cấp (HSK 3 giữa quyển)",
      summary: "Bạn đã vào vùng lõi của Trung cấp. Từ Bài 10 HSK 3 là các chuyên đề xương sống: câu chữ 把, câu bị động 被 và liên từ điều kiện.",
      nextTip: "Vào thẳng HSK 3 Bài 10 (Câu chữ 把) và thử 1 đề mô phỏng HSK 2–3."
    },
    {
      id: "hsk4a_start",
      minRating: 3.9,
      maxRating: 4.35,
      levelNum: 4,
      bookId: "hsk4a",
      lessonNum: 1,
      label: "HSK 4 Thượng · Bài 01",
      seal: "四",
      title: "Vững HSK 3 · Lên HSK 4 Thượng",
      summary: "Khả năng đọc hiểu và ngữ pháp Trung cấp của bạn tốt. Sẵn sàng lên HSK 4 Thượng để học từ vựng văn viết, 随着, 不仅……甚至…… và diễn đạt đa chiều.",
      nextTip: "Mở HSK 4 Thượng Bài 01, kết hợp Shadowing HSK 3–4 để nâng tốc độ nghe."
    },
    {
      id: "hsk4b_start",
      minRating: 4.35,
      maxRating: 4.75,
      levelNum: 4,
      bookId: "hsk4b",
      lessonNum: 1,
      label: "HSK 4 Hạ · Bài 11",
      seal: "四",
      title: "Trung cao cấp (HSK 4 Hạ)",
      summary: "Bạn nắm khá chắc HSK 4 Thượng! Hãy tiếp tục chặng nước rút HSK 4 Hạ (Bài 11–20) với 即使, 无论, 究竟 và kỹ năng viết đoạn.",
      nextTip: "Vào HSK 4 Hạ Bài 11 và làm xen kẽ đề thi mô phỏng HSK 4 trong phòng Luyện đề."
    },
    {
      id: "hsk4b_master",
      minRating: 4.75,
      maxRating: 5.01,
      levelNum: 4,
      bookId: "hsk4b",
      lessonNum: 8,
      label: "HSK 4 Hạ · Bài 18",
      seal: "四",
      title: "Sát đích HSK 4 · Sẵn sàng luyện đề",
      summary: "Trình độ của bạn đã tiệm cận trọn bộ HSK 4! Bạn chỉ cần rà nốt 3 bài cuối HSK 4 Hạ và tập trung luyện đề bấm giờ như thi thật.",
      nextTip: "Rà nhanh HSK 4 Hạ Bài 18–20 rồi vào ngay Phòng thi thử HSK 4."
    }
  ],
  questions: [
    // ==================== HSK 1 (9 câu: 3 Nghe · 3 Từ vựng · 3 Ngữ pháp) ====================
    {
      id: "pl_h1_l1",
      level: 1,
      tier: 1,
      skill: "listening",
      ref: { bookId: "hsk1", lesson: 4, label: "HSK 1 · Bài 04" },
      showPinyinInStem: false,
      audioText: "我家有四口人，爸爸、妈妈、姐姐和我。",
      audioPinyin: "Wǒ jiā yǒu sì kǒu rén, bàba, māma, jiějie hé wǒ.",
      prompt: "Nghe câu tiếng Trung và cho biết gia đình người nói có mấy người?",
      options: [
        { text: "3 người" },
        { text: "4 người" },
        { text: "5 người" },
        { text: "2 người" }
      ],
      answer: 1,
      explain: "“四口人” (sì kǒu rén) nghĩa là 4 người trong gia đình (lượng từ 口 dùng để đếm nhân khẩu)."
    },
    {
      id: "pl_h1_l2",
      level: 1,
      tier: 2,
      skill: "listening",
      ref: { bookId: "hsk1", lesson: 7, label: "HSK 1 · Bài 07" },
      showPinyinInStem: false,
      audioText: "我晚上六点半下班，七点吃晚饭。",
      audioPinyin: "Wǒ wǎnshang liù diǎn bàn xiàbān, qī diǎn chī wǎnfàn.",
      prompt: "Nghe câu sau và cho biết người nói tan làm lúc mấy giờ?",
      options: [
        { text: "6 giờ đúng tối" },
        { text: "7 giờ tối" },
        { text: "6 giờ 30 tối" },
        { text: "6 giờ 30 sáng" }
      ],
      answer: 2,
      explain: "“晚上六点半下班” = tan làm lúc 6 giờ rưỡi tối (晚上: buổi tối, 半: rưỡi / 30 phút)."
    },
    {
      id: "pl_h1_l3",
      level: 1,
      tier: 3,
      skill: "listening",
      ref: { bookId: "hsk1", lesson: 13, label: "HSK 1 · Bài 13" },
      showPinyinInStem: false,
      audioText: "服务员，请给我一杯热茶，谢谢！",
      audioPinyin: "Fúwùyuán, qǐng gěi wǒ yì bēi rè chá, xièxie!",
      prompt: "Người nói đang gọi món gì với nhân viên phục vụ?",
      options: [
        { text: "Một ly trà nóng" },
        { text: "Một ly nước lạnh" },
        { text: "Một ổ bánh mì" },
        { text: "Một phần cơm sáng" }
      ],
      answer: 0,
      explain: "“一杯热茶” (yì bēi rè chá) là một tách trà nóng; “请给我……” dùng để gọi đồ lịch sự."
    },
    {
      id: "pl_h1_v1",
      level: 1,
      tier: 1,
      skill: "vocab",
      ref: { bookId: "hsk1", lesson: 1, label: "HSK 1 · Bài 01" },
      showPinyinInStem: true,
      zh: "王老师，____！",
      py: "Wáng lǎoshī, ____!",
      prompt: "Khi gặp thầy giáo, cách chào lịch sự và đúng ngữ cảnh nhất là từ nào?",
      options: [
        { text: "再见", py: "zàijiàn" },
        { text: "不客气", py: "bú kèqi" },
        { text: "没关系", py: "méi guānxi" },
        { text: "您好", py: "nín hǎo" }
      ],
      answer: 3,
      explain: "Dùng “您好” (nín hǎo) để chào hỏi kính trọng thầy cô hoặc người lớn tuổi."
    },
    {
      id: "pl_h1_v2",
      level: 1,
      tier: 2,
      skill: "vocab",
      ref: { bookId: "hsk1", lesson: 10, label: "HSK 1 · Bài 10" },
      showPinyinInStem: true,
      zh: "这儿的苹果不贵，很____。",
      py: "Zhèr de píngguǒ bú guì, hěn ____.",
      prompt: "Chọn từ trái nghĩa với 贵 (đắt) để hoàn thành câu:",
      options: [
        { text: "便宜", py: "piányi" },
        { text: "高兴", py: "gāoxìng" },
        { text: "好听", py: "hǎotīng" },
        { text: "冷", py: "lěng" }
      ],
      answer: 0,
      explain: "“便宜” (piányi) nghĩa là rẻ, trái nghĩa với “贵” (guì — đắt)."
    },
    {
      id: "pl_h1_v3",
      level: 1,
      tier: 3,
      skill: "vocab",
      ref: { bookId: "hsk1", lesson: 15, label: "HSK 1 · Bài 15" },
      showPinyinInStem: true,
      zh: "我下午去机场接朋友。",
      py: "Wǒ xiàwǔ qù jīchǎng jiē péngyou.",
      prompt: "Từ 机场 (jīchǎng) trong câu trên có nghĩa là gì?",
      options: [
        { text: "Bệnh viện" },
        { text: "Siêu thị" },
        { text: "Sân bay" },
        { text: "Hiệu sách" }
      ],
      answer: 2,
      explain: "“机场” (jīchǎng) là sân bay; “接朋友” nghĩa là đón bạn."
    },
    {
      id: "pl_h1_g1",
      level: 1,
      tier: 1,
      skill: "grammar",
      ref: { bookId: "hsk1", lesson: 4, label: "HSK 1 · Bài 04" },
      showPinyinInStem: true,
      zh: "我有____个孩子。",
      py: "Wǒ yǒu ____ ge háizi.",
      prompt: "Chọn từ đúng để nói “Tôi có hai người con”:",
      options: [
        { text: "二", py: "èr" },
        { text: "两", py: "liǎng" },
        { text: "几", py: "jǐ" },
        { text: "多", py: "duō" }
      ],
      answer: 1,
      explain: "Trước lượng từ (个, 本, 块……) phải dùng “两” (liǎng), không dùng “二” (èr)."
    },
    {
      id: "pl_h1_g2",
      level: 1,
      tier: 2,
      skill: "grammar",
      ref: { bookId: "hsk1", lesson: 9, label: "HSK 1 · Bài 09" },
      showPinyinInStem: true,
      zh: "Ngày mai tôi học ở trường.",
      py: "",
      prompt: "Chọn câu tiếng Trung có trật tự ngữ pháp đúng nhất:",
      options: [
        { text: "我明天学习在学校。", py: "Wǒ míngtiān xuéxí zài xuéxiào." },
        { text: "在学校我学习明天。", py: "Zài xuéxiào wǒ xuéxí míngtiān." },
        { text: "明天我学习去学校。", py: "Míngtiān wǒ xuéxí qù xuéxiào." },
        { text: "我明天在学校学习。", py: "Wǒ míngtiān zài xuéxiào xuéxí." }
      ],
      answer: 3,
      explain: "Công thức chuẩn HSK 1: [Chủ ngữ] + [Thời gian] + [在 + Địa điểm] + [Hành động] → “我明天在学校学习。”"
    },
    {
      id: "pl_h1_g3",
      level: 1,
      tier: 3,
      skill: "grammar",
      ref: { bookId: "hsk1", lesson: 10, label: "HSK 1 · Bài 10" },
      showPinyinInStem: true,
      zh: "Hôm nay trời rất nóng.",
      py: "",
      prompt: "Chọn câu đúng ngữ pháp (tránh bẫy dịch từ tiếng Việt):",
      options: [
        { text: "今天天气是很热。", py: "Jīntiān tiānqì shì hěn rè." },
        { text: "今天天气很热。", py: "Jīntiān tiānqì hěn rè." },
        { text: "今天天气热很。", py: "Jīntiān tiānqì rè hěn." },
        { text: "今天很热天气。", py: "Jīntiān hěn rè tiānqì." }
      ],
      answer: 1,
      explain: "Câu vị ngữ tính từ dùng [Chủ ngữ + 很 + Tính từ], tuyệt đối không thêm “是” trước tính từ."
    },

    // ==================== HSK 2 (9 câu: 3 Nghe · 3 Từ vựng · 3 Ngữ pháp) ====================
    {
      id: "pl_h2_l1",
      level: 2,
      tier: 1,
      skill: "listening",
      ref: { bookId: "hsk2", lesson: 2, label: "HSK 2 · Bài 02" },
      showPinyinInStem: false,
      audioText: "去北大坐公交车太慢了，我们还是打车去吧。",
      audioPinyin: "Qù Běidà zuò gōngjiāochē tài màn le, wǒmen háishì dǎchē qù ba.",
      prompt: "Nghe câu sau và cho biết người nói đề xuất đi Đại học Bắc Kinh bằng cách nào?",
      options: [
        { text: "Đi xe buýt" },
        { text: "Đi tàu điện ngầm" },
        { text: "Đi bộ" },
        { text: "Bắt taxi" }
      ],
      answer: 3,
      explain: "“还是……吧” đưa ra đề xuất tối ưu hơn; “打车” (dǎchē) là bắt taxi vì xe buýt (公交车) quá chậm."
    },
    {
      id: "pl_h2_l2",
      level: 2,
      tier: 2,
      skill: "listening",
      ref: { bookId: "hsk2", lesson: 8, label: "HSK 2 · Bài 08" },
      showPinyinInStem: false,
      audioText: "虽然你忘了我的生日，但是我一点儿也不生气。",
      audioPinyin: "Suīrán nǐ wàngle wǒ de shēngrì, dànshì wǒ yìdiǎnr yě bù shēngqì.",
      prompt: "Nghe câu trên và chọn nhận định đúng về người nói:",
      options: [
        { text: "Không giận chút nào dù bạn quên sinh nhật" },
        { text: "Rất giận vì bạn quên ngày sinh nhật" },
        { text: "Chính người nói đã quên sinh nhật của bạn" },
        { text: "Muốn tổ chức lại sinh nhật vào cuối tuần" }
      ],
      answer: 0,
      explain: "“虽然……但是……” = Tuy…… nhưng……; “一点儿也不生气” = không giận chút nào."
    },
    {
      id: "pl_h2_l3",
      level: 2,
      tier: 3,
      skill: "listening",
      ref: { bookId: "hsk2", lesson: 12, label: "HSK 2 · Bài 12" },
      showPinyinInStem: false,
      audioText: "今天的天气比昨天冷多了，你出门多穿件衣服吧。",
      audioPinyin: "Jīntiān de tiānqì bǐ zuótiān lěng duō le, nǐ chūmén duō chuān jiàn yīfu ba.",
      prompt: "Người nói khuyên đối phương điều gì?",
      options: [
        { text: "Hôm nay ấm hơn, không cần mặc áo khoác" },
        { text: "Hôm nay lạnh hơn hôm qua nhiều, ra ngoài nên mặc thêm áo" },
        { text: "Hôm qua mưa to nên ở nhà nghỉ ngơi" },
        { text: "Nên ra trung tâm thương mại mua áo mới" }
      ],
      answer: 1,
      explain: "“比昨天冷多了” = lạnh hơn hôm qua nhiều; “出门多穿件衣服” = ra ngoài mặc thêm chiếc áo."
    },
    {
      id: "pl_h2_v1",
      level: 2,
      tier: 1,
      skill: "vocab",
      ref: { bookId: "hsk2", lesson: 4, label: "HSK 2 · Bài 04" },
      showPinyinInStem: false,
      zh: "这____黑色的裤子我穿很合适。",
      py: "Zhè ____ hēisè de kùzi wǒ chuān hěn héshì.",
      prompt: "Chọn lượng từ đúng cho danh từ 裤子 (cái quần):",
      options: [
        { text: "本" },
        { text: "口" },
        { text: "条" },
        { text: "位" }
      ],
      answer: 2,
      explain: "“条” (tiáo) là lượng từ dành cho vật thon dài như 裤子 (quần), 河 (sông), 鱼 (cá)."
    },
    {
      id: "pl_h2_v2",
      level: 2,
      tier: 2,
      skill: "vocab",
      ref: { bookId: "hsk2", lesson: 9, label: "HSK 2 · Bài 09" },
      showPinyinInStem: false,
      zh: "我家____学校很近，走路只要十分钟。",
      py: "Wǒ jiā ____ xuéxiào hěn jìn, zǒulù zhǐyào shí fēnzhōng.",
      prompt: "Chọn giới từ diễn tả khoảng cách giữa hai địa điểm:",
      options: [
        { text: "离" },
        { text: "从" },
        { text: "往" },
        { text: "跟" }
      ],
      answer: 0,
      explain: "Mẫu chỉ khoảng cách: A + 离 + B + 很近 / 很远 (A cách B rất gần / rất xa)."
    },
    {
      id: "pl_h2_v3",
      level: 2,
      tier: 3,
      skill: "vocab",
      ref: { bookId: "hsk2", lesson: 15, label: "HSK 2 · Bài 15" },
      showPinyinInStem: false,
      zh: "西安太好玩儿了，明年我还想____去一次。",
      py: "Xī'ān tài hǎowánr le, míngnián wǒ hái xiǎng ____ qù yí cì.",
      prompt: "Điền phó từ chỉ sự lặp lại trong tương lai / dự định:",
      options: [
        { text: "又" },
        { text: "才" },
        { text: "刚" },
        { text: "再" }
      ],
      answer: 3,
      explain: "“再” (zài) dùng cho hành động lặp lại chưa xảy ra (dự định sang năm); còn “又” (yòu) dùng cho việc đã xảy ra rồi."
    },
    {
      id: "pl_h2_g1",
      level: 2,
      tier: 1,
      skill: "grammar",
      ref: { bookId: "hsk2", lesson: 6, label: "HSK 2 · Bài 06" },
      showPinyinInStem: false,
      zh: "我去____北京，还吃了北京烤鸭。",
      py: "Wǒ qù ____ Běijīng, hái chīle Běijīng kǎoyā.",
      prompt: "Chọn trợ từ chỉ trải nghiệm trong quá khứ (“Tôi từng đi Bắc Kinh”):",
      options: [
        { text: "着" },
        { text: "过" },
        { text: "得" },
        { text: "地" }
      ],
      answer: 1,
      explain: "Động từ + “过” (guo) biểu thị trải nghiệm đã từng có trong quá khứ."
    },
    {
      id: "pl_h2_g2",
      level: 2,
      tier: 2,
      skill: "grammar",
      ref: { bookId: "hsk2", lesson: 7, label: "HSK 2 · Bài 07" },
      showPinyinInStem: false,
      zh: "Anh ấy chơi bóng rổ rất giỏi.",
      py: "",
      prompt: "Chọn câu đúng ngữ pháp với bổ ngữ trạng thái 得:",
      options: [
        { text: "他打篮球得很好。" },
        { text: "他打得篮球很好。" },
        { text: "他篮球打得很好。" },
        { text: "他打篮球地很好。" }
      ],
      answer: 2,
      explain: "Khi động từ có tân ngữ (打篮球), phải lặp động từ (打篮球打得很好) hoặc đưa tân ngữ lên trước (他篮球打得很好)."
    },
    {
      id: "pl_h2_g3",
      level: 2,
      tier: 3,
      skill: "grammar",
      ref: { bookId: "hsk2", lesson: 8, label: "HSK 2 · Bài 08" },
      showPinyinInStem: false,
      zh: "Anh trai cao hơn tôi một chút.",
      py: "",
      prompt: "Câu so sánh chữ 比 nào sau đây ĐÚNG ngữ pháp?",
      options: [
        { text: "哥哥比我很高。" },
        { text: "哥哥比我非常高。" },
        { text: "哥哥很比我高。" },
        { text: "哥哥比我高一点儿。" }
      ],
      answer: 3,
      explain: "Trong câu so sánh chữ 比 không dùng 很 / 非常 trước tính từ; muốn nói mức độ chênh lệch phải đặt 一点儿 / 多了 ở sau tính từ."
    },

    // ==================== HSK 3 (9 câu: 3 Nghe · 3 Từ vựng · 3 Ngữ pháp) ====================
    {
      id: "pl_h3_l1",
      level: 3,
      tier: 1,
      skill: "listening",
      ref: { bookId: "hsk3", lesson: 3, label: "HSK 3 · Bài 03" },
      showPinyinInStem: false,
      audioText: "八点上课，他七点半就到了，可是小王八点半才来。",
      audioPinyin: "Bā diǎn shàngkè, tā qī diǎn bàn jiù dàole, kěshì Xiǎo Wáng bā diǎn bàn cái lái.",
      prompt: "Nghe câu sau và cho biết ai là người đến lớp muộn?",
      options: [
        { text: "Tiểu Vương (8 giờ 30 mới đến)" },
        { text: "Anh ấy (7 giờ 30 đã đến)" },
        { text: "Cả hai đều đến sớm" },
        { text: "Cả hai đều đến đúng 8 giờ" }
      ],
      answer: 0,
      explain: "“就” nhấn mạnh sớm/nhanh (7h30 đã tới); “才” nhấn mạnh muộn/chậm (8h30 Tiểu Vương mới tới)."
    },
    {
      id: "pl_h3_l2",
      level: 3,
      tier: 2,
      skill: "listening",
      ref: { bookId: "hsk3", lesson: 10, label: "HSK 3 · Bài 10" },
      showPinyinInStem: false,
      audioText: "请你明天上午把那本笔记本还给我，我下午上课要用。",
      audioPinyin: "Qǐng nǐ míngtiān shàngwǔ bǎ nà běn bǐjìběn huán gěi wǒ, wǒ xiàwǔ shàngkè yào yòng.",
      prompt: "Người nói nhờ đối phương làm gì vào sáng mai?",
      options: [
        { text: "Mua hộ một quyển sổ ghi chép mới" },
        { text: "Trả lại quyển sổ ghi chép cho người nói" },
        { text: "Mượn quyển sổ mang lên lớp buổi chiều" },
        { text: "Ghi chép bài giảng hộ vào buổi sáng" }
      ],
      answer: 1,
      explain: "“把那本笔记本还给我” = đem quyển sổ ghi chép đó trả lại cho tôi (chữ 还 ở đây đọc là huán — trả lại)."
    },
    {
      id: "pl_h3_l3",
      level: 3,
      tier: 3,
      skill: "listening",
      ref: { bookId: "hsk3", lesson: 14, label: "HSK 3 · Bài 14" },
      showPinyinInStem: false,
      audioText: "我找了半天没找到，原来那本书被同桌借走了。",
      audioPinyin: "Wǒ zhǎole bàntiān méi zhǎodào, yuánlái nà běn shū bèi tóngzhuō jiè zǒu le.",
      prompt: "Chuyện gì đã xảy ra với quyển sách?",
      options: [
        { text: "Quyển sách bị bỏ quên ở thư viện" },
        { text: "Người nói đã cho mượn nhầm quyển khác" },
        { text: "Quyển sách bị bạn cùng bàn mượn đi mất rồi" },
        { text: "Quyển sách vừa được đặt lại lên bàn" }
      ],
      answer: 2,
      explain: "“被同桌借走了” = bị bạn cùng bàn mượn đi mất rồi (câu bị động chữ 被)."
    },
    {
      id: "pl_h3_v1",
      level: 3,
      tier: 1,
      skill: "vocab",
      ref: { bookId: "hsk3", lesson: 4, label: "HSK 3 · Bài 04" },
      showPinyinInStem: false,
      zh: "这家宾馆很干净，____问题也没有。",
      py: "Zhè jiā bīnguǎn hěn gānjìng, ____ wèntí yě méiyǒu.",
      prompt: "Chọn từ thích hợp để nhấn mạnh phủ định hoàn toàn (“chẳng có chút vấn đề nào”):",
      options: [
        { text: "一下" },
        { text: "一起" },
        { text: "一直" },
        { text: "一点儿" }
      ],
      answer: 3,
      explain: "Mẫu nhấn mạnh phủ định hoàn toàn: “一点儿 + Danh từ + 也/都 + 没/不……”."
    },
    {
      id: "pl_h3_v2",
      level: 3,
      tier: 2,
      skill: "vocab",
      ref: { bookId: "hsk3", lesson: 11, label: "HSK 3 · Bài 11" },
      showPinyinInStem: false,
      zh: "周末我打算去公园跑步，____在家看看电影。",
      py: "Zhōumò wǒ dǎsuàn qù gōngyuán pǎobù, ____ zài jiā kànkan diànyǐng.",
      prompt: "Chọn liên từ “hoặc là” phù hợp cho câu trần thuật (không phải câu hỏi):",
      options: [
        { text: "或者" },
        { text: "还是" },
        { text: "因为" },
        { text: "所以" }
      ],
      answer: 0,
      explain: "“或者” (huòzhě) dùng cho lựa chọn trong câu kể; còn “还是” dùng trong câu hỏi lựa chọn."
    },
    {
      id: "pl_h3_v3",
      level: 3,
      tier: 3,
      skill: "vocab",
      ref: { bookId: "hsk3", lesson: 15, label: "HSK 3 · Bài 15" },
      showPinyinInStem: false,
      zh: "____天气预报，明天下午可能会下大雨。",
      py: "____ tiānqì yùbào, míngtiān xiàwǔ kěnéng huì xià dàyǔ.",
      prompt: "Chọn giới từ có nghĩa “Căn cứ vào / Dựa theo”:",
      options: [
        { text: "关于" },
        { text: "根据" },
        { text: "除了" },
        { text: "为了" }
      ],
      answer: 1,
      explain: "“根据” (gēnjù) = căn cứ vào, dựa theo (dự báo, quy định, số liệu). “关于” chỉ chủ đề “về……”."
    },
    {
      id: "pl_h3_g1",
      level: 3,
      tier: 1,
      skill: "grammar",
      ref: { bookId: "hsk3", lesson: 9, label: "HSK 3 · Bài 09" },
      showPinyinInStem: false,
      zh: "这篇课文生词太多了，我____。",
      py: "Zhè piān kèwén shēngcí tài duō le, wǒ ____.",
      prompt: "Chọn bổ ngữ khả năng đúng để nói “Tôi đọc không hiểu nổi”:",
      options: [
        { text: "不看懂" },
        { text: "没看懂了" },
        { text: "看不懂" },
        { text: "看懂不" }
      ],
      answer: 2,
      explain: "Bổ ngữ khả năng phủ định có cấu trúc: Động từ + 不 + Bổ ngữ kết quả → “看不懂” (đọc không hiểu nổi)."
    },
    {
      id: "pl_h3_g2",
      level: 3,
      tier: 2,
      skill: "grammar",
      ref: { bookId: "hsk3", lesson: 10, label: "HSK 3 · Bài 10" },
      showPinyinInStem: false,
      zh: "Tôi chưa dọn sạch căn phòng.",
      py: "",
      prompt: "Chọn câu chữ 把 ĐÚNG vị trí của phó từ phủ định 没:",
      options: [
        { text: "我把房间没打扫干净。" },
        { text: "我把房间打扫没干净。" },
        { text: "我没房间把打扫干净。" },
        { text: "我没把房间打扫干净。" }
      ],
      answer: 3,
      explain: "Trong câu chữ 把, phó từ phủ định (不/没) và động từ năng nguyện (想/要/应该) luôn đứng TRƯỚC 把."
    },
    {
      id: "pl_h3_g3",
      level: 3,
      tier: 3,
      skill: "grammar",
      ref: { bookId: "hsk3", lesson: 17, label: "HSK 3 · Bài 17" },
      showPinyinInStem: false,
      zh: "____每天坚持练习，____能不断进步。",
      py: "____ měitiān jiānchí liànxí, ____ néng búduàn jìnbù.",
      prompt: "Chọn cặp liên từ điều kiện cần/duy nhất (“Chỉ có…… mới……”):",
      options: [
        { text: "只有……才……" },
        { text: "只要……就……" },
        { text: "不但……而且……" },
        { text: "虽然……但是……" }
      ],
      answer: 0,
      explain: "“只有……才……” biểu thị điều kiện cần/duy nhất (“chỉ có…… mới……”); còn “只要……就……” là điều kiện đủ (“chỉ cần…… thì……”)."
    },

    // ==================== HSK 4 (9 câu: 3 Nghe · 3 Từ vựng · 3 Ngữ pháp) ====================
    {
      id: "pl_h4_l1",
      level: 4,
      tier: 1,
      skill: "listening",
      ref: { bookId: "hsk4a", lesson: 2, label: "HSK 4 Thượng · Bài 02" },
      showPinyinInStem: false,
      audioText: "这套房子虽然离地铁站远了点儿，不过房租很合适，我基本满意。",
      audioPinyin: "Zhè tào fángzi suīrán lí dìtiězhàn yuǎnle diǎnr, búguò fángzū hěn héshì, wǒ jīběn mǎnyì.",
      prompt: "Nghe nhận xét về căn nhà cho thuê, ý nào đúng nhất?",
      options: [
        { text: "Rất gần ga tàu điện ngầm nhưng giá thuê quá đắt" },
        { text: "Hơi xa ga tàu điện nhưng tiền thuê hợp lý, về cơ bản hài lòng" },
        { text: "Không muốn thuê nữa vì khu vực xung quanh ồn ào" },
        { text: "Đang chờ chủ nhà giảm tiền thuê mới quyết định" }
      ],
      answer: 1,
      explain: "“不过” (búguò) chuyển ý nhẹ; “房租很合适” (tiền thuê hợp lý), “基本满意” (về cơ bản hài lòng)."
    },
    {
      id: "pl_h4_l2",
      level: 4,
      tier: 2,
      skill: "listening",
      ref: { bookId: "hsk4b", lesson: 6, label: "HSK 4 Hạ · Bài 16" },
      showPinyinInStem: false,
      audioText: "本来今天下午两点开会，但由于经理临时出差，会议不得不推迟到周五了。",
      audioPinyin: "Běnlái jīntiān xiàwǔ liǎng diǎn kāihuì, dàn yóuyú jīnglǐ línshí chūchāi, huìyì bùdébù tuīchí dào Zhōuwǔ le.",
      prompt: "Cuộc họp chiều nay thay đổi như thế nào?",
      options: [
        { text: "Bị hủy bỏ hoàn toàn" },
        { text: "Đẩy sớm lên buổi sáng cùng ngày" },
        { text: "Buộc phải hoãn sang thứ Sáu" },
        { text: "Vẫn họp lúc 2 giờ nhưng họp trực tuyến" }
      ],
      answer: 2,
      explain: "“不得不” (buộc phải / đành phải), “推迟到周五” (hoãn sang thứ Sáu) do giám đốc đi công tác đột xuất."
    },
    {
      id: "pl_h4_l3",
      level: 4,
      tier: 3,
      skill: "listening",
      ref: { bookId: "hsk4b", lesson: 10, label: "HSK 4 Hạ · Bài 20" },
      showPinyinInStem: false,
      audioText: "路上这么堵车，离登机只剩二十分钟了，我们恐怕来不及办安检了。",
      audioPinyin: "Lùshang zhème dǔchē, lí dēngjī zhǐ shèng èrshí fēnzhōng le, wǒmen kǒngpà láibují bàn ānjiǎn le.",
      prompt: "Người nói đang lo lắng chuyện gì?",
      options: [
        { text: "Quên hộ chiếu tại khách sạn" },
        { text: "Chuyến bay bị hoãn do thời tiết xấu" },
        { text: "Không tìm thấy quầy đổi vé chuyển tiếp" },
        { text: "Sợ không kịp làm thủ tục kiểm tra an ninh để lên máy bay" }
      ],
      answer: 3,
      explain: "“堵车” (tắc đường), “登机” (lên máy bay), “来不及” (không kịp), “安检” (kiểm tra an ninh)."
    },
    {
      id: "pl_h4_v1",
      level: 4,
      tier: 1,
      skill: "vocab",
      ref: { bookId: "hsk4a", lesson: 1, label: "HSK 4 Thượng · Bài 01" },
      showPinyinInStem: false,
      zh: "____互联网的不断发展，手机扫码支付越来越普及。",
      py: "____ hùliánwǎng de búduàn fāzhǎn, shǒujī sǎomǎ zhīfù yuèláiyuè pǔjí.",
      prompt: "Chọn giới từ diễn tả “Cùng với sự phát triển không ngừng của Internet……”:",
      options: [
        { text: "随着" },
        { text: "作为" },
        { text: "对于" },
        { text: "由于" }
      ],
      answer: 0,
      explain: "“随着” (suízhe — cùng với sự biến đổi của……) luôn đi với kết quả thay đổi tương ứng ở vế sau."
    },
    {
      id: "pl_h4_v2",
      level: 4,
      tier: 2,
      skill: "vocab",
      ref: { bookId: "hsk4a", lesson: 4, label: "HSK 4 Thượng · Bài 04" },
      showPinyinInStem: false,
      zh: "现在已经七点五十了，再不出发就____赶上早班火车了。",
      py: "Xiànzài yǐjīng qī diǎn wǔshí le, zài bù chūfā jiù ____ gǎnshàng zǎobān huǒchē le.",
      prompt: "Chọn từ đúng nghĩa “không kịp nữa”:",
      options: [
        { text: "来得及" },
        { text: "来不及" },
        { text: "说不定" },
        { text: "不得不" }
      ],
      answer: 1,
      explain: "“来不及” (láibují) nghĩa là không kịp; trái nghĩa là “来得及” (còn kịp)."
    },
    {
      id: "pl_h4_v3",
      level: 4,
      tier: 3,
      skill: "vocab",
      ref: { bookId: "hsk4b", lesson: 8, label: "HSK 4 Hạ · Bài 18" },
      showPinyinInStem: false,
      zh: "这件事你____是怎么想的，快告诉我吧！",
      py: "Zhè jiàn shì nǐ ____ shì zěnme xiǎng de, kuài gàosu wǒ ba!",
      prompt: "Chọn phó từ truy vấn đứng trong câu hỏi (“Rốt cuộc thì bạn nghĩ thế nào?”):",
      options: [
        { text: "千万" },
        { text: "偶尔" },
        { text: "到底" },
        { text: "暂时" }
      ],
      answer: 2,
      explain: "“到底” (dàodǐ) / “究竟” (jiūjìng) dùng trong câu hỏi để truy vấn “rốt cuộc thì……”. “千万” dùng để khuyên răn/cấm đoán."
    },
    {
      id: "pl_h4_g1",
      level: 4,
      tier: 1,
      skill: "grammar",
      ref: { bookId: "hsk4a", lesson: 2, label: "HSK 4 Thượng · Bài 02" },
      showPinyinInStem: false,
      zh: "汉语语法____没有你想的那么难，掌握规律就容易多了。",
      py: "Hànyǔ yǔfǎ ____ méiyǒu nǐ xiǎng de nàme nán, zhǎngwò guīlǜ jiù róngyì duō le.",
      prompt: "Chọn phó từ đứng trước 没/不 để phản bác nhẹ (“Thực ra không hề khó như bạn nghĩ”):",
      options: [
        { text: "都" },
        { text: "才" },
        { text: "刚" },
        { text: "并" }
      ],
      answer: 3,
      explain: "“并 + 不 / 没” (bìng bù / bìng méi) nhấn mạnh sự thực không hề như suy đoán ban đầu."
    },
    {
      id: "pl_h4_g2",
      level: 4,
      tier: 2,
      skill: "grammar",
      ref: { bookId: "hsk4b", lesson: 1, label: "HSK 4 Hạ · Bài 11" },
      showPinyinInStem: false,
      zh: "____遇到再大的困难，我们____不应该轻易放弃。",
      py: "____ yùdào zài dà de kùnnan, wǒmen ____ bù yīnggāi qīngyì fàngqì.",
      prompt: "Chọn cặp liên từ nhượng bộ giả thiết (“Cho dù…… cũng……”):",
      options: [
        { text: "即使……也……" },
        { text: "既然……就……" },
        { text: "不是……而是……" },
        { text: "由于……于是……" }
      ],
      answer: 0,
      explain: "“即使……，也……” (cho dù…… cũng……) diễn tả giả thiết nhượng bộ. “既然……就……” dùng khi nguyên nhân là sự thật đã rõ."
    },
    {
      id: "pl_h4_g3",
      level: 4,
      tier: 3,
      skill: "grammar",
      ref: { bookId: "hsk4b", lesson: 10, label: "HSK 4 Hạ · Bài 20" },
      showPinyinInStem: false,
      zh: "大家都在讨论这件事，____你一点儿也没听说过吗？",
      py: "Dàjiā dōu zài tǎolùn zhè jiàn shì, ____ nǐ yìdiǎnr yě méi tīngshuōguo ma?",
      prompt: "Chọn từ điền cho câu hỏi tu từ (“Chẳng lẽ bạn chưa từng nghe qua chút nào sao?”):",
      options: [
        { text: "原来" },
        { text: "难道" },
        { text: "否则" },
        { text: "然而" }
      ],
      answer: 1,
      explain: "“难道……吗？” (nándào …… ma?) là mẫu câu hỏi tu từ kinh điển ở HSK 4 (“Chẳng lẽ…… sao?”)."
    }
  ]
};
