// Tiếng Trung Dễ Hiểu · Truyện tranh ngữ pháp HSK 1 (Bài 01–05) — nạp lười khi mở tab Ngữ pháp.
window.GRAMMAR_COMICS = window.GRAMMAR_COMICS || {};
Object.assign(window.GRAMMAR_COMICS, {
  "hsk1-1": [
    {
      formula: "[Tên/Chức danh] + 好 / 您好 · 谢谢 → 不客气",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy dịch",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "老师，你好吗？", wrong: true, vi: "Thầy có khỏe không?" },
            { side: "right", sayVi: "Gặp mặt không chào kiểu đó!", fn: 1 }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_teach", "mao_aha"],
          bubbles: [
            { side: "left", sayVi: "Chào thầy cô dùng **您** nhé!" },
            { side: "right", zh: "王老师，您好！", py: "Wáng lǎoshī, nín hǎo!", speak: true, vi: "Em chào thầy Vương ạ!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "同学们，你们好！大家好！", py: "Tóngxuémen, nǐmen hǎo! Dàjiā hǎo!", speak: true, fn: 2, vi: "Chào các em! Chào mọi người!" }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_happy", "alex_listen"],
          bubbles: [
            { side: "left", zh: "谢谢老师！", py: "Xièxie lǎoshī!", speak: true, vi: "Cảm ơn thầy ạ!" },
            { side: "right", zh: "不客气！", py: "Bú kèqi!", speak: true, fn: 3, vi: "Không có gì!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Không chào thầy cô bằng **老师，你好吗？** theo kiểu dịch _\"How are you?\"_ — gặp mặt chỉ cần nói **[Tên/Chức danh] + 您好** hoặc **好**." },
        { mark: "*2", text: "Bạn bè cùng lứa dùng **你好**, người lớn/thầy cô dùng **您好**, tập thể dùng **大家好** hoặc **你们好**." },
        { mark: "*3", text: "Cách đáp lại lời cảm ơn **谢谢** là **不客气** (đọc biến điệu thành _bú kèqi_)." }
      ]
    },
    {
      formula: "Thanh 3 + Thanh 3 → 2 + 3 · 不 + Thanh 4 → bú",
      cols: 3,
      panels: [
        {
          stamp: "Biến thanh 3",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "你好！", py: "nǐ hǎo", speak: true, fn: 1, vi: "Đọc thành **ní hǎo**!" }
          ]
        },
        {
          stamp: "Biến điệu 不",
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "不客气！", py: "bú kèqi", speak: true, fn: 2, vi: "Trước thanh 4, **不** đổi thành **bú**!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "谢谢！你们！", py: "Xièxie! Nǐmen!", speak: true, fn: 3, vi: "Âm sau đọc thanh nhẹ, ngắn gọn!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Hai thanh 3 đi liền nhau:** Âm tiết đầu đọc thành **thanh 2** (ví dụ **你好** viết _nǐ hǎo_, đọc _ní hǎo_)." },
        { mark: "*2", text: "**Biến điệu chữ 不:** Bình thường đọc thanh 4 (_bù_), nhưng đứng trước âm tiết thanh 4 khác thì đọc thành **thanh 2** (_bú_), ví dụ **不客气** (_bú kèqi_)." },
        { mark: "*3", text: "**Thanh nhẹ:** Âm không dấu trong **谢谢** (_xièxie_), **你们** (_nǐmen_), **同学们** (_tóngxuémen_) đọc ngắn và nhẹ, không kéo dài giọng." }
      ]
    }
  ],

  "hsk1-2": [
    {
      formula: "S + 叫 + 什么名字？ · S + 叫 + [Tên]",
      cols: 2,
      panels: [
        {
          stamp: "Sai trật tự",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "你叫名字什么？", wrong: true, vi: "Bạn tên gì?" },
            { side: "right", sayVi: "Đưa **什么** ra trước **名字**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "请问，你叫什么名字？", py: "Qǐngwèn, nǐ jiào shénme míngzi?", speak: true, vi: "Xin hỏi bạn tên là gì?" }
          ]
        },
        {
          stamp: "Bẫy 是",
          layout: "duo",
          chars: ["mao_confused", "alex_sigh"],
          bubbles: [
            { side: "left", zh: "我叫是李文。", wrong: true, vi: "Em tên là Lý Văn." },
            { side: "right", sayVi: "Có **叫** rồi thì bỏ **是**!", fn: 2 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "我叫陈天中。", py: "Wǒ jiào Chén Tiānzhōng.", speak: true, vi: "Tôi tên là Trần Thiên Trung." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Đại từ **什么** đứng ngay **trước danh từ** (_什么名字_) hoặc đúng vị trí tân ngữ — không xếp xuôi kiểu Việt (_名字什么_) và không đảo lên đầu câu như tiếng Anh." },
        { mark: "*2", text: "Bản thân động từ **叫** đã là _\"tên là\"_, tuyệt đối **không** thêm **是** trước hoặc sau **叫** (tránh nói _我叫是李文_)." }
      ]
    },
    {
      formula: "Người mắc lỗi: 对不起 → Người nghe: 没关系 / 没事",
      cols: 3,
      panels: [
        {
          stamp: "Ngược vai",
          layout: "solo",
          chars: ["mao_wave"],
          bubbles: [
            { side: "center", zh: "没关系！", wrong: true, fn: 1, vi: "(Gây lỗi mà tự nói không sao?!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "对不起，我不认识他。", py: "Duìbuqǐ, wǒ bú rènshi tā.", speak: true, vi: "Xin lỗi, tôi không quen anh ấy." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "没关系！没事！", py: "Méi guānxi! Méishì!", speak: true, fn: 2, vi: "Không sao đâu! Không có việc gì đâu!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Đúng vai giao tiếp:** Người mắc lỗi hoặc nhờ làm phiền phải nói **对不起** (Xin lỗi); tuyệt đối không tự nói **没关系** thay cho **对不起**." },
        { mark: "*2", text: "Người tiếp nhận đáp lại **没关系** (Không sao đâu) hoặc thân mật hơn là **没事** (Không có việc gì đâu)." }
      ]
    }
  ],

  "hsk1-3": [
    {
      formula: "A + 是 / 不是 + B (+ 吗？)",
      cols: 2,
      panels: [
        {
          stamp: "Thiếu 是",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "你老师吗？", wrong: true, vi: "Thầy giáo viên à?" }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_teach", "mao_aha"],
          bubbles: [
            { side: "left", sayVi: "Nối 2 danh từ phải có **是**!" },
            { side: "right", zh: "您是老师吗？", py: "Nín shì lǎoshī ma?", speak: true, vi: "Thầy là giáo viên phải không?" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "我是中国人，他不是中国人。", py: "Wǒ shì Zhōngguórén, tā bú shì Zhōngguórén.", speak: true, fn: 1, vi: "Tôi là người TQ, anh ấy không phải." }
          ]
        },
        {
          stamp: "Bẫy 吗",
          layout: "duo",
          chars: ["mao_confused", "alex_sigh"],
          bubbles: [
            { side: "left", zh: "她是谁吗？", wrong: true, vi: "Cô ấy là ai à?" },
            { side: "right", zh: "她是谁？", py: "Tā shì shéi?", speak: true, fn: 2, vi: "Có **谁** thì bỏ **吗**!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Phủ định 不是 đọc biến điệu _bú shì_** (chữ 不 trước thanh 4 đổi thành thanh 2). Câu hỏi Đúng/Không thêm **吗** cuối câu: _A + 是 + B + 吗？_" },
        { mark: "*2", text: "**Cấm kỵ:** Khi câu đã có từ nghi vấn (**谁** ai, **哪** nào, **什么** gì) thì **không** thêm **吗** ở cuối câu." }
      ]
    },
    {
      formula: "Chủ sở hữu / Miêu tả + 的 + Danh từ",
      cols: 3,
      panels: [
        {
          stamp: "Ngược",
          layout: "solo",
          chars: ["mao_book"],
          bubbles: [
            { side: "center", zh: "书的我！", wrong: true, vi: "“Tôi của sách?!”" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "这是我的中文书。", py: "Zhè shì wǒ de Zhōngwén shū.", speak: true, fn: 1, vi: "Đây là sách tiếng Trung của tôi." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "她是我姐姐的朋友。", py: "Tā shì wǒ jiějie de péngyou.", speak: true, fn: 2, vi: "Cô ấy là bạn của chị gái tôi." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Đảo ngược tiếng Việt:** Định ngữ sở hữu hoặc miêu tả luôn đứng **trước 的**, danh từ chính đứng **sau 的** (_我的书_ sách của tôi · _你的中文老师_ giáo viên tiếng Trung của bạn)." },
        { mark: "*2", text: "**Lược bỏ 的:** Với quan hệ thân thiết (**我妈妈**, **我姐姐**, **我朋友**), tiếng Trung thường bỏ chữ **的** cho tự nhiên." }
      ]
    }
  ],

  "hsk1-4": [
    {
      formula: "S + 有 + [SL] + N · S + 没有 + N · 几 (+ LT) vs 多少",
      cols: 2,
      panels: [
        {
          stamp: "Cấm 不有",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我不有妹妹！", wrong: true, vi: "Em không có em gái!" },
            { side: "right", sayVi: "Phủ định **有** chỉ dùng **没有**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "我没有妹妹，我有一个弟弟。", py: "Wǒ méiyǒu mèimei, wǒ yǒu yí gè dìdi.", speak: true, vi: "Tôi không có em gái, có một em trai." }
          ]
        },
        {
          stamp: "Bẫy 二/两",
          layout: "duo",
          chars: ["mao_confused", "alex_teach"],
          bubbles: [
            { side: "left", zh: "二个孩子", wrong: true, vi: "Hai người con" },
            { side: "right", zh: "两个孩子", py: "liǎng gè háizi", speak: true, fn: 2, vi: "Trước lượng từ dùng **两**!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "你们学校有多少学生？", py: "Nǐmen xuéxiào yǒu duōshao xuéshēng?", speak: true, fn: 3, vi: "Trường các bạn có bao nhiêu học sinh?" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Động từ **有** chỉ có dạng phủ định duy nhất là **没有** (tuyệt đối không nói _不有_), khi phủ định thường không thêm số lượng." },
        { mark: "*2", text: "Đếm số 2 trước lượng từ (**个**, **本**…) bắt buộc dùng **两** (_两个孩子_), không dùng _二个孩子_." },
        { mark: "*3", text: "Hỏi số lượng: **几** đoán dưới 10 và **bắt buộc có lượng từ** (_几个孩子_); **多少** hỏi số bất kỳ và **có thể lược lượng từ** (_多少学生_)." }
      ]
    },
    {
      formula: "几岁？(trẻ nhỏ) · 多大？(lịch sự) · S + Số + 岁",
      cols: 2,
      panels: [
        {
          layout: "solo",
          chars: ["alex_listen"],
          bubbles: [
            { side: "center", zh: "你妹妹今年几岁？", py: "Nǐ mèimei jīnnián jǐ suì?", speak: true, fn: 1, vi: "Em gái bạn năm nay mấy tuổi?" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "她今年六岁。", py: "Tā jīnnián liù suì.", speak: true, vi: "Em ấy năm nay 6 tuổi." }
          ]
        },
        {
          stamp: "Bỏ 是",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我是二十岁。", wrong: true, vi: "Em 20 tuổi." },
            { side: "right", zh: "我二十岁。", py: "Wǒ èrshí suì.", speak: true, fn: 2, vi: "Nói tuổi bỏ **是** và **有**!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "你今年多大？", py: "Nǐ jīnnián duō dà?", speak: true, vi: "Bạn năm nay bao nhiêu tuổi? (lịch sự)" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Hỏi trẻ nhỏ (dưới 10 tuổi) dùng **几岁**; hỏi người ngang hàng hoặc lớn hơn lịch sự dùng **你今年多大？**." },
        { mark: "*2", text: "Nói tuổi đi thẳng **Chủ ngữ + (今年) + Số + 岁** — **không** dùng **是** hay **有** (không nói _我是二十岁_)." }
      ]
    }
  ],

  "hsk1-5": [
    {
      formula: "Năm → Tháng 月 → Ngày 号/日 → Thứ 星期",
      cols: 3,
      panels: [
        {
          stamp: "Ngược",
          layout: "solo",
          chars: ["mao_wave"],
          bubbles: [
            { side: "center", zh: "十号九月！", wrong: true, fn: 1, vi: "(Xếp xuôi kiểu Việt → Sai!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "今天九月十号，星期六。", py: "Jīntiān jiǔ yuè shí hào, xīngqīliù.", speak: true, vi: "Hôm nay 10/9, thứ Bảy." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "今天星期五！", py: "Jīntiān xīngqīwǔ!", speak: true, fn: 2, vi: "Hôm nay thứ Sáu (không cần 是)!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Ngày tháng tiếng Trung luôn đi từ **Lớn → Nhỏ**: **[Năm] + [Tháng 月] + [Ngày 号/日] + [Thứ 星期…]** — bắt buộc viết **九月十号**, không dịch ngược thành _十号九月_." },
        { mark: "*2", text: "**Câu vị ngữ danh từ:** Khi báo thứ, ngày, tuổi có thể **bỏ động từ 是** (_今天星期五_)." }
      ]
    },
    {
      formula: "S + 会 + Động từ (Kỹ năng học được / Sẽ)",
      cols: 2,
      panels: [
        {
          stamp: "Nhầm 知道",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我知道做中国菜！", wrong: true, vi: "Em biết nấu món TQ!" },
            { side: "right", sayVi: "Kỹ năng học được phải dùng **会**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "我会做中国菜，你呢？", py: "Wǒ huì zuò Zhōngguócài, nǐ ne?", speak: true, vi: "Tôi biết nấu món Trung Quốc, còn bạn?" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "明天会下雨。", py: "Míngtiān huì xià yǔ.", speak: true, fn: 2, vi: "Ngày mai sẽ mưa." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "我会说汉语！", py: "Wǒ huì shuō Hànyǔ!", speak: true, vi: "Tôi biết nói tiếng Trung!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Phân biệt 会 vs 知道:** Biết một **kỹ năng** qua học tập/rèn luyện (nấu ăn, bơi, nói tiếng Trung) dùng **会**; chỉ dùng **知道** khi biết thông tin/sự việc." },
        { mark: "*2", text: "Ngoài chỉ kỹ năng, **会 + Động từ** còn diễn tả **dự đoán tương lai** (_sẽ…_, ví dụ _明天会下雨_)." }
      ]
    }
  ]
});
