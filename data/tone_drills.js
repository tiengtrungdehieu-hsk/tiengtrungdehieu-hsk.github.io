// Tiếng Trung Dễ Hiểu · Dữ liệu Phòng luyện thanh điệu (Phiếu 024) — nạp lười cùng js/tones.js.
// Quy ước thanh: 1–4 = thanh 1–4, 5 = thanh nhẹ (khớp data/reference_data.js).
// Cặp "3-3" giữ Pinyin gốc (thanh 3 + thanh 3) để khớp khóa cặp, kèm trường "sandhi" (đọc biến điệu 2-3).
window.TONE_DRILLS = {
  "single": [
    { "py": "ma1", "pyMark": "mā", "hz": "妈", "vi": "mẹ", "tone": 1 },
    { "py": "ma2", "pyMark": "má", "hz": "麻", "vi": "tê, cây gai, vừng", "tone": 2 },
    { "py": "ma3", "pyMark": "mǎ", "hz": "马", "vi": "con ngựa", "tone": 3 },
    { "py": "ma4", "pyMark": "mà", "hz": "骂", "vi": "mắng", "tone": 4 },

    { "py": "ba1", "pyMark": "bā", "hz": "八", "vi": "số tám", "tone": 1 },
    { "py": "ba2", "pyMark": "bá", "hz": "拔", "vi": "nhổ, rút lên", "tone": 2 },
    { "py": "ba3", "pyMark": "bǎ", "hz": "把", "vi": "nắm, cầm", "tone": 3 },
    { "py": "ba4", "pyMark": "bà", "hz": "爸", "vi": "bố, cha", "tone": 4 },

    { "py": "yi1", "pyMark": "yī", "hz": "衣", "vi": "quần áo", "tone": 1 },
    { "py": "yi2", "pyMark": "yí", "hz": "移", "vi": "di chuyển, dời", "tone": 2 },
    { "py": "yi3", "pyMark": "yǐ", "hz": "椅", "vi": "cái ghế", "tone": 3 },
    { "py": "yi4", "pyMark": "yì", "hz": "意", "vi": "ý nghĩa, ý định", "tone": 4 },

    { "py": "shi1", "pyMark": "shī", "hz": "师", "vi": "thầy giáo, sư phụ", "tone": 1 },
    { "py": "shi2", "pyMark": "shí", "hz": "十", "vi": "số mười", "tone": 2 },
    { "py": "shi3", "pyMark": "shǐ", "hz": "史", "vi": "lịch sử", "tone": 3 },
    { "py": "shi4", "pyMark": "shì", "hz": "是", "vi": "là, đúng", "tone": 4 },

    { "py": "wen1", "pyMark": "wēn", "hz": "温", "vi": "ấm áp, ôn tập", "tone": 1 },
    { "py": "wen2", "pyMark": "wén", "hz": "文", "vi": "chữ viết, văn hóa", "tone": 2 },
    { "py": "wen3", "pyMark": "wěn", "hz": "稳", "vi": "vững vàng, ổn định", "tone": 3 },
    { "py": "wen4", "pyMark": "wèn", "hz": "问", "vi": "hỏi", "tone": 4 },

    { "py": "tang1", "pyMark": "tāng", "hz": "汤", "vi": "canh, súp", "tone": 1 },
    { "py": "tang2", "pyMark": "táng", "hz": "糖", "vi": "đường, kẹo", "tone": 2 },
    { "py": "tang3", "pyMark": "tǎng", "hz": "躺", "vi": "nằm", "tone": 3 },
    { "py": "tang4", "pyMark": "tàng", "hz": "烫", "vi": "nóng bỏng, ủi", "tone": 4 },

    { "py": "fei1", "pyMark": "fēi", "hz": "飞", "vi": "bay", "tone": 1 },
    { "py": "fei2", "pyMark": "féi", "hz": "肥", "vi": "béo, màu mỡ", "tone": 2 },
    { "py": "fei3", "pyMark": "fěi", "hz": "匪", "vi": "kẻ cướp", "tone": 3 },
    { "py": "fei4", "pyMark": "fèi", "hz": "费", "vi": "chi phí, tốn", "tone": 4 },

    { "py": "xi1", "pyMark": "xī", "hz": "西", "vi": "phía tây", "tone": 1 },
    { "py": "xi2", "pyMark": "xí", "hz": "习", "vi": "học tập, luyện tập", "tone": 2 },
    { "py": "xi3", "pyMark": "xǐ", "hz": "洗", "vi": "rửa, giặt", "tone": 3 },
    { "py": "xi4", "pyMark": "xì", "hz": "细", "vi": "nhỏ, mảnh, tỉ mỉ", "tone": 4 },

    { "py": "bao1", "pyMark": "bāo", "hz": "包", "vi": "túi xách, gói", "tone": 1 },
    { "py": "bao2", "pyMark": "báo", "hz": "雹", "vi": "mưa đá", "tone": 2 },
    { "py": "bao3", "pyMark": "bǎo", "hz": "保", "vi": "bảo vệ, giữ gìn", "tone": 3 },
    { "py": "bao4", "pyMark": "bào", "hz": "报", "vi": "báo chí, báo cáo", "tone": 4 },

    { "py": "fang1", "pyMark": "fāng", "hz": "方", "vi": "phương hướng, hình vuông", "tone": 1 },
    { "py": "fang2", "pyMark": "fáng", "hz": "房", "vi": "căn phòng, ngôi nhà", "tone": 2 },
    { "py": "fang3", "pyMark": "fǎng", "hz": "访", "vi": "thăm hỏi, phỏng vấn", "tone": 3 },
    { "py": "fang4", "pyMark": "fàng", "hz": "放", "vi": "đặt, để, thả", "tone": 4 },

    { "py": "ji1", "pyMark": "jī", "hz": "鸡", "vi": "con gà", "tone": 1 },
    { "py": "ji2", "pyMark": "jí", "hz": "级", "vi": "cấp bậc, lớp", "tone": 2 },
    { "py": "ji3", "pyMark": "jǐ", "hz": "挤", "vi": "chen chúc, vắt", "tone": 3 },
    { "py": "ji4", "pyMark": "jì", "hz": "记", "vi": "ghi nhớ", "tone": 4 },

    { "py": "qi1", "pyMark": "qī", "hz": "七", "vi": "số bảy", "tone": 1 },
    { "py": "qi2", "pyMark": "qí", "hz": "骑", "vi": "cưỡi, đạp xe", "tone": 2 },
    { "py": "qi3", "pyMark": "qǐ", "hz": "起", "vi": "dậy, bắt đầu", "tone": 3 },
    { "py": "qi4", "pyMark": "qì", "hz": "气", "vi": "không khí, tức giận", "tone": 4 },

    { "py": "fu1", "pyMark": "fū", "hz": "夫", "vi": "chồng, phu quân", "tone": 1 },
    { "py": "fu2", "pyMark": "fú", "hz": "服", "vi": "quần áo, phục vụ", "tone": 2 },
    { "py": "fu3", "pyMark": "fǔ", "hz": "府", "vi": "phủ, cơ quan", "tone": 3 },
    { "py": "fu4", "pyMark": "fù", "hz": "父", "vi": "cha, bố", "tone": 4 },

    { "py": "wu1", "pyMark": "wū", "hz": "屋", "vi": "căn phòng, nhà", "tone": 1 },
    { "py": "wu2", "pyMark": "wú", "hz": "无", "vi": "không có", "tone": 2 },
    { "py": "wu3", "pyMark": "wǔ", "hz": "五", "vi": "số năm", "tone": 3 },
    { "py": "wu4", "pyMark": "wù", "hz": "物", "vi": "đồ vật, sự vật", "tone": 4 },

    { "py": "bi1", "pyMark": "bī", "hz": "逼", "vi": "ép buộc", "tone": 1 },
    { "py": "bi2", "pyMark": "bí", "hz": "鼻", "vi": "cái mũi", "tone": 2 },
    { "py": "bi3", "pyMark": "bǐ", "hz": "比", "vi": "so sánh, so với", "tone": 3 },
    { "py": "bi4", "pyMark": "bì", "hz": "必", "vi": "tất yếu, nhất định", "tone": 4 },

    { "py": "mi1", "pyMark": "mī", "hz": "眯", "vi": "nheo mắt", "tone": 1 },
    { "py": "mi2", "pyMark": "mí", "hz": "迷", "vi": "say mê, lạc đường", "tone": 2 },
    { "py": "mi3", "pyMark": "mǐ", "hz": "米", "vi": "gạo, mét", "tone": 3 },
    { "py": "mi4", "pyMark": "mì", "hz": "密", "vi": "dày đặc, bí mật", "tone": 4 },

    { "py": "tong1", "pyMark": "tōng", "hz": "通", "vi": "thông suốt, thông qua", "tone": 1 },
    { "py": "tong2", "pyMark": "tóng", "hz": "同", "vi": "cùng, giống nhau", "tone": 2 },
    { "py": "tong3", "pyMark": "tǒng", "hz": "统", "vi": "thống nhất, toàn bộ", "tone": 3 },
    { "py": "tong4", "pyMark": "tòng", "hz": "痛", "vi": "đau đớn", "tone": 4 },

    { "py": "chi1", "pyMark": "chī", "hz": "吃", "vi": "ăn", "tone": 1 },
    { "py": "chi2", "pyMark": "chí", "hz": "迟", "vi": "muộn, chậm trễ", "tone": 2 },
    { "py": "chi3", "pyMark": "chǐ", "hz": "尺", "vi": "cái thước", "tone": 3 },
    { "py": "chi4", "pyMark": "chì", "hz": "翅", "vi": "cái cánh", "tone": 4 },

    { "py": "yan1", "pyMark": "yān", "hz": "烟", "vi": "khói, thuốc lá", "tone": 1 },
    { "py": "yan2", "pyMark": "yán", "hz": "言", "vi": "lời nói, ngôn ngữ", "tone": 2 },
    { "py": "yan3", "pyMark": "yǎn", "hz": "眼", "vi": "đôi mắt", "tone": 3 },
    { "py": "yan4", "pyMark": "yàn", "hz": "验", "vi": "kiểm nghiệm, thí nghiệm", "tone": 4 },

    { "py": "wan1", "pyMark": "wān", "hz": "弯", "vi": "cong, uốn cong", "tone": 1 },
    { "py": "wan2", "pyMark": "wán", "hz": "玩", "vi": "chơi, giải trí", "tone": 2 },
    { "py": "wan3", "pyMark": "wǎn", "hz": "晚", "vi": "buổi tối, muộn", "tone": 3 },
    { "py": "wan4", "pyMark": "wàn", "hz": "万", "vi": "mười nghìn, vạn", "tone": 4 }
  ],

  "pairs": {
    "1-1": [
      { "hz": "今天", "py": "jīn tiān", "vi": "hôm nay", "level": "HSK 1" },
      { "hz": "星期", "py": "xīng qī", "vi": "tuần, thứ", "level": "HSK 1" },
      { "hz": "医生", "py": "yī shēng", "vi": "bác sĩ", "level": "HSK 1" },
      { "hz": "开车", "py": "kāi chē", "vi": "lái xe (ô tô)", "level": "HSK 1" },
      { "hz": "飞机", "py": "fēi jī", "vi": "máy bay", "level": "HSK 1" },
      { "hz": "书包", "py": "shū bāo", "vi": "cặp sách, ba lô", "level": "HSK 2" },
      { "hz": "咖啡", "py": "kā fēi", "vi": "cà phê", "level": "HSK 2" },
      { "hz": "高中", "py": "gāo zhōng", "vi": "trường cấp 3 (THPT)", "level": "HSK 2" },
      { "hz": "开心", "py": "kāi xīn", "vi": "vui vẻ, phấn khởi", "level": "HSK 2" },
      { "hz": "阴天", "py": "yīn tiān", "vi": "trời âm u, râm mát", "level": "HSK 2" }
    ],

    "1-2": [
      { "hz": "中文", "py": "Zhōng wén", "vi": "tiếng Trung, chữ Trung", "level": "HSK 1" },
      { "hz": "中国", "py": "Zhōng guó", "vi": "Trung Quốc", "level": "HSK 1" },
      { "hz": "中学", "py": "zhōng xué", "vi": "trường trung học", "level": "HSK 1" },
      { "hz": "家人", "py": "jiā rén", "vi": "người nhà, gia đình", "level": "HSK 1" },
      { "hz": "帮忙", "py": "bāng máng", "vi": "giúp đỡ", "level": "HSK 2" },
      { "hz": "经常", "py": "jīng cháng", "vi": "thường xuyên", "level": "HSK 2" },
      { "hz": "刚才", "py": "gāng cái", "vi": "vừa nãy, lúc nãy", "level": "HSK 2" },
      { "hz": "新年", "py": "Xīn nián", "vi": "Năm mới, Tết", "level": "HSK 2" },
      { "hz": "出国", "py": "chū guó", "vi": "ra nước ngoài, xuất ngoại", "level": "HSK 2" },
      { "hz": "出门", "py": "chū mén", "vi": "ra khỏi nhà, ra ngoài", "level": "HSK 2" }
    ],

    "1-3": [
      { "hz": "机场", "py": "jī chǎng", "vi": "sân bay", "level": "HSK 1" },
      { "hz": "商场", "py": "shāng chǎng", "vi": "trung tâm thương mại", "level": "HSK 2" },
      { "hz": "开始", "py": "kāi shǐ", "vi": "bắt đầu", "level": "HSK 2" },
      { "hz": "身体", "py": "shēn tǐ", "vi": "cơ thể, sức khỏe", "level": "HSK 2" },
      { "hz": "中午", "py": "zhōng wǔ", "vi": "buổi trưa", "level": "HSK 1" },
      { "hz": "英语", "py": "Yīng yǔ", "vi": "tiếng Anh", "level": "HSK 2" },
      { "hz": "方法", "py": "fāng fǎ", "vi": "phương pháp, cách thức", "level": "HSK 2" },
      { "hz": "黑板", "py": "hēi bǎn", "vi": "bảng đen", "level": "HSK 2" },
      { "hz": "班长", "py": "bān zhǎng", "vi": "lớp trưởng", "level": "HSK 2" },
      { "hz": "公里", "py": "gōng lǐ", "vi": "ki-lô-mét, cây số", "level": "HSK 2" }
    ],

    "1-4": [
      { "hz": "高兴", "py": "gāo xìng", "vi": "vui, phấn khởi", "level": "HSK 1" },
      { "hz": "超市", "py": "chāo shì", "vi": "siêu thị", "level": "HSK 1" },
      { "hz": "医院", "py": "yī yuàn", "vi": "bệnh viện", "level": "HSK 1" },
      { "hz": "书店", "py": "shū diàn", "vi": "hiệu sách", "level": "HSK 1" },
      { "hz": "工作", "py": "gōng zuò", "vi": "làm việc, công việc", "level": "HSK 1" },
      { "hz": "天气", "py": "tiān qì", "vi": "thời tiết", "level": "HSK 1" },
      { "hz": "车站", "py": "chē zhàn", "vi": "bến xe, nhà ga", "level": "HSK 2" },
      { "hz": "生日", "py": "shēng rì", "vi": "sinh nhật", "level": "HSK 2" },
      { "hz": "希望", "py": "xī wàng", "vi": "hy vọng, mong muốn", "level": "HSK 2" },
      { "hz": "机票", "py": "jī piào", "vi": "vé máy bay", "level": "HSK 2" }
    ],

    "1-5": [
      { "hz": "多少", "py": "duō shao", "vi": "bao nhiêu", "level": "HSK 1" },
      { "hz": "妈妈", "py": "mā ma", "vi": "mẹ, má", "level": "HSK 1" },
      { "hz": "休息", "py": "xiū xi", "vi": "nghỉ ngơi", "level": "HSK 1" },
      { "hz": "东西", "py": "dōng xi", "vi": "đồ đạc, thứ", "level": "HSK 1" },
      { "hz": "包子", "py": "bāo zi", "vi": "bánh bao", "level": "HSK 1" },
      { "hz": "桌子", "py": "zhuō zi", "vi": "cái bàn", "level": "HSK 1" },
      { "hz": "衣服", "py": "yī fu", "vi": "quần áo", "level": "HSK 1" },
      { "hz": "先生", "py": "xiān sheng", "vi": "ông, ngài, tiên sinh", "level": "HSK 1" },
      { "hz": "舒服", "py": "shū fu", "vi": "dễ chịu, thoải mái", "level": "HSK 2" },
      { "hz": "妻子", "py": "qī zi", "vi": "vợ", "level": "HSK 2" }
    ],

    "2-1": [
      { "hz": "学生", "py": "xué shēng", "vi": "học sinh, sinh viên", "level": "HSK 1" },
      { "hz": "读书", "py": "dú shū", "vi": "đọc sách, đi học", "level": "HSK 1" },
      { "hz": "白天", "py": "bái tiān", "vi": "ban ngày", "level": "HSK 1" },
      { "hz": "昨天", "py": "zuó tiān", "vi": "hôm qua", "level": "HSK 1" },
      { "hz": "时间", "py": "shí jiān", "vi": "thời gian", "level": "HSK 1" },
      { "hz": "旁边", "py": "páng biān", "vi": "bên cạnh", "level": "HSK 2" },
      { "hz": "明天", "py": "míng tiān", "vi": "ngày mai", "level": "HSK 1" },
      { "hz": "房间", "py": "fáng jiān", "vi": "phòng, căn phòng", "level": "HSK 1" },
      { "hz": "回家", "py": "huí jiā", "vi": "về nhà", "level": "HSK 1" },
      { "hz": "前天", "py": "qián tiān", "vi": "hôm kia", "level": "HSK 1" }
    ],

    "2-2": [
      { "hz": "同学", "py": "tóng xué", "vi": "bạn cùng lớp, học viên", "level": "HSK 1" },
      { "hz": "学习", "py": "xué xí", "vi": "học, học tập", "level": "HSK 1" },
      { "hz": "篮球", "py": "lán qiú", "vi": "bóng rổ", "level": "HSK 2" },
      { "hz": "足球", "py": "zú qiú", "vi": "bóng đá", "level": "HSK 2" },
      { "hz": "明年", "py": "míng nián", "vi": "năm sau", "level": "HSK 1" },
      { "hz": "平时", "py": "píng shí", "vi": "ngày thường, bình thường", "level": "HSK 2" },
      { "hz": "回国", "py": "huí guó", "vi": "về nước", "level": "HSK 2" },
      { "hz": "回答", "py": "huí dá", "vi": "trả lời, đáp lời", "level": "HSK 1" },
      { "hz": "年级", "py": "nián jí", "vi": "khối lớp, năm học", "level": "HSK 2" },
      { "hz": "排球", "py": "pái qiú", "vi": "bóng chuyền", "level": "HSK 2" }
    ],

    "2-3": [
      { "hz": "没有", "py": "méi yǒu", "vi": "không có", "level": "HSK 1" },
      { "hz": "苹果", "py": "píng guǒ", "vi": "quả táo", "level": "HSK 1" },
      { "hz": "游泳", "py": "yóu yǒng", "vi": "bơi lội", "level": "HSK 2" },
      { "hz": "门口", "py": "mén kǒu", "vi": "cổng, cửa ra vào", "level": "HSK 2" },
      { "hz": "从小", "py": "cóng xiǎo", "vi": "từ nhỏ", "level": "HSK 2" },
      { "hz": "还有", "py": "hái yǒu", "vi": "còn có, ngoài ra", "level": "HSK 1" },
      { "hz": "牛奶", "py": "niú nǎi", "vi": "sữa bò", "level": "HSK 1" },
      { "hz": "而且", "py": "ér qiě", "vi": "hơn nữa, vả lại", "level": "HSK 2" },
      { "hz": "如果", "py": "rú guǒ", "vi": "nếu, nếu như", "level": "HSK 2" },
      { "hz": "词典", "py": "cí diǎn", "vi": "từ điển", "level": "HSK 2" }
    ],

    "2-4": [
      { "hz": "学校", "py": "xué xiào", "vi": "trường học", "level": "HSK 1" },
      { "hz": "还是", "py": "hái shì", "vi": "vẫn nên, hay là", "level": "HSK 2" },
      { "hz": "回去", "py": "huí qù", "vi": "quay về (rời người nói)", "level": "HSK 2" },
      { "hz": "红色", "py": "hóng sè", "vi": "màu đỏ", "level": "HSK 2" },
      { "hz": "白色", "py": "bái sè", "vi": "màu trắng", "level": "HSK 2" },
      { "hz": "前面", "py": "qián miàn", "vi": "phía trước", "level": "HSK 2" },
      { "hz": "门票", "py": "mén piào", "vi": "vé vào cửa", "level": "HSK 2" },
      { "hz": "来到", "py": "lái dào", "vi": "đến nơi, đi đến", "level": "HSK 1" },
      { "hz": "楼下", "py": "lóu xià", "vi": "tầng dưới, dưới lầu", "level": "HSK 1" },
      { "hz": "颜色", "py": "yán sè", "vi": "màu sắc", "level": "HSK 2" }
    ],

    "2-5": [
      { "hz": "什么", "py": "shén me", "vi": "cái gì, gì", "level": "HSK 1" },
      { "hz": "名字", "py": "míng zi", "vi": "tên, họ tên", "level": "HSK 1" },
      { "hz": "孩子", "py": "hái zi", "vi": "con cái, trẻ em", "level": "HSK 1" },
      { "hz": "前边", "py": "qián bian", "vi": "phía trước", "level": "HSK 1" },
      { "hz": "便宜", "py": "pián yi", "vi": "rẻ", "level": "HSK 1" },
      { "hz": "觉得", "py": "jué de", "vi": "cảm thấy, cho rằng", "level": "HSK 2" },
      { "hz": "回来", "py": "huí lai", "vi": "quay về (hướng người nói)", "level": "HSK 2" },
      { "hz": "爷爷", "py": "yé ye", "vi": "ông nội", "level": "HSK 2" },
      { "hz": "房子", "py": "fáng zi", "vi": "căn nhà, ngôi nhà", "level": "HSK 2" },
      { "hz": "朋友", "py": "péng you", "vi": "bạn bè", "level": "HSK 1" }
    ],

    "3-1": [
      { "hz": "老师", "py": "lǎo shī", "vi": "giáo viên, thầy/cô", "level": "HSK 1" },
      { "hz": "手机", "py": "shǒu jī", "vi": "điện thoại di động", "level": "HSK 1" },
      { "hz": "好听", "py": "hǎo tīng", "vi": "hay (âm thanh), êm tai", "level": "HSK 1" },
      { "hz": "火车", "py": "huǒ chē", "vi": "tàu hỏa", "level": "HSK 1" },
      { "hz": "烤鸭", "py": "kǎo yā", "vi": "vịt quay", "level": "HSK 2" },
      { "hz": "已经", "py": "yǐ jīng", "vi": "đã rồi", "level": "HSK 2" },
      { "hz": "打车", "py": "dǎ chē", "vi": "bắt xe taxi", "level": "HSK 2" },
      { "hz": "打开", "py": "dǎ kāi", "vi": "mở ra (quà, cửa, sách)", "level": "HSK 2" },
      { "hz": "北京", "py": "Běi jīng", "vi": "Bắc Kinh", "level": "HSK 1" },
      { "hz": "好吃", "py": "hǎo chī", "vi": "ngon (đồ ăn)", "level": "HSK 1" }
    ],

    "3-2": [
      { "hz": "小时", "py": "xiǎo shí", "vi": "tiếng đồng hồ", "level": "HSK 1" },
      { "hz": "有时", "py": "yǒu shí", "vi": "đôi khi, thỉnh thoảng", "level": "HSK 2" },
      { "hz": "旅游", "py": "lǚ yóu", "vi": "du lịch", "level": "HSK 2" },
      { "hz": "奶茶", "py": "nǎi chá", "vi": "trà sữa", "level": "HSK 2" },
      { "hz": "可能", "py": "kě néng", "vi": "có lẽ, có thể", "level": "HSK 2" },
      { "hz": "起床", "py": "qǐ chuáng", "vi": "thức dậy", "level": "HSK 1" },
      { "hz": "女儿", "py": "nǚ ér", "vi": "con gái", "level": "HSK 1" },
      { "hz": "小学", "py": "xiǎo xué", "vi": "trường tiểu học", "level": "HSK 1" },
      { "hz": "有名", "py": "yǒu míng", "vi": "nổi tiếng", "level": "HSK 1" },
      { "hz": "打球", "py": "dǎ qiú", "vi": "chơi bóng", "level": "HSK 1" }
    ],

    "3-3": [
      { "hz": "你好", "py": "nǐ hǎo", "sandhi": "ní hǎo", "vi": "xin chào", "level": "HSK 1" },
      { "hz": "水果", "py": "shuǐ guǒ", "sandhi": "shuí guǒ", "vi": "trái cây, hoa quả", "level": "HSK 1" },
      { "hz": "可以", "py": "kě yǐ", "sandhi": "ké yǐ", "vi": "có thể (được phép)", "level": "HSK 1" },
      { "hz": "手表", "py": "shǒu biǎo", "sandhi": "shóu biǎo", "vi": "đồng hồ đeo tay", "level": "HSK 2" },
      { "hz": "所以", "py": "suǒ yǐ", "sandhi": "suó yǐ", "vi": "cho nên, vì vậy", "level": "HSK 2" },
      { "hz": "哪里", "py": "nǎ lǐ", "sandhi": "ná lǐ", "vi": "đâu, ở đâu (khiêm tốn)", "level": "HSK 1" },
      { "hz": "好久", "py": "hǎo jiǔ", "sandhi": "háo jiǔ", "vi": "rất lâu", "level": "HSK 2" },
      { "hz": "广场", "py": "guǎng chǎng", "sandhi": "guáng chǎng", "vi": "quảng trường", "level": "HSK 2" },
      { "hz": "举手", "py": "jǔ shǒu", "sandhi": "jú shǒu", "vi": "giơ tay", "level": "HSK 2" },
      { "hz": "友好", "py": "yǒu hǎo", "sandhi": "yóu hǎo", "vi": "thân thiện, hữu nghị", "level": "HSK 2" }
    ],

    "3-4": [
      { "hz": "请问", "py": "qǐng wèn", "vi": "xin hỏi", "level": "HSK 1" },
      { "hz": "午饭", "py": "wǔ fàn", "vi": "bữa trưa", "level": "HSK 1" },
      { "hz": "早饭", "py": "zǎo fàn", "vi": "bữa sáng", "level": "HSK 1" },
      { "hz": "网上", "py": "wǎng shàng", "vi": "trên mạng", "level": "HSK 2" },
      { "hz": "礼物", "py": "lǐ wù", "vi": "quà tặng", "level": "HSK 2" },
      { "hz": "准备", "py": "zhǔn bèi", "vi": "chuẩn bị, dự định", "level": "HSK 2" },
      { "hz": "酒店", "py": "jiǔ diàn", "vi": "khách sạn", "level": "HSK 2" },
      { "hz": "跑步", "py": "pǎo bù", "vi": "chạy bộ", "level": "HSK 2" },
      { "hz": "走路", "py": "zǒu lù", "vi": "đi bộ", "level": "HSK 2" },
      { "hz": "考试", "py": "kǎo shì", "vi": "thi, kỳ thi", "level": "HSK 2" }
    ],

    "3-5": [
      { "hz": "你们", "py": "nǐ men", "vi": "các bạn, các anh/chị", "level": "HSK 1" },
      { "hz": "饺子", "py": "jiǎo zi", "vi": "bánh sủi cảo", "level": "HSK 1" },
      { "hz": "喜欢", "py": "xǐ huan", "vi": "thích", "level": "HSK 1" },
      { "hz": "怎么", "py": "zěn me", "vi": "như thế nào, bằng cách nào", "level": "HSK 1" },
      { "hz": "早上", "py": "zǎo shang", "vi": "buổi sáng sớm", "level": "HSK 1" },
      { "hz": "晚上", "py": "wǎn shang", "vi": "buổi tối", "level": "HSK 1" },
      { "hz": "椅子", "py": "yǐ zi", "vi": "cái ghế", "level": "HSK 1" },
      { "hz": "奶奶", "py": "nǎi nai", "vi": "bà nội", "level": "HSK 2" },
      { "hz": "本子", "py": "běn zi", "vi": "quyển vở", "level": "HSK 2" },
      { "hz": "眼睛", "py": "yǎn jing", "vi": "đôi mắt", "level": "HSK 2" }
    ],

    "4-1": [
      { "hz": "大家", "py": "dà jiā", "vi": "mọi người, tất cả", "level": "HSK 1" },
      { "hz": "上班", "py": "shàng bān", "vi": "đi làm", "level": "HSK 1" },
      { "hz": "下班", "py": "xià bān", "vi": "tan làm", "level": "HSK 1" },
      { "hz": "面包", "py": "miàn bāo", "vi": "bánh mì", "level": "HSK 1" },
      { "hz": "蛋糕", "py": "dàn gāo", "vi": "bánh kem, bánh ga-tô", "level": "HSK 2" },
      { "hz": "唱歌", "py": "chàng gē", "vi": "ca hát", "level": "HSK 1" },
      { "hz": "上车", "py": "shàng chē", "vi": "lên xe", "level": "HSK 1" },
      { "hz": "在家", "py": "zài jiā", "vi": "ở nhà", "level": "HSK 1" },
      { "hz": "汽车", "py": "qì chē", "vi": "xe ô tô", "level": "HSK 1" },
      { "hz": "半天", "py": "bàn tiān", "vi": "nửa ngày, một lúc lâu", "level": "HSK 1" }
    ],

    "4-2": [
      { "hz": "大学", "py": "dà xué", "vi": "trường đại học", "level": "HSK 1" },
      { "hz": "去年", "py": "qù nián", "vi": "năm ngoái", "level": "HSK 1" },
      { "hz": "外国", "py": "wài guó", "vi": "nước ngoài", "level": "HSK 2" },
      { "hz": "过年", "py": "guò nián", "vi": "đón Tết, ăn Tết", "level": "HSK 2" },
      { "hz": "姓名", "py": "xìng míng", "vi": "họ và tên", "level": "HSK 2" },
      { "hz": "上学", "py": "shàng xué", "vi": "đi học", "level": "HSK 1" },
      { "hz": "病人", "py": "bìng rén", "vi": "bệnh nhân", "level": "HSK 1" },
      { "hz": "半年", "py": "bàn nián", "vi": "nửa năm", "level": "HSK 1" },
      { "hz": "报名", "py": "bào míng", "vi": "đăng ký, ghi danh", "level": "HSK 2" },
      { "hz": "课堂", "py": "kè táng", "vi": "lớp học, giờ học", "level": "HSK 2" }
    ],

    "4-3": [
      { "hz": "上午", "py": "shàng wǔ", "vi": "buổi sáng (8h–12h)", "level": "HSK 1" },
      { "hz": "下午", "py": "xià wǔ", "vi": "buổi chiều", "level": "HSK 1" },
      { "hz": "下雪", "py": "xià xuě", "vi": "tuyết rơi", "level": "HSK 1" },
      { "hz": "下雨", "py": "xià yǔ", "vi": "trời mưa", "level": "HSK 1" },
      { "hz": "汉语", "py": "Hàn yǔ", "vi": "tiếng Hán, tiếng Trung", "level": "HSK 1" },
      { "hz": "自己", "py": "zì jǐ", "vi": "tự mình, bản thân", "level": "HSK 2" },
      { "hz": "饭馆", "py": "fàn guǎn", "vi": "quán ăn, nhà hàng", "level": "HSK 2" },
      { "hz": "地铁", "py": "dì tiě", "vi": "tàu điện ngầm", "level": "HSK 2" },
      { "hz": "跳舞", "py": "tiào wǔ", "vi": "nhảy, múa", "level": "HSK 2" },
      { "hz": "报纸", "py": "bào zhǐ", "vi": "báo giấy", "level": "HSK 2" }
    ],

    "4-4": [
      { "hz": "再见", "py": "zài jiàn", "vi": "tạm biệt", "level": "HSK 1" },
      { "hz": "做饭", "py": "zuò fàn", "vi": "nấu cơm", "level": "HSK 1" },
      { "hz": "电话", "py": "diàn huà", "vi": "điện thoại", "level": "HSK 1" },
      { "hz": "现在", "py": "xiàn zài", "vi": "bây giờ", "level": "HSK 1" },
      { "hz": "看见", "py": "kàn jiàn", "vi": "nhìn thấy", "level": "HSK 1" },
      { "hz": "睡觉", "py": "shuì jiào", "vi": "ngủ", "level": "HSK 1" },
      { "hz": "汉字", "py": "Hàn zì", "vi": "chữ Hán", "level": "HSK 1" },
      { "hz": "介绍", "py": "jiè shào", "vi": "giới thiệu", "level": "HSK 2" },
      { "hz": "教室", "py": "jiào shì", "vi": "phòng học", "level": "HSK 2" },
      { "hz": "运动", "py": "yùn dòng", "vi": "vận động, thể thao", "level": "HSK 2" }
    ],

    "4-5": [
      { "hz": "谢谢", "py": "xiè xie", "vi": "cảm ơn", "level": "HSK 1" },
      { "hz": "认识", "py": "rèn shi", "vi": "quen biết, làm quen", "level": "HSK 1" },
      { "hz": "爸爸", "py": "bà ba", "vi": "bố, cha", "level": "HSK 1" },
      { "hz": "外边", "py": "wài bian", "vi": "bên ngoài", "level": "HSK 1" },
      { "hz": "裤子", "py": "kù zi", "vi": "cái quần", "level": "HSK 2" },
      { "hz": "进来", "py": "jìn lai", "vi": "đi vào (hướng người nói)", "level": "HSK 2" },
      { "hz": "记得", "py": "jì de", "vi": "nhớ", "level": "HSK 2" },
      { "hz": "丈夫", "py": "zhàng fu", "vi": "chồng", "level": "HSK 2" },
      { "hz": "事情", "py": "shì qing", "vi": "sự việc, công việc", "level": "HSK 2" },
      { "hz": "告诉", "py": "gào su", "vi": "nói cho biết, báo cho", "level": "HSK 2" }
    ]
  }
};
