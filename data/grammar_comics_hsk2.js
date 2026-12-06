// Tiếng Trung Dễ Hiểu · Truyện tranh ngữ pháp HSK 2 (đủ 15 bài, Bài 01–15 · 30 chương) — nạp lười khi mở tab Ngữ pháp (nối js/core.js GRAMMAR_COMIC_BOOKS sau khi Claude commit phiếu 020).
window.GRAMMAR_COMICS = window.GRAMMAR_COMICS || {};
Object.assign(window.GRAMMAR_COMICS, {
  "hsk2-1": [
    {
      formula: "S + 是 + [Thời gian / Nơi chốn / Cách thức] + V + 的",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy thêm 了",
          layout: "duo",
          chars: ["mao_book", "alex_stop"],
          bubbles: [
            { side: "left", zh: "这本书是我在书店买了的！", wrong: true, vi: "Quyển sách này là em mua ở hiệu sách!" },
            { side: "right", sayVi: "Đã dùng **是……的** thì bỏ **了** đi!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "这本书是我在书店买的。", py: "Zhè běn shū shì wǒ zài shūdiàn mǎi de.", speak: true, vi: "Quyển sách này là tôi mua ở hiệu sách." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_peek", "alex_teach"],
          bubbles: [
            { side: "left", zh: "你是怎么来北京的？", py: "Nǐ shì zěnme lái Běijīng de?", speak: true, fn: 2, vi: "Bạn đến Bắc Kinh bằng cách nào?" },
            { side: "right", zh: "我是坐飞机来的。", py: "Wǒ shì zuò fēijī lái de.", speak: true, vi: "Tôi đi bằng máy bay tới." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "我们是两年前在学校认识的。", py: "Wǒmen shì liǎng nián qián zài xuéxiào rènshi de.", speak: true, fn: 3, vi: "Chúng tôi quen nhau ở trường từ hai năm trước." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Bẫy phòng thi số 1 HSK 2:** Câu nhấn mạnh **是……的** nói về việc **đã xảy ra**, tuyệt đối **không** thêm **了** sau động từ (không viết _买了的_, _去了的_)." },
        { mark: "*2", text: "Đặt **是** ngay **trước phần muốn nhấn mạnh** (thời gian, nơi chốn, phương tiện, cách thức) và **的** ở cuối câu." },
        { mark: "*3", text: "Trong câu kể có thể lược **是**, nhưng vẫn giữ **的** ở cuối; nếu phủ định chỉ cần đổi **是 → 不是** (_不是坐出租车去的_)." }
      ]
    },
    {
      formula: "S1 + 请 / 让 + S2 + V2 · [Đề nghị] + 吧",
      cols: 3,
      panels: [
        {
          stamp: "Sai vị trí 了",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "王老师请了我们去她家吃烤鸭。", wrong: true, fn: 1, vi: "(Đã làm xong không đặt **了** ngay sau **请**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "王老师请我们去她家吃北京烤鸭了！", py: "Wáng lǎoshī qǐng wǒmen qù tā jiā chī Běijīng kǎoyā le!", speak: true, fn: 2, vi: "Cô Vương mời chúng tôi tới nhà cô ăn vịt quay Bắc Kinh rồi!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "今天晚上大家一起去吃中国菜吧！", py: "Jīntiān wǎnshang dàjiā yìqǐ qù chī Zhōngguó cài ba!", speak: true, fn: 3, vi: "Tối nay mọi người cùng đi ăn món Trung Quốc nhé!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Trong câu kiêm ngữ **S1 + 请/让 + S2 + V2**, nếu hành động đã hoàn tất, **了** đứng ở cuối chuỗi hành động (**V2**), không chèn sau **请** hoặc **让**." },
        { mark: "*2", text: "**请** mang nghĩa mời/nhờ lịch sự, còn **让** dùng khi bảo, cho phép hoặc khiến ai làm gì (_老师让我们多说汉语_)." },
        { mark: "*3", text: "Trợ từ ngữ khí **吧** đặt cuối câu giúp lời đề nghị, rủ rê hoặc phỏng đoán nghe nhẹ nhàng, thân thiện hơn." }
      ]
    }
  ],

  "hsk2-2": [
    {
      formula: "S + 还是 + [Phương án tối ưu] + 吧",
      cols: 2,
      panels: [
        {
          stamp: "Sai vị trí",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "坐公交车太慢，打车去还是吧！", wrong: true, vi: "Đi buýt chậm quá, bắt taxi đi hay là nhé!" },
            { side: "right", sayVi: "**还是** phải đứng **trước** cụm động từ!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "坐公交车太慢，我们还是打车吧。", py: "Zuò gōngjiāochē tài màn, wǒmen háishì dǎchē ba.", speak: true, vi: "Đi xe buýt chậm lắm, chúng ta hay là bắt taxi đi." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_confused", "alex_thumb"],
          bubbles: [
            { side: "left", zh: "这件太贵了，我们别买了。", py: "Zhè jiàn tài guì le, wǒmen bié mǎi le.", speak: true, vi: "Chiếc này đắt quá, mình đừng mua nữa." },
            { side: "right", zh: "好，那我们还是去别的商店看看吧。", py: "Hǎo, nà wǒmen háishì qù biéde shāngdiàn kànkan ba.", speak: true, fn: 2, vi: "Được, vậy chúng ta vẫn nên sang cửa hàng khác xem thử đi." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "明天要考试了，你还是早点儿休息吧。", py: "Míngtiān yào kǎoshì le, nǐ háishì zǎodiǎnr xiūxi ba.", speak: true, vi: "Ngày mai thi rồi, bạn vẫn nên nghỉ ngơi sớm đi." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**还是……吧** luôn đặt **还是** sau chủ ngữ và **trước động từ**, chốt với **吧** ở cuối câu — không bao giờ đẩy **还是** xuống cuối câu." },
        { mark: "*2", text: "Khác với câu hỏi lựa chọn (_A 还是 B？_), mẫu **还是……吧** nằm trong câu kể/đề xuất để khuyên chọn phương án hợp lý nhất sau khi cân nhắc." }
      ]
    },
    {
      formula: "[Số tròn chục] + 多 + Lượng từ + N · [S + V + 的] + N",
      cols: 2,
      panels: [
        {
          stamp: "Đảo chữ 多",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "教室里有多二十个学生！", wrong: true, vi: "Trong phòng học có hơn hai mươi học sinh!" },
            { side: "right", sayVi: "**多** đứng **sau** số tròn chục!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "教室里有二十多个学生。", py: "Jiàoshì lǐ yǒu èrshí duō gè xuésheng.", speak: true, vi: "Trong phòng học có hơn hai mươi học sinh." }
          ]
        },
        {
          stamp: "Định ngữ 的",
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "我在网上买的衣服很好看。", py: "Wǒ zài wǎngshàng mǎi de yīfu hěn hǎokàn.", speak: true, fn: 2, vi: "Bộ quần áo tôi mua trên mạng rất đẹp." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "这是朋友昨天给我买的书包。", py: "Zhè shì péngyou zuótiān gěi wǒ mǎi de shūbāo.", speak: true, fn: 3, vi: "Đây là chiếc cặp bạn tôi mua cho tôi hôm qua." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Với số tròn chục, trăm, nghìn, vạn (**十, 百, 千, 万**), đặt **多** ngay **sau con số** rồi mới đến lượng từ: _二十多个学生_, _三百多块钱_." },
        { mark: "*2", text: "**Cụm Chủ–Vị làm định ngữ:** Cả cụm mô tả đứng **trước 的**, danh từ trung tâm đứng **sau 的** (_我在网上买的 + 衣服_)." },
        { mark: "*3", text: "Đừng quên chữ **的** nối cụm định ngữ dài với danh từ — thiếu **的** câu sẽ biến thành câu trần thuật bị đứt mạch." }
      ]
    }
  ],

  "hsk2-3": [
    {
      formula: "Động từ + [Nơi chốn] + 来 / 去 (回家去 · 进教室来)",
      cols: 2,
      panels: [
        {
          stamp: "Sai trật tự",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "太晚了，我想回去家休息！", wrong: true, vi: "Muộn rồi, em muốn về nhà nghỉ ngơi!" },
            { side: "right", sayVi: "Nhét nơi chốn vào **giữa** **回** và **去**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "太晚了，我想回家去休息。", py: "Tài wǎn le, wǒ xiǎng huí jiā qù xiūxi.", speak: true, vi: "Muộn quá rồi, tôi muốn về nhà nghỉ ngơi." }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_listen", "mao_peek"],
          bubbles: [
            { side: "left", zh: "外边太冷，快进房间来吧！", py: "Wàibian tài lěng, kuài jìn fángjiān lái ba!", speak: true, fn: 2, vi: "Bên ngoài lạnh lắm, mau vào phòng đây đi!" },
            { side: "right", zh: "好，我马上回来！", py: "Hǎo, wǒ mǎshàng huílai!", speak: true, vi: "Vâng, em quay lại ngay!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "下课后同学们都回学校去了。", py: "Xiàkè hòu tóngxuémen dōu huí xuéxiào qù le.", speak: true, fn: 3, vi: "Tan học xong các bạn đều quay về trường cả rồi." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Khi có **danh từ chỉ nơi chốn** (**家, 学校, 房间**…), phải tách động từ xu hướng ra: **Động từ + Nơi chốn + 来/去** (_回家去_, _回学校来_), tuyệt đối không nói _回去家_." },
        { mark: "*2", text: "Dùng **来** khi người di chuyển tiến **về phía người nói**, dùng **去** khi đi **rời xa chỗ người nói**." },
        { mark: "*3", text: "Nếu không có tân ngữ nơi chốn theo sau thì giữ nguyên cặp **回来 / 回去 / 进来 / 出去** bình thường." }
      ]
    },
    {
      formula: "每 + (Lượng từ) + N + 都 + V · V + (了) + Số + 次",
      cols: 3,
      panels: [
        {
          stamp: "Thiếu 都",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "每次来北京，我吃北京烤鸭。", wrong: true, fn: 1, vi: "(Có **每** mà thiếu **都** — câu nghe bị cụt!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "每次来北京，我都吃北京烤鸭！", py: "Měi cì lái Běijīng, wǒ dōu chī Běijīng kǎoyā!", speak: true, fn: 2, vi: "Mỗi lần đến Bắc Kinh, tôi đều ăn vịt quay Bắc Kinh!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "西安很不错，那个地方我去了两次。", py: "Xī'ān hěn búcuò, nàge dìfang wǒ qù le liǎng cì.", speak: true, fn: 3, vi: "Tây An khá tuyệt, nơi đó tôi đã đi hai lần rồi." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**每……都** là cặp bài trùng: phía trước đã dùng **每** (_mỗi/mọi_), vế vị ngữ bắt buộc có **都** đứng trước động từ/tính từ." },
        { mark: "*2", text: "Từ **次** là lượng từ cho động tác (_每次_ mỗi lần · _一次_ một lần · _两次_ hai lần)." },
        { mark: "*3", text: "Động lượng từ **次** đứng **sau động từ** (**V + 了 + Số + 次**); nếu có danh từ chỉ nơi chốn/vật cụ thể nên đưa tân ngữ lên đầu hoặc tách gọn (_那个地方我去了两次_)." }
      ]
    }
  ],

  "hsk2-4": [
    {
      formula: "[Tính từ / Màu sắc / V] + 的 · 更 + Adj (không thêm 很)",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy 很 + 更",
          layout: "duo",
          chars: ["mao_peek", "alex_stop"],
          bubbles: [
            { side: "left", zh: "那件红色的很更好看！", wrong: true, vi: "Chiếc màu đỏ kia rất đẹp hơn!" },
            { side: "right", sayVi: "**更** đã là \"hơn\" rồi — cấm ghép **很**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "白色的不错，但红色的更好看。", py: "Báisè de búcuò, dàn hóngsè de gèng hǎokàn.", speak: true, fn: 2, vi: "Chiếc màu trắng ổn, nhưng chiếc màu đỏ đẹp hơn nữa." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_happy", "alex_listen"],
          bubbles: [
            { side: "left", zh: "这条黑裤子可以试一下吗？", py: "Zhè tiáo hēi kùzi kěyǐ shì yíxià ma?", speak: true, vi: "Chiếc quần đen này có thể thử chút không?" },
            { side: "right", zh: "可以，那条蓝色的也好看。", py: "Kěyǐ, nà tiáo lánsè de yě hǎokàn.", speak: true, fn: 3, vi: "Được chứ, chiếc màu xanh kia cũng đẹp." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "爸爸买的比我买的更便宜。", py: "Bàba mǎi de bǐ wǒ mǎi de gèng piányi.", speak: true, vi: "Cái bố mua rẻ hơn cái tôi mua." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Phó từ **更** (_hơn, càng_) đã mang ý nghĩa mức độ so sánh nên tuyệt đối **không** dùng cùng **很, 非常, 太** (sai: _很更好看_)." },
        { mark: "*2", text: "**Cụm chữ 的 thay thế danh từ:** Khi ngữ cảnh đã rõ đồ vật, nói gọn **红色的** (chiếc màu đỏ), **白色的** (cái màu trắng), **爸爸买的** (cái bố mua)." },
        { mark: "*3", text: "Lưu ý lượng từ của quần áo: cái quần dùng **条** (_一条裤子_), cái áo dùng **件** (_一件衣服_)." }
      ]
    },
    {
      formula: "因为 + [Nguyên nhân]，所以 + [Kết quả]",
      cols: 3,
      panels: [
        {
          stamp: "Trộn liên từ",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "因为我有点儿累，但是没去商场。", wrong: true, fn: 1, vi: "(Không ghép **因为** với **但是** — lệch logic nhân quả!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "因为我有点儿累，所以没去商场。", py: "Yīnwèi wǒ yǒudiǎnr lèi, suǒyǐ méi qù shāngchǎng.", speak: true, fn: 2, vi: "Vì tôi hơi mệt nên không đi trung tâm thương mại." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "因为下雨了，所以我们打车回去吧。", py: "Yīnwèi xià yǔ le, suǒyǐ wǒmen dǎchē huíqù ba.", speak: true, fn: 3, vi: "Vì trời mưa rồi nên chúng ta bắt taxi về đi." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**因为……所以……** diễn đạt quan hệ nhân–quả (*Vì… cho nên…*). Tuyệt đối **không** ghép chéo **因为……但是……** (*Vì… nhưng…*)." },
        { mark: "*2", text: "Trong giao tiếp có thể lược một vế (**因为……** hoặc **……所以……**), nhưng khi làm bài thi HSK dùng đủ cặp **因为……，所以……** là rõ ràng nhất." },
        { mark: "*3", text: "Nếu hai vế **cùng chủ ngữ**, có thể đặt chủ ngữ trước hoặc sau **因为** đều tự nhiên." }
      ]
    }
  ],

  "hsk2-5": [
    {
      formula: "V chuyển động (上 / 下 / 进 / 出) + 来 (gần lại) / 去 (ra xa)",
      cols: 2,
      panels: [
        {
          stamp: "Nhầm hướng",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "老师进来到教室了！", wrong: true, vi: "Thầy đi vào tới lớp học rồi!" },
            { side: "right", sayVi: "Đẩy **教室** vào **giữa**, hoặc dùng **到……来**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "同学们都在里面，你快进来吧！", py: "Tóngxuémen dōu zài lǐmiàn, nǐ kuài jìnlai ba!", speak: true, fn: 2, vi: "Các bạn đều ở bên trong, bạn mau vào đây đi!" }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_peek", "alex_listen"],
          bubbles: [
            { side: "left", zh: "我们在楼下等你，快下来！", py: "Wǒmen zài lóuxià děng nǐ, kuài xiàlai!", speak: true, vi: "Bọn mình đợi ở dưới lầu, mau xuống đây!" },
            { side: "right", zh: "好，我拿了礼物就下去。", py: "Hǎo, wǒ ná le lǐwù jiù xiàqù.", speak: true, fn: 3, vi: "Ừ, mình lấy quà xong là xuống ngay." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "朋友请我们进教室来休息一下。", py: "Péngyou qǐng wǒmen jìn jiàoshì lái xiūxi yíxià.", speak: true, vi: "Bạn mời chúng tôi vào trong lớp nghỉ ngơi một chút." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Cụm **进来 / 出去 / 上来 / 下去** không kéo thẳng tân ngữ nơi chốn ra phía sau (_进来到教室_ là sai) — phải kẹp nơi chốn vào giữa (**进教室来**) hoặc đổi thành **到教室里来**." },
        { mark: "*2", text: "**Nguyên lý Camera (vị trí người nói):** Người nói ở trong phòng gọi vào → **进来**; ở dưới lầu gọi xuống → **下来**." },
        { mark: "*3", text: "Ngược lại, người ở trên lầu nói sẽ đi xuống tầng dưới (rời xa vị trí hiện tại của mình) → dùng **下去**." }
      ]
    },
    {
      formula: "第 + Số + Lượng từ + (N) · 快 (要) + V / Adj + 了",
      cols: 3,
      panels: [
        {
          stamp: "Sai 快……了",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "火车快要到了学校！", wrong: true, fn: 1, vi: "(Sắp xảy ra không chèn **了** ngay sau **到**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "这是我第一次去中国朋友家！", py: "Zhè shì wǒ dì-yī cì qù Zhōngguó péngyou jiā!", speak: true, fn: 2, vi: "Đây là lần đầu tiên tôi đến nhà bạn Trung Quốc!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "我们快到朋友家了，再等一会儿。", py: "Wǒmen kuài dào péngyou jiā le, zài děng yíhuìr.", speak: true, fn: 3, vi: "Chúng ta sắp tới nhà bạn rồi, đợi thêm lát nữa nhé." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Cấu trúc **快 + V/Adj + 了** diễn đạt việc **sắp sửa** xảy ra, nên **了** luôn chốt ở **cuối câu**, không gắn **了** ngay sau động từ (_快到……了_, không viết _快到了……_)." },
        { mark: "*2", text: "**Số thứ tự 第:** Thêm **第** trước số đếm và giữ đủ lượng từ ở giữa nếu đi với danh từ (_第一次_ lần đầu, _第二个酒店_ khách sạn thứ hai)." },
        { mark: "*3", text: "Trước **一会儿** nhớ biến điệu chữ **一**: đọc thành **yíhuìr**." }
      ]
    }
  ],

  "hsk2-6": [
    {
      formula: "S + V + 过 + (N) · Phủ định: 没 (有) + V + 过",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy 过 + 了",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我去过了北京三次！", wrong: true, vi: "Em từng đi qua Bắc Kinh rồi ba lần!" },
            { side: "right", sayVi: "Đừng kẹp **过** dính liền với **了**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "我去过北京三次，没吃过烤鸭。", py: "Wǒ qù guo Běijīng sān cì, méi chī guo kǎoyā.", speak: true, fn: 2, vi: "Tôi từng đi Bắc Kinh ba lần, nhưng chưa từng ăn vịt quay." }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_listen", "mao_happy"],
          bubbles: [
            { side: "left", zh: "你吃过生日蛋糕吗？", py: "Nǐ chī guo shēngrì dàngāo ma?", speak: true, vi: "Bạn đã từng ăn bánh sinh nhật chưa?" },
            { side: "right", zh: "吃过，去年吃过一次！", py: "Chī guo, qùnián chī guo yí cì!", speak: true, fn: 3, vi: "Từng ăn rồi, năm ngoái ăn một lần!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_sigh"],
          bubbles: [
            { side: "center", zh: "我没学过跳舞，有点儿不好意思。", py: "Wǒ méi xué guo tiàowǔ, yǒudiǎnr bù hǎoyìsi.", speak: true, vi: "Tôi chưa từng học nhảy múa nên hơi ngại ngùng." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Tuyệt đối **không** ghép **过** và **了** đứng sát nhau sau một động từ (sai: _去过了三次_, đúng: **去过三次**)." },
        { mark: "*2", text: "Khi phủ định kinh nghiệm trong quá khứ dùng **没 + V + 过**, bắt buộc **giữ lại 过** (khác với **了** phải bỏ khi phủ định bằng **没**)." },
        { mark: "*3", text: "Trợ từ **过** đọc thanh nhẹ (*guo*), nhấn mạnh trải nghiệm đã từng xảy ra ít nhất một lần và hiện tại hành động đó đã kết thúc." }
      ]
    },
    {
      formula: "Trạng ngữ (Tính từ) + 地 + Động từ",
      cols: 3,
      panels: [
        {
          stamp: "Nhầm 的/地",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "她高兴的打开了生日礼物！", wrong: true, fn: 1, vi: "(Trước động từ **打开** dùng nhầm chữ **的**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "同学们高兴地打开了生日礼物！", py: "Tóngxuémen gāoxìng de dǎkāi le shēngrì lǐwù!", speak: true, fn: 2, vi: "Các bạn học vui vẻ mở món quà sinh nhật ra!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "妈妈开心地切开大蛋糕。", py: "Māma kāixīn de qiēkāi dà dàngāo.", speak: true, fn: 3, vi: "Mẹ vui vẻ cắt chiếc bánh kem lớn ra." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Phân biệt chính tả 3 chữ \"de\":** trước **Danh từ** dùng **的** (_高兴的人_); trước **Động từ** dùng **地** (_高兴地说_); sau **Động từ** dùng **得** (_说得很好_)." },
        { mark: "*2", text: "Trợ từ kết cấu **地** cũng đọc thanh nhẹ (*de*), dùng để mô tả **tâm trạng hoặc cách thức** thực hiện động tác." },
        { mark: "*3", text: "Nếu tính từ đơn âm tiết (như **慢**) thường lặp lại + **地** (_慢慢地走_) cho câu tự nhiên hơn." }
      ]
    }
  ],

  "hsk2-7": [
    {
      formula: "S + (V + Tân ngữ) + V + 得 + 很 / 非常 + Adj",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy chen tân ngữ",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "他打篮球得很好！", wrong: true, vi: "Anh ấy chơi bóng rổ rất giỏi!" },
            { side: "right", sayVi: "Đừng để **篮球** chen giữa **打** và **得**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "他打篮球打得很好！", py: "Tā dǎ lánqiú dǎ de hěn hǎo!", speak: true, fn: 2, vi: "Anh ấy chơi bóng rổ rất giỏi!" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "他汉语说得非常流利！", py: "Tā Hànyǔ shuō de fēicháng liúlì!", speak: true, fn: 3, vi: "Anh ấy nói tiếng Trung vô cùng trôi chảy!" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "老师早上跑得很快！", py: "Lǎoshī zǎoshang pǎo de hěn kuài!", speak: true, vi: "Buổi sáng thầy chạy rất nhanh!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Lỗi 99% thí sinh HSK 2 hay mắc:** Để tân ngữ chen giữa động từ và **得** (sai: _打篮球得很好_, _说汉语得很好_). Chữ **得** bắt buộc đứng **ngay sát động từ**." },
        { mark: "*2", text: "**Hai cách sửa chuẩn:** Cách 1 là **lặp lại động từ** (_打篮球打得很好_); Cách 2 là **đẩy tân ngữ lên trước động từ** (_他篮球打得很好_)." },
        { mark: "*3", text: "Khi khẳng định mức độ bằng bổ ngữ **得**, thường giữ phó từ **很 / 非常 / 真** trước tính từ; phủ định dùng **V + 得 + 不 + Adj** (_跑得不快_)." }
      ]
    },
    {
      formula: "从 + [Điểm đầu] + 到 + [Điểm cuối] · 往 + [Hướng] + V",
      cols: 3,
      panels: [
        {
          stamp: "Nhầm 从…往",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "从我家往学校不太远。", wrong: true, fn: 1, vi: "(Nối điểm đầu – điểm cuối không dùng **往**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "从我家到学校不太远。", py: "Cóng wǒ jiā dào xuéxiào bú tài yuǎn.", speak: true, fn: 2, vi: "Từ nhà tôi đến trường không xa lắm." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "往前走十分钟就看见车站了。", py: "Wǎng qián zǒu shí fēnzhōng jiù kànjiàn chēzhàn le.", speak: true, fn: 3, vi: "Đi thẳng về phía trước mười phút là thấy bến xe." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Khi nối hai mốc **từ đâu tới đâu** (không gian hoặc thời gian), phải dùng cặp **从……到……** (_从周一到周五_), không thay **到** bằng **往**." },
        { mark: "*2", text: "Biến điệu chữ **不**: đứng trước thanh 4 đọc thành **bú** (_不太远 bú tài yuǎn_)." },
        { mark: "*3", text: "Giới từ **往** chỉ **phương hướng di chuyển**: **往 + [前 / 后 / 左 / 右] + Động từ** (_往左看_ nhìn sang trái, _往前走_ đi thẳng về trước)." }
      ]
    }
  ],

  "hsk2-8": [
    {
      formula: "A + 比 + B + (更/还) + Adj + (一点儿 / 多了) · A + 没有 + B + Adj",
      cols: 2,
      panels: [
        {
          stamp: "Cấm 很/非常",
          layout: "duo",
          chars: ["mao_peek", "alex_stop"],
          bubbles: [
            { side: "left", zh: "这个手表比那个非常贵！", wrong: true, vi: "Chiếc đồng hồ này đắt hơn chiếc kia rất nhiều!" },
            { side: "right", sayVi: "Trong câu **比** cấm dùng **很, 非常, 真, 太**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "这个手表比那个黑色的贵一点儿。", py: "Zhège shǒubiǎo bǐ nàge hēisè de guì yìdiǎnr.", speak: true, fn: 2, vi: "Chiếc đồng hồ này đắt hơn chiếc màu đen kia một chút." }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_teach", "mao_confused"],
          bubbles: [
            { side: "left", zh: "今天比昨天冷多了！", py: "Jīntiān bǐ zuótiān lěng duō le!", speak: true, vi: "Hôm nay lạnh hơn hôm qua nhiều rồi!" },
            { side: "right", zh: "明天可能还没有今天这么冷。", py: "Míngtiān kěnéng hái méiyǒu jīntiān zhème lěng.", speak: true, fn: 3, vi: "Ngày mai có lẽ vẫn không lạnh bằng hôm nay." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "那家饭馆的菜比这家更好吃。", py: "Nà jiā fànguǎn de cài bǐ zhè jiā gèng hǎochī.", speak: true, vi: "Món của quán ăn kia ngon hơn quán này nữa." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Lỗi chí mạng HSK 2:** Tuyệt đối **không** đặt **很, 非常, 真, 太** trước tính từ trong câu so sánh **比** (sai: _比我很高_, _比那个非常贵_)." },
        { mark: "*2", text: "Muốn nhấn mạnh mức độ chênh lệch dùng **更 / 还** đứng **trước** tính từ, hoặc **一点儿 / 多了 / 得多** đứng **sau** tính từ." },
        { mark: "*3", text: "Phủ định của **A 比 B + Adj** là **A 没有 B + (那么/这么) + Adj** (*A không… bằng B*)." }
      ]
    },
    {
      formula: "虽然……，但是 / 可是……",
      cols: 3,
      panels: [
        {
          stamp: "Ghép sai cặp",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "虽然外边很冷，所以我还去跑步。", wrong: true, fn: 1, vi: "(Đã **虽然** *tuy* thì không nối với **所以** *cho nên*!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "虽然外边很冷，但是他还想出去跑步。", py: "Suīrán wàibian hěn lěng, dànshì tā hái xiǎng chūqù pǎobù.", speak: true, fn: 2, vi: "Tuy bên ngoài rất lạnh nhưng anh ấy vẫn muốn ra ngoài chạy bộ." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_listen"],
          bubbles: [
            { side: "center", zh: "虽然你忘了，但是我记得很清楚！", py: "Suīrán nǐ wàng le, dànshì wǒ jìde hěn qīngchu!", speak: true, fn: 3, vi: "Tuy bạn quên rồi nhưng tôi vẫn nhớ rất rõ!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**虽然……，但是……** (*Tuy… nhưng…*) nối hai vế **đối lập/chuyển ngoặt** — không ghép nhầm sang **所以** (dành cho **因为**)." },
        { mark: "*2", text: "Trong tiếng Trung, có thể dùng đủ cả cặp **虽然……但是……** cùng lúc (khác tiếng Việt đôi khi chỉ giữ một chữ)." },
        { mark: "*3", text: "Nếu hai vế **cùng một chủ ngữ**, đặt **虽然** sau chủ ngữ (_我虽然很忙，但是每天都学汉语_); khác chủ ngữ thì **虽然** đứng đầu câu." }
      ]
    }
  ],

  "hsk2-9": [
    {
      formula: "A + 离 + B + 很近 / 很远 · A + 离 + B + 有 + [Khoảng cách]",
      cols: 2,
      panels: [
        {
          stamp: "Lỗi nối thời gian",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "学校离我家很远十分钟！", wrong: true, vi: "Trường cách nhà em rất xa mười phút!" },
            { side: "right", sayVi: "Đừng nối thẳng số đo sau **很远/很近**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "咖啡店离我家很近，走路两分钟就到了。", py: "Kāfēidiàn lí wǒ jiā hěn jìn, zǒulù liǎng fēnzhōng jiù dào le.", speak: true, fn: 2, vi: "Quán cà phê cách nhà tôi rất gần, đi bộ hai phút là tới." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_peek", "alex_glasses"],
          bubbles: [
            { side: "left", zh: "你家离地铁站远不远？", py: "Nǐ jiā lí dìtiězhàn yuǎn bu yuǎn?", speak: true, vi: "Nhà bạn cách trạm tàu điện ngầm có xa không?" },
            { side: "right", zh: "不远，有两百多米。", py: "Bù yuǎn, yǒu liǎngbǎi duō mǐ.", speak: true, fn: 3, vi: "Không xa, khoảng hơn hai trăm mét." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "学校离我家很远，坐公交车要半个小时。", py: "Xuéxiào lí wǒ jiā hěn yuǎn, zuò gōngjiāochē yào bàn gè xiǎoshí.", speak: true, vi: "Trường cách nhà tôi rất xa, đi xe buýt mất nửa tiếng." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Sau **很近 / 很远** không gắn trực tiếp con số thời gian hay độ dài — hãy tách thành vế sau với **走路/坐车……就到了** hoặc dùng **有 + [khoảng cách]**." },
        { mark: "*2", text: "Giới từ **离** luôn đặt **giữa hai mốc A và B** (*A cách B…*), và **很近/很远** đứng ở phía sau (không dùng **在**)." },
        { mark: "*3", text: "Cũng dùng **离** để hỏi khoảng cách **thời gian**: _离考试还有两天_ (Còn hai ngày nữa là đến kỳ thi)." }
      ]
    },
    {
      formula: "S + 去 / 来 + [Địa điểm] + [Làm gì] (Câu liên động)",
      cols: 3,
      panels: [
        {
          stamp: "Đảo ngược câu",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "我买一杯奶茶去门口！", wrong: true, fn: 1, vi: "(Chuẩn HSK đặt **去 + nơi chốn** trước mục đích!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "下课后我想去门口买杯奶茶！", py: "Xiàkè hòu wǒ xiǎng qù ménkǒu mǎi bēi nǎichá!", speak: true, fn: 2, vi: "Tan học mình muốn ra cổng mua một cốc trà sữa!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "周末我们去朋友家过生日吧。", py: "Zhōumò wǒmen qù péngyou jiā guò shēngrì ba.", speak: true, fn: 3, vi: "Cuối tuần chúng ta sang nhà bạn đón sinh nhật đi." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Trật tự câu liên động chuẩn thi HSK:** Việc di chuyển (**去/来 + Địa điểm**) đứng **trước**, hành động mục đích đứng **sau** (tránh đảo _买奶茶去门口_)." },
        { mark: "*2", text: "Nếu nơi chốn đã rõ hoặc không cần nêu, có thể lược địa điểm: _我去买杯奶茶_ (Tôi đi mua cốc trà sữa)." },
        { mark: "*3", text: "Động từ thứ hai biểu thị **mục đích** của việc đi/đến, nên giữa hai hành động không chen chữ **的** hay dấu phẩy." }
      ]
    }
  ],

  "hsk2-10": [
    {
      formula: "[Thời gian cụ thể] + 就要 + V + 了 · 快要 / 快 + V / Adj + 了",
      cols: 2,
      panels: [
        {
          stamp: "Gộp thừa từ",
          layout: "duo",
          chars: ["mao_book", "alex_stop"],
          bubbles: [
            { side: "left", zh: "下周就要快要考试了！", wrong: true, vi: "Tuần sau sắp sửa sắp phải thi rồi!" },
            { side: "right", sayVi: "Chọn **một** thôi — có mốc giờ thì dùng **就要**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "还有五分钟就要下课了。", py: "Hái yǒu wǔ fēnzhōng jiùyào xiàkè le.", speak: true, fn: 2, vi: "Còn năm phút nữa là sắp tan học rồi." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "快要下雨了，我们快回去吧！", py: "Kuàiyào xià yǔ le, wǒmen kuài huíqù ba!", speak: true, fn: 3, vi: "Sắp mưa rồi, chúng ta mau về đi!" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "下个月我就要去中国留学了。", py: "Xià gè yuè wǒ jiùyào qù Zhōngguó liúxué le.", speak: true, vi: "Tháng sau tôi sắp sang Trung Quốc du học rồi." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Không bao giờ ghép đôi **就要快要** chung một câu. Càng không nhầm quy tắc mốc thời gian." },
        { mark: "*2", text: "**Điểm khác biệt ăn điểm HSK 2:** Phía trước có **thời gian cụ thể** (_下周, 明天, 还有五分钟_) → **bắt buộc dùng 就要……了**, không dùng **快要**." },
        { mark: "*3", text: "Khi **không có** mốc thời gian cụ thể phía trước, dùng **快要……了**, **快……了** hay **就要……了** đều đúng." }
      ]
    },
    {
      formula: "Câu hỏi lựa chọn: S + V + A + 还是 + B？（không thêm 吗）",
      cols: 3,
      panels: [
        {
          stamp: "Bẫy thừa 吗",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "你喝咖啡还是喝茶吗？", wrong: true, fn: 1, vi: "(Đã hỏi **还是** thì cấm gắn **吗** ở cuối câu!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_listen"],
          bubbles: [
            { side: "center", zh: "你明天去学校还是在家学习？", py: "Nǐ míngtiān qù xuéxiào háishì zài jiā xuéxí?", speak: true, fn: 2, vi: "Ngày mai bạn đến trường hay ở nhà tự học?" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "你喜欢红色还是白色？", py: "Nǐ xǐhuan hóngsè háishì báisè?", speak: true, fn: 3, vi: "Bạn thích màu đỏ hay màu trắng?" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Câu hỏi lựa chọn **A 还是 B** đã tự mang nghĩa nghi vấn (*hay là*), nên tuyệt đối **không** thêm **吗** ở cuối câu." },
        { mark: "*2", text: "**还是** luôn đứng **giữa hai phương án A và B**, hai vế có thể là danh từ, động từ hoặc cả cụm vị ngữ." },
        { mark: "*3", text: "Phân biệt với câu kể: câu hỏi dùng **还是** (*bạn chọn A hay B?*), còn câu trần thuật \"hoặc\" sẽ học ở HSK 3 dùng **或者**." }
      ]
    }
  ],

  "hsk2-11": [
    {
      formula: "S + V + 着 + (O) · V1 + 着 + V2 (làm V2 trong tư thế V1)",
      cols: 2,
      panels: [
        {
          stamp: "Cấm 着 + 了",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "教室的门正在开着了！", wrong: true, vi: "Cửa lớp học đang mở rồi!" },
            { side: "right", sayVi: "Đừng trộn **正在** và đừng thêm **了** sau **着**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "教室的门开着，灯也亮着。", py: "Jiàoshì de mén kāi zhe, dēng yě liàng zhe.", speak: true, fn: 2, vi: "Cửa phòng học đang mở, đèn cũng đang sáng." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "老师拿着一本书，笑着走进了教室。", py: "Lǎoshī ná zhe yì běn shū, xiào zhe zǒu jìn le jiàoshì.", speak: true, fn: 3, vi: "Thầy giáo cầm một quyển sách, mỉm cười bước vào lớp." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "我喜欢听着音乐学习汉语。", py: "Wǒ xǐhuan tīng zhe yīnyuè xuéxí Hànyǔ.", speak: true, vi: "Tôi thích vừa nghe nhạc vừa học tiếng Trung." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Trợ từ **着** (*zhe*) tả **trạng thái duy trì tĩnh**, không dùng chung với **了** ngay phía sau (sai: _门开着了_) và tránh trộn _正在开着_." },
        { mark: "*2", text: "Phủ định của **V + 着** là **没(有) + V + 着** (_门没开着_ — cửa không đang mở)." },
        { mark: "*3", text: "**V1 + 着 + V2** diễn tả làm hành động chính **V2** trong tư thế/trạng thái **V1** (_笑着说_ cười nói, _拿着书看_ cầm sách đọc)." }
      ]
    },
    {
      formula: "最 + Adj / Động từ tâm lý · [Sự việc / Thời gian] + 的时候",
      cols: 3,
      panels: [
        {
          stamp: "Cấm 最 + 很",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "我最很喜欢吃中国菜！", wrong: true, fn: 1, vi: "(Đã bậc nhất **最** rồi thì cấm kèm **很**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "我最喜欢吃北京烤鸭了！", py: "Wǒ zuì xǐhuan chī Běijīng kǎoyā le!", speak: true, fn: 2, vi: "Tôi thích ăn vịt quay Bắc Kinh nhất luôn!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_listen"],
          bubbles: [
            { side: "center", zh: "头疼的时候要多喝水、多休息。", py: "Tóuténg de shíhou yào duō hē shuǐ, duō xiūxi.", speak: true, fn: 3, vi: "Lúc đau đầu thì cần uống nhiều nước, nghỉ ngơi nhiều." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Phó từ bậc nhất **最** (*nhất*) đi thẳng với tính từ hoặc động từ tâm lý (**喜欢, 爱, 想**), không ghép với **很** hay **非常**." },
        { mark: "*2", text: "**……的时候** (*lúc / khi…*) luôn đứng **sau** cụm thời gian hoặc sự việc làm bối cảnh — đặt ở đầu câu hay ngay sau chủ ngữ." },
        { mark: "*3", text: "Lưu ý không vứt cụm nơi chốn ra sau **……的时候** (nói _去学校的路上_, không nói _去学校的时候在路上_)." }
      ]
    }
  ],

  "hsk2-12": [
    {
      formula: "A + 比 + B + Adj + 多了 / 得多 / 一点儿 / [Số lượng]",
      cols: 2,
      panels: [
        {
          stamp: "Đảo chữ 多",
          layout: "duo",
          chars: ["mao_peek", "alex_stop"],
          bubbles: [
            { side: "left", zh: "这里比北京很多冷！", wrong: true, vi: "Ở đây lạnh hơn Bắc Kinh nhiều lắm!" },
            { side: "right", sayVi: "Đẩy **多了** ra **sau** tính từ **冷**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "这里比北京冷多了！", py: "Zhèlǐ bǐ Běijīng lěng duō le!", speak: true, fn: 2, vi: "Ở đây lạnh hơn Bắc Kinh nhiều lắm!" }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_teach", "mao_happy"],
          bubbles: [
            { side: "left", zh: "坐地铁比坐公交车快多了。", py: "Zuò dìtiě bǐ zuò gōngjiāochē kuài duō le.", speak: true, vi: "Đi tàu điện ngầm nhanh hơn đi xe buýt nhiều." },
            { side: "right", zh: "哥哥比我大三岁。", py: "Gēge bǐ wǒ dà sān suì.", speak: true, fn: 3, vi: "Anh trai lớn hơn tôi ba tuổi." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "这件比那件便宜二十块钱。", py: "Zhè jiàn bǐ nà jiàn piányi èrshí kuài qián.", speak: true, vi: "Chiếc này rẻ hơn chiếc kia hai mươi tệ." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Trong câu so sánh **比**, từ chỉ mức độ chênh lệch (**多了, 得多, 一点儿**) hoặc con số cụ thể luôn đặt **sau tính từ**, không đặt trước tính từ như tiếng Việt (sai: _很多冷_)." },
        { mark: "*2", text: "Chênh nhiều: **Adj + 多了 / 得多** (*lạnh hơn nhiều*); chênh ít: **Adj + 一点儿 / 一些** (*đắt hơn một chút*)." },
        { mark: "*3", text: "Chênh con số cụ thể: **A + 比 + B + Adj + [Số + Lượng từ]** (_大三岁_ lớn hơn 3 tuổi, _高五厘米_ cao hơn 5 cm)." }
      ]
    },
    {
      formula: "正 / 正在 + V + (着) + 呢 · 刚才 / 小时候",
      cols: 3,
      panels: [
        {
          stamp: "Cấm 正 + 了",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "他正看书了，别说话！", wrong: true, fn: 1, vi: "(Đang xảy ra với **正** thì không kết bằng **了**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_listen"],
          bubbles: [
            { side: "center", zh: "朋友正站在地铁站门口等我呢。", py: "Péngyou zhèng zhàn zài dìtiězhàn ménkǒu děng wǒ ne.", speak: true, fn: 2, vi: "Bạn tôi đang đứng ở cửa trạm tàu điện ngầm đợi tôi đấy." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "我小时候住在上海，刚才又想起那儿了。", py: "Wǒ xiǎoshíhou zhù zài Shànghǎi, gāngcái yòu xiǎngqǐ nàr le.", speak: true, fn: 3, vi: "Hồi nhỏ tôi sống ở Thượng Hải, vừa nãy lại nhớ tới nơi đó." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**正 / 正在……呢** diễn tả hành động **đang diễn ra**, nên tuyệt đối không gắn **了** hoàn thành ở cuối câu (sai: _他正看书了_)." },
        { mark: "*2", text: "**正** hay kết hợp gọn với động từ hoặc cụm **正在 + V + 呢**; có thể kèm **着** khi mang trạng thái đứng/ngồi (_正站在门口等呢_)." },
        { mark: "*3", text: "**小时候** (hồi nhỏ) và **刚才** (vừa nãy) là từ chỉ thời gian, đặt đầu câu hoặc ngay sau chủ ngữ." }
      ]
    }
  ],

  "hsk2-13": [
    {
      formula: "S + 教 / 告诉 + [Người] + [Nội dung] · 可能 + V (không 了)",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy 很可能 + 了",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "明天很可能会下雨了！", wrong: true, vi: "Ngày mai rất có thể sẽ mưa rồi!" },
            { side: "right", sayVi: "Phỏng đoán tương lai với **可能** đừng thêm **了**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "今天下午可能下雨，你带把伞吧。", py: "Jīntiān xiàwǔ kěnéng xià yǔ, nǐ dài bǎ sǎn ba.", speak: true, fn: 2, vi: "Chiều nay có lẽ trời mưa đấy, bạn mang cái ô đi." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_happy", "alex_thumb"],
          bubbles: [
            { side: "left", zh: "老师教我们唱一首新歌。", py: "Lǎoshī jiāo wǒmen chàng yì shǒu xīn gē.", speak: true, fn: 3, vi: "Thầy dạy chúng em hát một bài hát mới." },
            { side: "right", zh: "她汉语教得很好，大家都喜欢她。", py: "Tā Hànyǔ jiāo de hěn hǎo, dàjiā dōu xǐhuan tā.", speak: true, vi: "Cô ấy dạy tiếng Trung rất hay, ai cũng quý." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "请告诉我洗手间在哪儿，好吗？", py: "Qǐng gàosu wǒ xǐshǒujiān zài nǎr, hǎo ma?", speak: true, vi: "Xin cho tôi biết nhà vệ sinh ở đâu được không?" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Câu phỏng đoán tương lai dùng **可能** (_có lẽ/có thể_) không gắn **了** hoàn thành ở cuối câu; tránh viết _很可能_ mà nói **可能** hoặc **很有可能**." },
        { mark: "*2", text: "**可能** đứng trước động từ/cụm vị ngữ để nêu khả năng khách quan; phủ định nói **可能不 / 可能没**." },
        { mark: "*3", text: "**教** (*jiāo*) và **告诉** (*gàosu*) nhận **hai tân ngữ**: **Người** trước, **Nội dung** sau. Khi khen trình độ dạy với **得**, nhớ đẩy tân ngữ lên hoặc lặp động từ (_汉语教得很好_)." }
      ]
    },
    {
      formula: "[Danh từ] + (的) + 上面 / 里面 / 旁边 (+ 的 + N)",
      cols: 3,
      panels: [
        {
          stamp: "Thừa chữ 在",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "我想去在楼里面的洗手间！", wrong: true, fn: 1, vi: "(Dùng thừa **在** trước cụm định ngữ chỉ vị trí!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "洗手间就在大楼里面。", py: "Xǐshǒujiān jiù zài dàlóu lǐmiàn.", speak: true, fn: 2, vi: "Nhà vệ sinh ở ngay bên trong tòa nhà." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_book"],
          bubbles: [
            { side: "center", zh: "桌子的上面有两本新买的汉语书。", py: "Zhuōzi de shàngmiàn yǒu liǎng běn xīn mǎi de Hànyǔ shū.", speak: true, fn: 3, vi: "Ở phía trên bàn có hai quyển sách tiếng Trung mới mua." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Phương vị từ đứng làm định ngữ trực tiếp trước danh từ dùng **楼里面的洗手间** — không chen **在** ngay sau động từ **去** (sai: _去在楼里面的…_)." },
        { mark: "*2", text: "Phương vị từ hai âm tiết (**上面, 下面, 里面, 外面, 旁边**) đặt **sau danh từ**: _桌子上面_, _教室里面_." },
        { mark: "*3", text: "Giữa danh từ và phương vị từ 2 âm tiết có thể thêm hoặc lược **的** (_桌子上面_ hay _桌子的上面_ đều tự nhiên)." }
      ]
    }
  ],

  "hsk2-14": [
    {
      formula: "[Nơi chốn] + Động từ + 着 + [Số lượng + Danh từ] (Câu tồn hiện)",
      cols: 2,
      panels: [
        {
          stamp: "Cấm nhồi 有",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "房子前面有站着一位爷爷！", wrong: true, vi: "Trước nhà có đang đứng một ông cụ!" },
            { side: "right", sayVi: "Đã dùng **V + 着** thì bỏ chữ **有** đi!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "门前面站着一位老爷爷。", py: "Mén qiánmiàn zhàn zhe yí wèi lǎo yéye.", speak: true, fn: 2, vi: "Trước cửa có một ông cụ đang đứng." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "房间里坐着三位中国同学。", py: "Fángjiān lǐ zuò zhe sān wèi Zhōngguó tóngxué.", speak: true, fn: 3, vi: "Trong phòng có ba bạn học Trung Quốc đang ngồi." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "桌子上放着一杯热茶和一盘饺子。", py: "Zhuōzi shàng fàng zhe yì bēi rè chá hé yì pán jiǎozi.", speak: true, vi: "Trên bàn có đặt một tách trà nóng và một đĩa sủi cảo." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Lỗi kinh điển ở câu tồn hiện:** Tiếng Việt hay dịch *\"có một người đang đứng\"* nên nhồi thêm **有** (_有站着…_), nhưng tiếng Trung **cấm** dùng **有** trước **V + 着**." },
        { mark: "*2", text: "Công thức chuẩn: **[Nơi chốn (không dùng 在)] + V + 着 + [Số lượng + Danh từ]** (*Ở đâu đang có ai/vật gì tồn tại ở tư thế nào*)." },
        { mark: "*3", text: "Danh từ phía sau **V + 着** thường mang **số lượng từ** (*một vị, ba bạn, một tách*) và biểu thị đối tượng mới được nhắc tới." }
      ]
    },
    {
      formula: "多 + Tính từ / Cụm tính từ + 啊！ (Cảm thán)",
      cols: 3,
      panels: [
        {
          stamp: "Cấm 真 + 多",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "一个人过年真多没意思啊！", wrong: true, fn: 1, vi: "(Không ghép **真** với **多** cùng lúc!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_peek"],
          bubbles: [
            { side: "center", zh: "一个人过年多没意思啊！", py: "Yí gè rén guònián duō méiyìsi a!", speak: true, fn: 2, vi: "Một mình đón Tết thật là chán biết bao nhiêu!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "这件红衣服多好看啊！", py: "Zhè jiàn hóng yīfu duō hǎokàn a!", speak: true, fn: 3, vi: "Chiếc áo đỏ này đẹp biết bao nhiêu!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**多** trong câu cảm thán mang nghĩa *\"thật là / biết bao\"* — tuyệt đối **không** ghép chung với **真** hoặc **很** (sai: _真多没意思啊_)." },
        { mark: "*2", text: "Hoặc dùng **多 + Adj + 啊！**, hoặc dùng **真 + Adj！** (_真没意思！_), chọn một trong hai cách." },
        { mark: "*3", text: "Có thể mở rộng thành **多么 + Adj + 啊！** khi muốn nhấn mạnh cảm xúc trang trọng hơn." }
      ]
    }
  ],

  "hsk2-15": [
    {
      formula: "再 + V (làm lại / tương lai) vs 又 + V + 了 (lại xảy ra rồi)",
      cols: 2,
      panels: [
        {
          stamp: "Sai vị trí 再",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我还想去再一次中国！", wrong: true, vi: "Em còn muốn đi thêm một lần Trung Quốc nữa!" },
            { side: "right", sayVi: "Đặt **再** ngay **trước động từ 去**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "去年去过北京，我还想再去一次！", py: "Qùnián qù guo Běijīng, wǒ hái xiǎng zài qù yí cì!", speak: true, fn: 2, vi: "Năm ngoái đi Bắc Kinh rồi, tôi còn muốn đi thêm lần nữa!" }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_confused", "alex_sigh"],
          bubbles: [
            { side: "left", zh: "昨天刚买的新笔，今天又找不到了！", py: "Zuótiān gāng mǎi de xīn bǐ, jīntiān yòu zhǎobudào le!", speak: true, fn: 3, vi: "Cây bút mới hôm qua vừa mua, hôm nay lại tìm không thấy rồi!" },
            { side: "right", sayVi: "Việc đã tái diễn dùng **又** nhé!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "毕业以后我想再坐飞机出国旅游。", py: "Bìyè yǐhòu wǒ xiǎng zài zuò fēijī chūguó lǚyóu.", speak: true, vi: "Sau khi tốt nghiệp tôi muốn đi máy bay ra nước ngoài du lịch nữa." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Phó từ **再** luôn đặt **trước động từ chính** (*想再去一次*), không nhét vào giữa động từ và tân ngữ hay sau động từ (sai: _想去再一次_)." },
        { mark: "*2", text: "**再** (*lại / thêm lần nữa*) dùng cho hành động **chưa xảy ra**, dự định, lời hẹn (_明天再来_ ngày mai lại đến)." },
        { mark: "*3", text: "**又** (*lại… rồi*) dùng cho hành động **đã lặp lại ở quá khứ hoặc hiện tại**, thường đi cùng **了** (_今天又下雨了_ hôm nay lại mưa rồi)." }
      ]
    },
    {
      formula: "S + 好像 + [Vị ngữ / Cụm câu] (Phỏng đoán · Phủ định 好像没)",
      cols: 3,
      panels: [
        {
          stamp: "Bẫy 好像没了",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "他今天好像没来了！", wrong: true, fn: 1, vi: "(Phủ định chưa xảy ra dùng **没来**, đừng thêm **了**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_listen"],
          bubbles: [
            { side: "center", zh: "他今天没来上课，好像生病了。", py: "Tā jīntiān méi lái shàngkè, hǎoxiàng shēngbìng le.", speak: true, fn: 2, vi: "Hôm nay anh ấy không đến lớp, hình như bị ốm rồi." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "我好像忘带飞机票和护照了！", py: "Wǒ hǎoxiàng wàng dài fēijīpiào hé hùzhào le!", speak: true, fn: 3, vi: "Hình như tôi quên mang vé máy bay và hộ chiếu rồi!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Khi phủ định một suy đoán ở quá khứ dùng **好像没 + V** (_好像没来_, _好像没吃早饭_), tuyệt đối không gắn **了** sau động từ." },
        { mark: "*2", text: "**好像** (*hình như / dường như*) đặt trước động từ hoặc cả cụm câu để đưa ra phỏng đoán chưa chắc chắn hoàn toàn." },
        { mark: "*3", text: "Trong HSK 2, mẫu **好像 + V + 了** rất hay dùng để phỏng đoán tình huống vừa xảy ra (_好像下雨了_ hình như mưa rồi)." }
      ]
    }
  ]
});
