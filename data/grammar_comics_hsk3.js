// Tiếng Trung Dễ Hiểu · Truyện tranh ngữ pháp HSK 3 (phiếu 035) — nạp lười khi mở tab Ngữ pháp.
// Claude 06/12/2026: mẫu Bài 01 (2 chương). Antigravity 09/12/2026: Bài 01–06 (12 chương). Soạn tiếp Bài 07–18,
// chạy `node scripts/check_grammar_comics.mjs hsk3` sau mỗi đợt. CHỈ khi đủ 18 bài mới thêm `hsk3` vào GRAMMAR_COMIC_BOOKS (js/core.js).
window.GRAMMAR_COMICS = window.GRAMMAR_COMICS || {};
Object.assign(window.GRAMMAR_COMICS, {
  "hsk3-1": [
    {
      formula: "Chủ ngữ + 看上去 / 看起来 + (很 / 有点儿 / 挺) + Tính từ",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy trật tự",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "看上去他很累。", wrong: true, vi: "Trông anh ấy có vẻ rất mệt." },
            { side: "right", sayVi: "Chủ ngữ phải đứng **trước** 看上去!", fn: 1 }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_teach", "mao_aha"],
          bubbles: [
            { side: "left", sayVi: "Nhìn bề ngoài mà đoán: dùng **看上去**." },
            { side: "right", zh: "他看上去很累。", py: "Tā kànshàngqù hěn lèi.", speak: true, vi: "Trông anh ấy có vẻ rất mệt." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "你看起来很高兴！", py: "Nǐ kànqǐlái hěn gāoxìng!", speak: true, fn: 2, vi: "Trông bạn có vẻ rất vui!" }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_happy", "alex_thumb"],
          bubbles: [
            { side: "left", zh: "好久不见！你们看上去都很好。", py: "Hǎojiǔ bújiàn! Nǐmen kànshàngqù dōu hěn hǎo.", speak: true, vi: "Lâu lắm không gặp! Trông các bạn đều rất khỏe." },
            { side: "right", zh: "谢谢你们这么热情！", py: "Xièxie nǐmen zhème rèqíng!", speak: true, fn: 3, vi: "Cảm ơn các bạn nhiệt tình như vậy!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**看上去 / 看起来** đứng **sau chủ ngữ**, trước nhận xét: **他看上去很累**. Không nói _看上去他很累_." },
        { mark: "*2", text: "**看起来** và **看上去** nghĩa gần như nhau (_trông có vẻ_); sau nó thường là **很 / 有点儿 / 挺 + tính từ**." },
        { mark: "*3", text: "Gặp lại người quen lâu ngày: **好久不见**. Khen ai đó đón tiếp chu đáo: **你们真热情**." }
      ]
    },
    {
      formula: "Sở hữu + 那/这 + Số + Lượng + (Động từ/Tính từ + 的) + Danh từ · 谁/什么/哪儿 + 都",
      cols: 3,
      panels: [
        {
          stamp: "Thứ tự định ngữ",
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "我那两个新行李箱", py: "wǒ nà liǎng gè xīn xínglixiāng", speak: true, fn: 1, vi: "Hai chiếc va-li mới kia của tôi" }
          ]
        },
        {
          stamp: "Bẫy thiếu 都",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "谁认识他。", wrong: true, fn: 2, vi: "Ý muốn nói: Ai cũng biết anh ấy." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "谁都认识他。", py: "Shéi dōu rènshi tā.", speak: true, fn: 3, vi: "Ai cũng biết anh ấy." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Nhiều định ngữ xếp theo thứ tự: **sở hữu (我) → chỉ thị + số + lượng (那两个) → tính chất (新) → danh từ chính (行李箱)**." },
        { mark: "*2", text: "**谁** đứng một mình là câu hỏi _Ai biết anh ấy?_. Muốn nói _ai cũng_ thì phải có **都** (hoặc **也**) trước động từ." },
        { mark: "*3", text: "Cùng khuôn: **什么都** (gì cũng), **哪儿都** (đâu cũng): **他什么都吃**, **我哪儿都不想去**." }
      ]
    }
  ],

  "hsk3-2": [
    {
      formula: "Chủ ngữ + 又 + Tính từ 1 / V1 + 又 + Tính từ 2 / V2",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy thêm 很",
          layout: "duo",
          chars: ["mao_book", "alex_stop"],
          bubbles: [
            { side: "left", zh: "这家店的奶茶又很好喝又很便宜。", wrong: true, vi: "Trà sữa quán này vừa rất ngon vừa rất rẻ." },
            { side: "right", sayVi: "Sau **又** không chèn **很** hay **非常** đâu!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "这家店的奶茶又好喝又便宜。", py: "Zhè jiā diàn de nǎichá yòu hǎohē yòu piányi.", speak: true, vi: "Trà sữa quán này vừa ngon vừa rẻ." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_happy", "alex_thumb"],
          bubbles: [
            { side: "left", zh: "飞了这么远，我现在又饿又渴！", py: "Fēi le zhème yuǎn, wǒ xiànzài yòu è yòu kě!", speak: true, fn: 2, vi: "Bay xa như vậy, bây giờ mình vừa đói vừa khát!" },
            { side: "right", zh: "这里的饭菜又便宜又好吃，快点菜吧。", py: "Zhèlǐ de fàncài yòu piányi yòu hǎochī, kuài diǎncài ba.", speak: true, vi: "Đồ ăn ở đây vừa rẻ vừa ngon, mau gọi món đi." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "这家餐厅又安静又舒服，我很喜欢。", py: "Zhè jiā cāntīng yòu ānjìng yòu shūfu, wǒ hěn xǐhuan.", speak: true, fn: 3, vi: "Nhà hàng này vừa yên tĩnh vừa thoải mái, tôi rất thích." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Bẫy phòng thi:** Sau **又** không thêm phó từ mức độ (**很 / 非常 / 太**); chỉ viết **又好喝又便宜**, không viết _又很好喝_." },
        { mark: "*2", text: "**又……又……** diễn tả 2 tính chất hoặc trạng thái cùng tồn tại song song (thường cùng sắc thái tích cực hoặc cùng tiêu cực)." },
        { mark: "*3", text: "Phân biệt: **又……又……** nối tính từ hoặc động từ trạng thái; còn 2 hành động chủ động làm cùng lúc dùng **一边……一边……**." }
      ]
    },
    {
      formula: "[... Đại từ nghi vấn] + 就 + [... Đúng đại từ đó]",
      cols: 3,
      panels: [
        {
          stamp: "Lệch đại từ",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "你们想吃什么就点哪个！", wrong: true, fn: 1, vi: "(Vế đầu dùng **什么** mà vế sau nhảy sang **哪个**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "今天我请客，你们想吃什么就点什么！", py: "Jīntiān wǒ qǐngkè, nǐmen xiǎng chī shénme jiù diǎn shénme!", speak: true, fn: 2, vi: "Hôm nay tôi mời, các bạn muốn ăn gì thì cứ gọi món đó!" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_wave"],
          bubbles: [
            { side: "center", zh: "你想什么时候来看我就什么时候来。", py: "Nǐ xiǎng shénme shíhou lái kàn wǒ jiù shénme shíhou lái.", speak: true, fn: 3, vi: "Bạn muốn lúc nào đến thăm tôi thì lúc đó đến." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Hai vế bắt buộc phải lặp lại **cùng một đại từ nghi vấn** khớp nhau: **什么 ↔ 什么**, **哪儿 ↔ 哪儿**, **谁 ↔ 谁**, **什么时候 ↔ 什么时候**." },
        { mark: "*2", text: "Mẫu câu này mang nghĩa **phiếm chỉ tùy ý** (*muốn gì được nấy, thích đi đâu thì đi*), không phải câu hỏi." },
        { mark: "*3", text: "Khi hai vế cùng chủ ngữ có thể lược chủ ngữ vế 2, đặt **就** ngay giữa hai vế." }
      ]
    }
  ],

  "hsk3-3": [
    {
      formula: "挺 + Tính từ + (的) · Tính từ / Động từ tâm lý + 坏了",
      cols: 2,
      panels: [
        {
          stamp: "Thừa phó từ",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "这个小区的环境很挺好的！", wrong: true, vi: "Môi trường khu dân cư này rất khá tốt!" },
            { side: "right", sayVi: "**挺** đã là phó từ mức độ, bỏ **很** đi!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "这个小区的环境挺好的，离地铁站也不远。", py: "Zhège xiǎoqū de huánjìng tǐng hǎo de, lí dìtiězhàn yě bù yuǎn.", speak: true, fn: 2, vi: "Môi trường khu dân cư này khá tốt, cách ga tàu điện ngầm cũng không xa." }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_sigh", "mao_peek"],
          bubbles: [
            { side: "left", zh: "我这几天忙坏了，昨天忘了关灯。", py: "Wǒ zhè jǐ tiān máng huài le, zuótiān wàng le guān dēng.", speak: true, fn: 3, vi: "Mấy hôm nay tôi bận muốn chết, hôm qua quên tắt đèn." },
            { side: "right", zh: "走了一整天路，我也累坏了！", py: "Zǒu le yì zhěng tiān lù, wǒ yě lèi huài le!", speak: true, vi: "Đi bộ cả một ngày trời, mình cũng mệt rã rời rồi!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "听说要搬新家，大家都高兴坏了！", py: "Tīngshuō yào bān xīnjiā, dàjiā dōu gāoxìng huài le!", speak: true, vi: "Nghe nói sắp chuyển nhà mới, mọi người đều vui phát điên lên!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Bản thân **挺** đã mang nghĩa *khá là, rất*, nên không ghép chung với **很 / 非常** (không nói _很挺好_)." },
        { mark: "*2", text: "Trong khẩu ngữ, **挺 + Tính từ** thường đi kèm **的** ở cuối (**挺好的**, **挺方便的**) để câu tự nhiên, mềm mại hơn." },
        { mark: "*3", text: "**……坏了** biểu thị mức độ cực điểm: dùng được cho cả nghĩa tiêu cực (**饿坏了**, **累坏了**, **忙坏了**) lẫn tích cực (**高兴坏了**)." }
      ]
    },
    {
      formula: "Thời gian / Số lượng + 就 + V + (了) (sớm/nhanh) · ... + 才 + V (muộn/chậm, không 了)",
      cols: 3,
      panels: [
        {
          stamp: "Bẫy thêm 了 sau 才",
          layout: "solo",
          chars: ["mao_book"],
          bubbles: [
            { side: "center", zh: "他晚上九点才来了。", wrong: true, fn: 1, vi: "(Câu dùng **才** chỉ sự muộn/chậm thì **không** gắn **了** ở cuối!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "他五分钟就做完了，我写了一个小时才做完。", py: "Tā wǔ fēnzhōng jiù zuò wán le, wǒ xiě le yí gè xiǎoshí cái zuò wán.", speak: true, fn: 2, vi: "Anh ấy năm phút đã làm xong rồi, tôi viết tận một tiếng mới làm xong." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "厨房修好了，我们下个月才能搬家。", py: "Chúfáng xiūhǎo le, wǒmen xià gè yuè cái néng bānjiā.", speak: true, fn: 3, vi: "Nhà bếp sửa xong rồi, tháng sau chúng ta mới chuyển nhà được." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Bẫy kinh điển HSK 3:** Khi nhấn mạnh làm việc gì **muộn/chậm/lâu**, câu dùng **才** tuyệt đối **không** thêm **了** sau động từ chính (_九点才来_, không nói _九点才来了_)." },
        { mark: "*2", text: "**就** diễn tả hành động diễn ra **sớm, nhanh, ít** hơn dự kiến (thường kèm **了**); **才** diễn tả **muộn, chậm, nhiều/lâu** hơn dự kiến." },
        { mark: "*3", text: "Cả **就** và **才** đều đứng **sau** mốc thời gian / số lượng và **ngay trước** động từ chính hoặc động từ năng nguyện (**才能**)." }
      ]
    }
  ],

  "hsk3-4": [
    {
      formula: "A + 跟 + B + (不)一样 + (Adj) · 除了……以外，……都 (trừ ra) / 还·也 (thêm vào)",
      cols: 2,
      panels: [
        {
          stamp: "Nhầm 都 với 还",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "除了汉语以外，我都学英语！", wrong: true, vi: "Ngoài tiếng Trung ra, em còn học cả tiếng Anh!" },
            { side: "right", sayVi: "Muốn **bổ sung thêm** thì dùng **还 / 也**, không dùng **都**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "除了汉语以外，我还学英语。", py: "Chúle Hànyǔ yǐwài, wǒ hái xué Yīngyǔ.", speak: true, fn: 2, vi: "Ngoài tiếng Trung ra, tôi còn học cả tiếng Anh nữa." }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_teach", "mao_happy"],
          bubbles: [
            { side: "left", zh: "除了小李以外，大家都准时到了。", py: "Chúle Xiǎo Lǐ yǐwài, dàjiā dōu zhǔnshí dào le.", speak: true, vi: "Trừ Tiểu Lý ra, mọi người đều đến đúng giờ rồi." },
            { side: "right", zh: "这家宾馆跟别的不一样，特别干净！", py: "Zhè jiā bīnguǎn gēn biéde bù yíyàng, tèbié gānjìng!", speak: true, fn: 3, vi: "Khách sạn này không giống những nơi khác, cực kỳ sạch sẽ!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "我的想法跟你一样好！", py: "Wǒ de xiǎngfǎ gēn nǐ yíyàng hǎo!", speak: true, vi: "Ý tưởng của tôi cũng hay giống như của bạn!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**除了……以外，……都** là **loại trừ** (*trừ X ra, tất cả đều…*); còn **除了……以外，……还 / 也** là **bổ sung** (*ngoài X ra, còn thêm…*)." },
        { mark: "*2", text: "Trong giao tiếp thường ngày có thể lược bỏ **以外**, chỉ nói **除了汉语，我还学英语**." },
        { mark: "*3", text: "**A 跟 B 一样 / 不一样** có thể đặt thêm tính từ phía sau để chỉ rõ điểm giống nhau (**一样高**, **一样好**)." }
      ]
    },
    {
      formula: "S + 一 + Lượng từ + (N) / 一点儿 + (N) + 都 / 也 + 不 / 没 + V / Adj",
      cols: 3,
      panels: [
        {
          stamp: "Nhầm lượng từ",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "我一点儿苹果也没吃！", wrong: true, fn: 1, vi: "(Quả táo đếm được từng quả — phải dùng **一个**, không dùng **一点儿**!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "我一个苹果也没吃，一点儿咖啡也不想喝。", py: "Wǒ yí gè píngguǒ yě méi chī, yìdiǎnr kāfēi yě bù xiǎng hē.", speak: true, fn: 2, vi: "Tôi một quả táo cũng chưa ăn, một chút cà phê cũng không muốn uống." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "司机一直等我们，一点儿也没着急！", py: "Sījī yìzhí děng wǒmen, yìdiǎnr yě méi zháojí!", speak: true, fn: 3, vi: "Bác tài cứ đợi chúng tôi mãi mà chẳng sốt ruột chút nào!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Danh từ đếm được dùng **一 + Lượng từ** (**一个苹果**, **一句话**); danh từ không đếm được hoặc đứng trước tính từ thì dùng **一点儿** (**一点儿也不累**)." },
        { mark: "*2", text: "Để nhấn mạnh **phủ định hoàn toàn**, phải đi đủ cặp **都 / 也** cùng với **不 / 没** trước vị ngữ." },
        { mark: "*3", text: "Dùng **没** khi phủ định sự việc đã xảy ra/chưa xảy ra; dùng **不** khi nói về ý muốn, thói quen hoặc tính chất." }
      ]
    }
  ],

  "hsk3-5": [
    {
      formula: "Chủ ngữ + Tính từ / Động từ tâm lý + 得很",
      cols: 2,
      panels: [
        {
          stamp: "Lặp hai chữ 很",
          layout: "duo",
          chars: ["mao_book", "alex_stop"],
          bubbles: [
            { side: "left", zh: "今天天气很好得很！", wrong: true, vi: "Thời tiết hôm nay rất đẹp cực kỳ!" },
            { side: "right", sayVi: "Đã có **得很** phía sau thì bỏ **很** đằng trước!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "今天天气好得很！我们骑自行车去公园吧。", py: "Jīntiān tiānqì hǎo de hěn! Wǒmen qí zìxíngchē qù gōngyuán ba.", speak: true, fn: 2, vi: "Hôm nay thời tiết đẹp cực kỳ! Chúng mình đạp xe ra công viên đi." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_peek", "alex_present"],
          bubbles: [
            { side: "left", zh: "这台新照相机贵得很，不过拍得真清楚！", py: "Zhè tái xīn zhàoxiàngjī guì de hěn, búguò pāi de zhēn qīngchu!", speak: true, vi: "Chiếc máy ảnh mới này đắt kinh khủng, nhưng chụp rõ thật!" },
            { side: "right", zh: "你看，这些照片张张都好看得很。", py: "Nǐ kàn, zhèxiē zhàopiàn zhāngzhāng dōu hǎokàn de hěn.", speak: true, fn: 3, vi: "Em xem, mấy bức ảnh này tấm nào cũng đẹp lắm." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "这孩子聪明得很，一学就会！", py: "Zhè háizi cōngming de hěn, yì xué jiù huì!", speak: true, vi: "Đứa bé này cực kỳ thông minh, học cái là biết ngay!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Tuyệt đối không đặt **很 / 非常 / 太** trước tính từ khi phía sau đã dùng bổ ngữ mức độ **得很** (chỉ nói **好得很**, **贵得很**)." },
        { mark: "*2", text: "**Tính từ + 得很** diễn tả mức độ rất cao, thường dùng trong khẩu ngữ với sắc thái nhấn mạnh hơn **很 + Tính từ**." },
        { mark: "*3", text: "Lượng từ lặp đôi (**张张**, **个个**, **天天**) nghĩa là *mỗi… / …nào cũng*, thường đi kèm **都** phía sau." }
      ]
    },
    {
      formula: "S + V1 + 了 + (Tân ngữ) + 就 + V2",
      cols: 3,
      panels: [
        {
          stamp: "Nhầm thì tương lai",
          layout: "duo",
          chars: ["mao_confused", "alex_teach"],
          bubbles: [
            { side: "left", sayVi: "Ngày mai chưa ăn sáng, sao lại có **了**?" },
            { side: "right", sayVi: "**了** sau V1 chỉ mốc **xong việc 1** rồi mới làm việc 2!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "明天我们吃了早饭就出发吧！", py: "Míngtiān wǒmen chī le zǎofàn jiù chūfā ba!", speak: true, fn: 2, vi: "Ngày mai chúng ta ăn sáng xong thì xuất phát luôn nhé!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "我下了课就去公园拍照片。", py: "Wǒ xià le kè jiù qù gōngyuán pāi zhàopiàn.", speak: true, fn: 3, vi: "Tôi tan học xong là ra công viên chụp ảnh ngay." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Chữ **了** sau **V1** không bắt buộc câu phải ở quá khứ — nó đánh dấu điều kiện **hành động 1 vừa dứt** là xảy ra ngay **hành động 2**." },
        { mark: "*2", text: "Vì vậy mẫu **V1 + 了……就 + V2** dùng rất chuẩn cho dự định tương lai (**明天吃了早饭就出发**) hoặc thói quen." },
        { mark: "*3", text: "Nếu hai vế **khác chủ ngữ**, chủ ngữ thứ hai đứng **trước 就** (**他走了以后我就回去**)." }
      ]
    }
  ],

  "hsk3-6": [
    {
      formula: "[Mốc thời gian / Tình huống]，(Chủ ngữ) + 该 + V + 了",
      cols: 2,
      panels: [
        {
          stamp: "Quên chốt 了",
          layout: "duo",
          chars: ["mao_wave", "alex_stop"],
          bubbles: [
            { side: "left", zh: "晚上十一点了，我们该休息。", wrong: true, vi: "Mười một giờ tối rồi, chúng ta đến lúc nghỉ ngơi." },
            { side: "right", sayVi: "Nhớ chốt **了** ở cuối câu **该……了** nhé!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "快八点了，我们该出门坐高铁了！", py: "Kuài bā diǎn le, wǒmen gāi chūmén zuò gāotiě le!", speak: true, fn: 2, vi: "Sắp tám giờ rồi, chúng ta đến lúc ra khỏi nhà đi tàu cao tốc rồi!" }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_listen", "mao_happy"],
          bubbles: [
            { side: "left", zh: "咱们该买去上海的高铁票了。", py: "Zánmen gāi mǎi qù Shànghǎi de gāotiěpiào le.", speak: true, vi: "Chúng ta đến lúc phải mua vé tàu cao tốc đi Thượng Hải rồi." },
            { side: "right", zh: "现在越来越方便，高铁上还可以点外卖呢！", py: "Xiànzài yuèláiyuè fāngbiàn, gāotiě shàng hái kěyǐ diǎn wàimài ne!", speak: true, fn: 3, vi: "Bây giờ ngày càng tiện lợi, trên tàu cao tốc còn đặt đồ ăn giao tới được nữa!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "十一点了，明天还要早起，该睡觉了。", py: "Shíyī diǎn le, míngtiān hái yào zǎoqǐ, gāi shuìjiào le.", speak: true, vi: "Mười một giờ rồi, ngày mai còn phải dậy sớm, đến lúc đi ngủ rồi." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "Cấu trúc **该……了** (*đến lúc phải… rồi*) thường đi trọn cặp với **了** ở cuối câu để tạo ngữ khí nhắc nhở tự nhiên." },
        { mark: "*2", text: "Phía trước **该……了** hay có vế nêu mốc thời gian hoặc hoàn cảnh đã tới (**快八点了**, **夏天到了**)." },
        { mark: "*3", text: "Nhớ thêm: **越来越 + Tính từ** (*ngày càng…*) không chèn **很** ở giữa (nói **越来越方便**, không nói _越来越很方便_)." }
      ]
    },
    {
      formula: "如果 + [Điều kiện] + (的话)，[Chủ ngữ vế 2] + 就 + [Kết quả]",
      cols: 3,
      panels: [
        {
          stamp: "Sai vị trí 就",
          layout: "solo",
          chars: ["mao_confused"],
          bubbles: [
            { side: "center", zh: "如果明天下雨，就我不去了。", wrong: true, fn: 1, vi: "(Không đặt **就** đứng trước chủ ngữ **我** ở vế hai!)" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "如果明天下雨，我就不去了。", py: "Rúguǒ míngtiān xià yǔ, wǒ jiù bú qù le.", speak: true, fn: 2, vi: "Nếu ngày mai trời mưa thì tôi sẽ không đi nữa." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "如果路上有外卖店，我们就买点儿吃的吧！", py: "Rúguǒ lùshàng yǒu wàimàidiàn, wǒmen jiù mǎi diǎnr chī de ba!", speak: true, fn: 3, vi: "Nếu trên đường có tiệm đồ ăn mang đi thì chúng ta mua chút đồ ăn nhé!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Bẫy trật tự:** Ở vế kết quả, phó từ **就** luôn đứng **SAU chủ ngữ** và **TRƯỚC động từ** (**我就不去了**), không đặt trước chủ ngữ (_就我不去了_)." },
        { mark: "*2", text: "Cuối vế điều kiện **如果……** có thể thêm **的话** để nghe mềm mại hơn trong giao tiếp (**如果明天下雨的话**)." },
        { mark: "*3", text: "Ở vế 1, chủ ngữ có thể đứng trước hoặc sau **如果** (**你如果有时间** hoặc **如果你有时间**), nhưng vế 2 luôn giữ **Chủ ngữ + 就**." }
      ]
    }
  ]
});
