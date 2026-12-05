// Tiếng Trung Dễ Hiểu · Truyện tranh ngữ pháp HSK 1 (đủ 15 bài, Bài 01–15 · 30 chương) — nạp lười khi mở Trang chủ hoặc tab Ngữ pháp.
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
  ],

  "hsk1-6": [
    {
      formula: "S + (想) + [Phương tiện] + 去 + [Nơi chốn] + [Làm gì]",
      cols: 2,
      panels: [
        {
          stamp: "Sai trật tự",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我去超市坐出租车！", wrong: true, vi: "Em đi siêu thị bằng taxi!" },
            { side: "right", sayVi: "Đưa phương tiện **坐出租车** lên trước **去**!", fn: 1 }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_teach", "mao_aha"],
          bubbles: [
            { side: "left", sayVi: "Nhớ chuỗi: **Muốn → Đi bằng gì → Đi đâu → Làm gì**!" },
            { side: "right", zh: "我想坐出租车去超市买东西。", py: "Wǒ xiǎng zuò chūzūchē qù chāoshì mǎi dōngxi.", speak: true, vi: "Tôi muốn đi taxi đến siêu thị mua đồ." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "我想去超市买包子。", py: "Wǒ xiǎng qù chāoshì mǎi bāozi.", speak: true, fn: 2, vi: "Tôi muốn đến siêu thị mua bánh bao." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "你去哪儿买东西？", py: "Nǐ qù nǎr mǎi dōngxi?", speak: true, vi: "Bạn đi đâu mua đồ thế?" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Phương tiện đứng TRƯỚC động từ 去:** Nói **坐出租车去超市**, không đặt _坐出租车_ ở cuối câu như tiếng Việt (_我去超市坐出租车_ là sai trật tự)." },
        { mark: "*2", text: "**Câu liên động:** Đặt **想** (muốn) trước chuỗi **去 + [Nơi chốn] + [Động từ mục đích]** — không cần thêm từ nối giữa hai động từ." }
      ]
    },
    {
      formula: "S + 怎么 + Động từ? · 手机号 + 是多少？",
      cols: 3,
      panels: [
        {
          stamp: "Bẫy 几号",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "你的手机号是几号？", wrong: true, fn: 1, vi: "(Số dài dùng **多少**, không dùng **几号**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "请问，你的手机号是多少？", py: "Qǐngwèn, nǐ de shǒujīhào shì duōshao?", speak: true, vi: "Xin hỏi số điện thoại của bạn là bao nhiêu?" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "你怎么去超市？", py: "Nǐ zěnme qù chāoshì?", speak: true, fn: 2, vi: "Bạn đến siêu thị bằng cách nào?" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Hỏi **số điện thoại** hay dãy số dài phải dùng **多少** (_你的手机号是多少？_), tránh dùng **几号** (vì _几号_ chỉ dùng hỏi ngày mùng mấy)." },
        { mark: "*2", text: "**怎么 + Động từ** hỏi **cách thức / phương tiện** (_怎么去_ đi bằng cách nào · _怎么做_ làm thế nào), luôn đứng ngay **trước động từ**." }
      ]
    }
  ],

  "hsk1-7": [
    {
      formula: "[Buổi] + [Số] 点 + ([Số] 分 / 半) · 2 giờ = 两点",
      cols: 2,
      panels: [
        {
          stamp: "Ngược buổi",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "八点晚上！", wrong: true, vi: "8 giờ tối!" },
            { side: "right", sayVi: "Lớn trước nhỏ sau: **Buổi → Giờ → Phút**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "现在早上七点半。", py: "Xiànzài zǎoshang qī diǎn bàn.", speak: true, vi: "Bây giờ là 7 giờ rưỡi sáng." }
          ]
        },
        {
          stamp: "Bẫy 二点",
          layout: "duo",
          chars: ["mao_confused", "alex_sigh"],
          bubbles: [
            { side: "left", zh: "下午二点十分。", wrong: true, vi: "2 giờ 10 chiều." },
            { side: "right", sayVi: "2 giờ bắt buộc dùng **两点**!", fn: 2 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "下午两点十分！", py: "Xiàwǔ liǎng diǎn shí fēn!", speak: true, vi: "2 giờ 10 phút chiều!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Trật tự thời gian luôn từ **Lớn → Nhỏ**: đặt buổi (**早上 / 上午 / 下午 / 晚上**) **trước** số giờ (_晚上八点_, không nói _八点晚上_)." },
        { mark: "*2", text: "Nói **2 giờ** bắt buộc dùng **两点** (không dùng _二点_); còn 12 giờ vẫn đọc bình thường là **十二点**." }
      ]
    },
    {
      formula: "[Chủ ngữ] + [Thời gian] + [Động từ] (hoặc đầu câu)",
      cols: 3,
      panels: [
        {
          stamp: "Sai vị trí",
          layout: "solo",
          chars: ["mao_peek"],
          bubbles: [
            { side: "center", zh: "我下班晚上六点半。", wrong: true, fn: 1, vi: "(Đẩy thời gian xuống cuối câu → Sai!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "我晚上六点半下班。", py: "Wǒ wǎnshang liù diǎn bàn xiàbān.", speak: true, vi: "Tối 6 giờ rưỡi tôi tan làm." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "上午八点我上班。", py: "Shàngwǔ bā diǎn wǒ shàngbān.", speak: true, fn: 2, vi: "8 giờ sáng tôi đi làm." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Tiếng Trung **tuyệt đối không** đẩy thời gian xuống cuối câu như tiếng Việt — phải đặt **sau chủ ngữ, trước động từ** (_我晚上六点半下班_)." },
        { mark: "*2", text: "Khi muốn nhấn mạnh mốc giờ, có thể đưa trạng ngữ thời gian lên hẳn **đầu câu**, trước chủ ngữ (_上午八点我上班_)." }
      ]
    }
  ],

  "hsk1-8": [
    {
      formula: "S + (也) + 在 + [Địa điểm] + Động từ",
      cols: 2,
      panels: [
        {
          stamp: "Dịch xuôi",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我爸爸工作在医院。", wrong: true, vi: "Bố em làm việc ở bệnh viện." },
            { side: "right", sayVi: "Đưa **在 + Địa điểm** lên trước động từ!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "我爸爸在医院工作。", py: "Wǒ bàba zài yīyuàn gōngzuò.", speak: true, vi: "Bố tôi làm việc ở bệnh viện." }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_teach", "mao_happy"],
          bubbles: [
            { side: "left", sayVi: "Thêm **也** (cũng) thì đặt **也** trước **在** nhé!", fn: 2 },
            { side: "right", zh: "我妈妈也在学校工作。", py: "Wǒ māma yě zài xuéxiào gōngzuò.", speak: true, vi: "Mẹ tôi cũng làm việc ở trường học." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "我在书店买书。", py: "Wǒ zài shūdiàn mǎi shū.", speak: true, vi: "Tôi mua sách ở hiệu sách." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Để nói **\"làm gì ở đâu\"**, cụm **在 + [Địa điểm]** bắt buộc đứng **trước động từ** (_在医院工作_), tuyệt đối không đặt cuối câu như tiếng Việt (_工作在医院_)." },
        { mark: "*2", text: "Phó từ **也** (cũng) luôn đứng **trước giới từ 在** và động từ: _S + 也 + 在 + Địa điểm + V_." }
      ]
    },
    {
      formula: "[Người/Vật] + 在 + [Danh từ + 上 / 下 / 里]",
      cols: 3,
      panels: [
        {
          stamp: "Thừa 是",
          layout: "solo",
          chars: ["mao_peek"],
          bubbles: [
            { side: "center", zh: "小猫是在桌子上。", wrong: true, fn: 1, vi: "(Bản thân **在** là \"ở\" rồi, bỏ **是**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "小猫在桌子上！", py: "Xiǎomāo zài zhuōzi shàng!", speak: true, vi: "Con mèo nhỏ ở trên bàn!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "书也在桌子上。", py: "Shū yě zài zhuōzi shàng.", speak: true, fn: 2, vi: "Sách cũng ở trên bàn." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Khi chỉ vị trí tồn tại, **在** đã là động từ chính (_ở tại_), **không** thêm **是** vào trước **在** (tránh nói _猫是在桌子上_)." },
        { mark: "*2", text: "Phương vị từ (**上** trên, **下** dưới, **里** trong) đặt ngay **sau** danh từ đồ vật: _桌子上_ (trên bàn), ngược với thứ tự tiếng Việt." }
      ]
    }
  ],

  "hsk1-9": [
    {
      formula: "S + [Thời gian] + [在 + Địa điểm] + [Động từ]",
      cols: 2,
      panels: [
        {
          stamp: "Đảo trật tự",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我在学校明天上午学习。", wrong: true, vi: "Em ở trường sáng mai học." },
            { side: "right", sayVi: "Nhớ luật vàng: **Thời gian** trước **Địa điểm**!", fn: 1 }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_teach", "mao_aha"],
          bubbles: [
            { side: "left", sayVi: "Ai → Lúc nào → Ở đâu → Làm gì!" },
            { side: "right", zh: "我明天上午在学校学习汉语。", py: "Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí Hànyǔ.", speak: true, vi: "Sáng mai tôi học tiếng Trung ở trường." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_book"],
          bubbles: [
            { side: "center", zh: "我白天在书店读书。", py: "Wǒ báitiān zài shūdiàn dúshū.", speak: true, fn: 2, vi: "Ban ngày tôi đọc sách ở hiệu sách." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "明天上午我们在学校学习！", py: "Míngtiān shàngwǔ wǒmen zài xuéxiào xuéxí!", speak: true, vi: "Sáng mai chúng ta học ở trường nhé!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Khi câu có cả hai trạng ngữ, **Thời gian** luôn đứng **trước Địa điểm** (**明天上午** → **在学校** → **学习**), không đảo ngược trong cùng một vế." },
        { mark: "*2", text: "Công thức trục xương sống HSK: **Chủ ngữ + Thời gian + 在 Địa điểm + Hành động** (cũng có thể đưa Thời gian lên đầu câu trước Chủ ngữ)." }
      ]
    },
    {
      formula: "[Đồ vật + 上/里/前边/外边] + 有 + [SL] + N",
      cols: 3,
      panels: [
        {
          stamp: "Thiếu 上/里",
          layout: "solo",
          chars: ["mao_book"],
          bubbles: [
            { side: "center", zh: "椅子有一本书。", wrong: true, fn: 1, vi: "(Đồ vật làm nơi chốn phải thêm **上 / 里**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "椅子上有一本书。", py: "Yǐzi shàng yǒu yì běn shū.", speak: true, vi: "Trên ghế có một quyển sách." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "学校外边有很多人。", py: "Xuéxiào wàibian yǒu hěn duō rén.", speak: true, fn: 2, vi: "Ngoài trường có rất nhiều người." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Danh từ đồ vật (**椅子**, **桌子**) khi làm vị trí **bắt buộc** gắn phương vị từ (**上**, **里**, **前边**, **外边**) phía sau — nói _椅子有…_ sẽ nghe như \"cái ghế sở hữu\"." },
        { mark: "*2", text: "Câu tồn tại đảo nơi chốn lên đầu để giới thiệu vật chưa biết: **[Vị trí] + 有 + [Số lượng + Danh từ]**." }
      ]
    }
  ],

  "hsk1-10": [
    {
      formula: "S + 很 / 真 + Tính từ (Tuyệt đối bỏ 是)",
      cols: 2,
      panels: [
        {
          stamp: "Cấm 是",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "这件衣服是贵！", wrong: true, vi: "Chiếc áo này là đắt!" },
            { side: "right", sayVi: "Trước tính từ **CẤM dùng 是**, thay bằng **很 / 真**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "这件衣服很贵，那件很便宜。", py: "Zhè jiàn yīfu hěn guì, nà jiàn hěn piányi.", speak: true, vi: "Chiếc áo này đắt, chiếc kia rẻ." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "这儿的苹果真便宜！", py: "Zhèr de píngguǒ zhēn piányi!", speak: true, fn: 2, vi: "Táo ở đây rẻ thật đấy!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "这件衣服不贵。", py: "Zhè jiàn yīfu bú guì.", speak: true, vi: "Chiếc áo này không đắt." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Tiếng Trung **không bao giờ** dùng **是** nối trực tiếp với tính từ — câu khẳng định đệm phó từ mức độ **很** để giữ nhịp tự nhiên (không nhất thiết dịch là \"rất\")." },
        { mark: "*2", text: "Dùng **真 + Tính từ** để cảm thán chân thật (_真便宜!_ rẻ thật đấy · _真好!_ tốt thật đấy). Phủ định chỉ cần **不 + Tính từ** (_不贵_)." }
      ]
    },
    {
      formula: "[Vật] + 多少钱？ · Số + 块(钱) [nói] / 元 [viết]",
      cols: 3,
      panels: [
        {
          stamp: "Dư chữ",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "三十五块元！", wrong: true, fn: 1, vi: "(**块** và **元** đều là tệ — chỉ chọn MỘT!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_listen"],
          bubbles: [
            { side: "center", zh: "这儿的苹果多少钱？", py: "Zhèr de píngguǒ duōshao qián?", speak: true, vi: "Táo ở đây bao nhiêu tiền?" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "苹果十块钱，衣服三十五元。", py: "Píngguǒ shí kuài qián, yīfu sānshíwǔ yuán.", speak: true, fn: 2, vi: "Táo 10 tệ, áo 35 tệ." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**块** và **元** đều là đơn vị tiền tệ (Nhân dân tệ), tuyệt đối không ghép chung cả hai chữ thành _块元_." },
        { mark: "*2", text: "Nói chuyện hằng ngày dùng **块** hoặc **块钱** (_十块钱_); viết bảng giá, hóa đơn dùng **元** (_三十五元_, không thêm _钱_ sau _元_)." }
      ]
    }
  ],

  "hsk1-11": [
    {
      formula: "S + (正在 / 在) + V + (呢) · Phủ định: 没(在) + V",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy 了",
          layout: "duo",
          chars: ["mao_peek", "alex_stop"],
          bubbles: [
            { side: "left", zh: "他正在开车了！", wrong: true, vi: "Anh ấy đang lái xe rồi?!" },
            { side: "right", sayVi: "Đang diễn ra dùng **呢**, không gắn **了**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "他正在开车呢，不要打电话。", py: "Tā zhèngzài kāichē ne, búyào dǎ diànhuà.", speak: true, vi: "Anh ấy đang lái xe đấy, đừng gọi điện." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_book"],
          bubbles: [
            { side: "center", zh: "我读大学呢！", py: "Wǒ dú dàxué ne!", speak: true, fn: 2, vi: "Em đang học đại học đấy!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "我没睡觉，我在学习呢。", py: "Wǒ méi shuìjiào, wǒ zài xuéxí ne.", speak: true, vi: "Tôi không đang ngủ, tôi đang học đấy." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**正在 / 在 … 呢** diễn tả hành động **đang xảy ra**, không dùng chung với trợ từ hoàn thành **了**; phủ định dùng **没** hoặc **没在 + V** (và bỏ **呢**)." },
        { mark: "*2", text: "Có thể dùng đầy đủ **正在 + V + 呢**, hoặc dùng gọn một vế (**在 + V** hay **V + 呢**, ví dụ _我读大学呢_)." }
      ]
    },
    {
      formula: "S + V/Adj + 不 + V/Adj? (Cấm thêm 吗)",
      cols: 3,
      panels: [
        {
          stamp: "Thừa 吗",
          layout: "solo",
          chars: ["mao_wave"],
          bubbles: [
            { side: "center", zh: "你去不去书店吗？", wrong: true, fn: 1, vi: "(Đã **去不去** thì CẤM thêm **吗**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "明天你去不去书店？", py: "Míngtiān nǐ qù bú qù shūdiàn?", speak: true, vi: "Ngày mai bạn có đi hiệu sách không?" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "你是不是大学生？", py: "Nǐ shìbushì dàxuésheng?", speak: true, fn: 2, vi: "Bạn có phải là sinh viên đại học không?" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Câu hỏi chính phản (**V + 不 + V**) bản thân đã mang nghĩa nghi vấn — **tuyệt đối không** thêm **吗** ở cuối câu." },
        { mark: "*2", text: "Dùng được cho cả động từ lẫn tính từ: **是不是** (có phải không), **去不去** (có đi không), **忙不忙** (có bận không)." }
      ]
    }
  ],

  "hsk1-12": [
    {
      formula: "Khẳng định: S + V + 了 · Phủ định: S + 没 + V (Bỏ 了!)",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy 没…了",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "昨天没下雨了！", wrong: true, vi: "Hôm qua không mưa rồi!" },
            { side: "right", sayVi: "Phủ định quá khứ dùng **没** thì **XÓA 了** ngay!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "昨天没下雨，下雪了。", py: "Zuótiān méi xià yǔ, xià xuě le.", speak: true, vi: "Hôm qua trời không mưa, mà đổ tuyết rồi." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "今天天气冷了，多喝水！", py: "Jīntiān tiānqì lěng le, duō hē shuǐ!", speak: true, fn: 2, vi: "Hôm nay trời lạnh rồi, uống nhiều nước nhé!" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_peek"],
          bubbles: [
            { side: "center", zh: "我昨天没去医院看病。", py: "Wǒ zuótiān méi qù yīyuàn kànbìng.", speak: true, vi: "Hôm qua tôi không đi bệnh viện khám bệnh." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Quy tắc vàng 没 đi thì 了 biến:** Khi phủ định việc đã không xảy ra trong quá khứ dùng **没 + V** và **bỏ chữ 了** (_昨天没下雨_, không nói _没下雨了_)." },
        { mark: "*2", text: "Chữ **了** đặt cuối câu còn báo **trạng thái mới xuất hiện / thay đổi** (_天气冷了_ trời trở lạnh rồi · _下雪了_ đổ tuyết rồi)." }
      ]
    },
    {
      formula: "太 + Tính từ + 了！(Không kẹp 很)",
      cols: 3,
      panels: [
        {
          stamp: "Thừa 很",
          layout: "solo",
          chars: ["mao_wave"],
          bubbles: [
            { side: "center", zh: "今天太很冷了！", wrong: true, fn: 1, vi: "(Không kẹp **很** trong **太……了**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "今天太热了，我有点儿不舒服。", py: "Jīntiān tài rè le, wǒ yǒudiǎnr bù shūfu.", speak: true, fn: 2, vi: "Hôm nay nóng quá, tôi hơi khó chịu." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "太好了！明天天气不冷也不热！", py: "Tài hǎo le! Míngtiān tiānqì bù lěng yě bú rè!", speak: true, vi: "Tuyệt quá! Ngày mai trời không lạnh cũng không nóng!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Trong cấu trúc cảm thán **太 + Tính từ + 了！** không được chèn **很** vào giữa (tránh nói _太很冷了_)." },
        { mark: "*2", text: "**有点儿 + Tính từ** diễn tả sự hơi không hài lòng (_有点儿冷_ hơi lạnh · _有点儿不舒服_ hơi khó chịu), còn **一点儿** đặt sau động từ/trước danh từ (_喝一点儿水_)." }
      ]
    }
  ],

  "hsk1-13": [
    {
      formula: "请给 + [Người] + [Vật] · 给 + [Người] + 打电话",
      cols: 2,
      panels: [
        {
          stamp: "Dịch xuôi",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我打电话给我妈妈！", wrong: true, vi: "Em gọi điện cho mẹ em!" },
            { side: "right", sayVi: "Đưa **给 + Người nghe** lên trước **打电话**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "我给我妈妈打电话。", py: "Wǒ gěi wǒ māma dǎ diànhuà.", speak: true, vi: "Tôi gọi điện cho mẹ tôi." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_happy", "alex_listen"],
          bubbles: [
            { side: "left", zh: "服务员，请给我一杯茶！", py: "Fúwùyuán, qǐng gěi wǒ yì bēi chá!", speak: true, fn: 2, vi: "Phục vụ ơi, xin cho tôi một tách trà!" },
            { side: "right", zh: "先生，这是您的茶！", py: "Xiānsheng, zhè shì nín de chá!", speak: true, vi: "Thưa ông, đây là trà của ông ạ!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "王老师给了我一本中文书。", py: "Wáng lǎoshī gěi le wǒ yì běn Zhōngwén shū.", speak: true, vi: "Thầy Vương đã đưa cho tôi một quyển sách tiếng Trung." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Gọi điện cho ai dùng trật tự **[Ai] + 给 + [Người nghe] + 打电话** — tuyệt đối không dịch xuôi thành _打电话给我妈妈_." },
        { mark: "*2", text: "Câu hai tân ngữ với **给** luôn xếp **Người nhận trước, Đồ vật sau**: _请给我一杯茶_ (xin cho tôi một tách trà) · _给我一个面包_ (cho tôi một ổ bánh mì)." }
      ]
    },
    {
      formula: "V + 一下 (nhẹ nhàng) · 我可以 + V + 吗？",
      cols: 3,
      panels: [
        {
          stamp: "Từ ly hợp",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "我睡觉一下！", wrong: true, fn: 1, vi: "(Từ ly hợp — dùng **休息一下** nhé!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_peek"],
          bubbles: [
            { side: "center", zh: "我可以坐这儿一下吗？", py: "Wǒ kěyǐ zuò zhèr yíxià ma?", speak: true, fn: 2, vi: "Tôi có thể ngồi đây một lát không?" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "可以！你看一下这本书。", py: "Kěyǐ! Nǐ kàn yíxià zhè běn shū.", speak: true, vi: "Được chứ! Bạn xem qua quyển sách này một chút." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**V + 一下** làm hành động nhẹ nhàng, lịch sự (_看一下_ xem qua · _等一下_ đợi chút · _休息一下_ nghỉ chút). Tránh gắn thẳng sau động từ ly hợp như _睡觉一下_, _上班一下_." },
        { mark: "*2", text: "**我可以……吗？** là mẫu xin phép lịch sự nhất HSK 1; đồng ý đáp **可以**, từ chối lịch sự nói **对不起，不可以**." }
      ]
    }
  ],

  "hsk1-14": [
    {
      formula: "S + V + 了 + [Số lượng] + Danh từ",
      cols: 2,
      panels: [
        {
          stamp: "Thiếu SL",
          layout: "duo",
          chars: ["mao_book", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我昨天买汉语书了！", wrong: true, vi: "Hôm qua em mua sách tiếng Hán rồi!" },
            { side: "right", sayVi: "Đã xong có số lượng thì đặt **了** ngay **sau động từ**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "我昨天买了一本汉语书。", py: "Wǒ zuótiān mǎi le yì běn Hànyǔ shū.", speak: true, vi: "Hôm qua tôi đã mua một quyển sách tiếng Trung." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "昨天晚上我看了一个电影。", py: "Zuótiān wǎnshang wǒ kàn le yí gè diànyǐng.", speak: true, fn: 2, vi: "Tối qua tôi đã xem một bộ phim." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "今天早上我喝了一杯茶。", py: "Jīntiān zǎoshang wǒ hē le yì bēi chá.", speak: true, vi: "Sáng nay tôi đã uống một tách trà." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Khi hành động **đã hoàn thành** và tân ngữ có số lượng cụ thể, đặt **了** ngay **sau động từ**: **V + 了 + [Số lượng] + N** (_买了一本汉语书_)." },
        { mark: "*2", text: "Nhớ biến điệu chữ **一**: đứng trước thanh 4 đọc **yí** (_一个 yí gè_), đứng trước thanh 1/2/3 đọc **yì** (_一本 yì běn_, _一杯 yì bēi_)." }
      ]
    },
    {
      formula: "S (số nhiều) + 都 + V/Adj · 请不要 + V",
      cols: 3,
      panels: [
        {
          stamp: "Sai vị trí",
          layout: "solo",
          chars: ["mao_wave"],
          bubbles: [
            { side: "center", zh: "都我们是学生！", wrong: true, fn: 1, vi: "(Cấm đưa **都** lên đầu câu — đặt sau **我们**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "我们都在学习写汉字，请不要说话。", py: "Wǒmen dōu zài xuéxí xiě Hànzì, qǐng búyào shuōhuà.", speak: true, fn: 2, vi: "Chúng tôi đều đang học viết chữ Hán, xin đừng nói chuyện." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "我们都很喜欢学习汉语！", py: "Wǒmen dōu hěn xǐhuan xuéxí Hànyǔ!", speak: true, vi: "Chúng tôi đều rất thích học tiếng Trung!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Phó từ **都** luôn đứng **sau chủ ngữ số nhiều** và **trước động từ/tính từ** (_我们都是学生_), tuyệt đối không đứng trước chủ ngữ (_都我们…_ là sai)." },
        { mark: "*2", text: "**请不要 + Động từ** dùng để khuyên ngăn, nhắc nhở lịch sự (_请不要说话_ xin đừng nói chuyện · _不要打电话_ đừng gọi điện)." }
      ]
    }
  ],

  "hsk1-15": [
    {
      formula: "S + 什么时候 + Động từ?",
      cols: 2,
      panels: [
        {
          stamp: "Sai vị trí",
          layout: "duo",
          chars: ["mao_peek", "alex_stop"],
          bubbles: [
            { side: "left", zh: "你来机场什么时候？", wrong: true, vi: "Bạn đến sân bay khi nào?" },
            { side: "right", sayVi: "Đưa **什么时候** lên **trước động từ**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "你明天什么时候来大兴机场？", py: "Nǐ míngtiān shénme shíhou lái Dàxīng Jīchǎng?", speak: true, vi: "Ngày mai khi nào bạn tới sân bay Đại Hưng?" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_listen"],
          bubbles: [
            { side: "center", zh: "你什么时候去接家人？", py: "Nǐ shénme shíhou qù jiē jiārén?", speak: true, fn: 2, vi: "Khi nào bạn đi đón người nhà?" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "我下午三点去机场接男朋友！", py: "Wǒ xiàwǔ sān diǎn qù jīchǎng jiē nánpéngyou!", speak: true, vi: "3 giờ chiều tôi ra sân bay đón bạn trai!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**什么时候** (khi nào / bao giờ) là trạng ngữ thời gian nên đặt **sau chủ ngữ, trước động từ** — tuyệt đối không đặt cuối câu như tiếng Việt." },
        { mark: "*2", text: "Hỏi bằng **什么时候** ở vị trí nào thì khi trả lời chỉ việc thay mốc giờ (**下午三点**, **明天上午**…) vào đúng vị trí đó!" }
      ]
    },
    {
      formula: "S + V1，还 + V2 · [Số] + 个小时 (2 tiếng = 两个小时)",
      cols: 2,
      panels: [
        {
          stamp: "Nhầm 点/小时",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我在机场等了两个点！", wrong: true, vi: "Em đợi ở sân bay 2 giờ?!" },
            { side: "right", sayVi: "**点** là mốc mấy giờ — khoảng thời gian dùng **个小时**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "我在机场等了她两个小时。", py: "Wǒ zài jīchǎng děng le tā liǎng gè xiǎoshí.", speak: true, vi: "Tôi đã đợi cô ấy ở sân bay 2 tiếng đồng hồ." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_aha", "alex_thumb"],
          bubbles: [
            { side: "left", zh: "我会说汉语，还会写汉字！", py: "Wǒ huì shuō Hànyǔ, hái huì xiě Hànzì!", speak: true, fn: 2, vi: "Em biết nói tiếng Trung, còn biết viết chữ Hán nữa!" },
            { side: "right", sayVi: "Tốt lắm! Đạt chuẩn trọn bộ HSK 1 rồi đấy!" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "我买了苹果，还买了茶！", py: "Wǒ mǎi le píngguǒ, hái mǎi le chá!", speak: true, vi: "Tôi đã mua táo, còn mua cả trà nữa!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Phân biệt rạch ròi: **两点** = mốc **2 giờ** trên đồng hồ; **两个小时** = khoảng thời lượng **2 tiếng đồng hồ** (và nhớ đếm 2 trước **个** dùng **两**)." },
        { mark: "*2", text: "Phó từ **还** (_hái_ — còn… nữa) đứng trước động từ vế sau để bổ sung thêm hành động hoặc đối tượng cho cùng một chủ ngữ." }
      ]
    }
  ]
});
