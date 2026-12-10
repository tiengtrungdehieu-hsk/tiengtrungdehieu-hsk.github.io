// Tiếng Trung Dễ Hiểu · Truyện tranh ngữ pháp HSK 3 (phiếu 035) — nạp lười khi mở tab Ngữ pháp.
// Claude 06/12/2026: mẫu Bài 01 (2 chương). Antigravity 09/12/2026: Bài 01–06 (12 chương). Antigravity 10/12/2026: Bài 07–12 (18 chương). Soạn tiếp Bài 13–18,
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
  ],

  "hsk3-7": [
    {
      formula: "Tính từ + 极了 · Cùng S: S + 不但……，而且…… · Khác S: 不但 + S1……，而且 + S2……",
      cols: 2,
      panels: [
        {
          stamp: "Thừa 很 trước 极了",
          layout: "duo",
          chars: ["mao_happy", "alex_stop"],
          bubbles: [
            { side: "left", zh: "这条裙子很好看极了！", wrong: true, vi: "Chiếc váy này rất đẹp cực kỳ!" },
            { side: "right", sayVi: "**极了** đã là mức cao nhất, bỏ **很 / 非常** đi!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "这条裙子好看极了，穿着凉快又舒服！", py: "Zhè tiáo qúnzi hǎokàn jíle, chuānzhe liángkuai yòu shūfu!", speak: true, fn: 2, vi: "Chiếc váy này đẹp cực kỳ, mặc vừa mát vừa thoải mái!" }
          ]
        },
        {
          stamp: "Cùng chủ ngữ",
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "他不但聪明，而且工作非常认真。", py: "Tā búdàn cōngming, érqiě gōngzuò fēicháng rènzhēn.", speak: true, fn: 3, vi: "Anh ấy không những thông minh mà làm việc còn rất chăm chỉ." }
          ]
        },
        {
          stamp: "Bẫy khác chủ ngữ",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我不但喜欢这条裙子，而且妈妈也喜欢。", wrong: true, vi: "Không những em thích chiếc váy này, mà mẹ cũng thích." },
            { side: "right", sayVi: "Khác chủ ngữ phải đặt **不但** ra **đầu câu** trước **我**!", fn: 4 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "不但我喜欢这条裙子，而且妈妈也觉得好看极了！", py: "Búdàn wǒ xǐhuan zhè tiáo qúnzi, érqiě māma yě juéde hǎokàn jíle!", speak: true, vi: "Không những em thích chiếc váy này, mà mẹ cũng thấy đẹp cực kỳ!" }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_wave", "alex_thumb"],
          bubbles: [
            { side: "left", zh: "这条短裤不但便宜，而且穿着舒服极了。", py: "Zhè tiáo duǎnkù búdàn piányi, érqiě chuānzhe shūfu jíle.", speak: true, vi: "Chiếc quần đùi này không những rẻ mà mặc còn cực kỳ thoải mái." },
            { side: "right", zh: "夏天穿它去公园散步，一定凉快极了！", py: "Xiàtiān chuān tā qù gōngyuán sànbù, yídìng liángkuai jíle!", speak: true, vi: "Mùa hè mặc nó ra công viên đi dạo nhất định sẽ mát cực kỳ!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Bẫy phòng thi:** Sau tính từ có **极了** (*vô cùng, cực kỳ*) thì phía trước **không** dùng **很 / 非常 / 太** (chỉ nói **好看极了**, **高兴极了**)." },
        { mark: "*2", text: "**Tính từ / Động từ tâm lý + 极了** diễn tả sắc thái cảm thán cao nhất, cuối câu thường kết thúc bằng **了**." },
        { mark: "*3", text: "Khi hai vế **cùng chủ ngữ**, **不但** đứng **sau chủ ngữ** (**他不但聪明，而且……**)." },
        { mark: "*4", text: "Khi hai vế **khác chủ ngữ**, **不但** bắt buộc đứng **trước chủ ngữ thứ nhất** (**不但我喜欢，而且妈妈也喜欢**)." }
      ]
    }
  ],

  "hsk3-8": [
    {
      formula: "Động từ + 下去 (làm tiếp) · Từ ly hợp tách đôi: V + (了) + Thời lượng + O",
      cols: 2,
      panels: [
        {
          layout: "duo",
          chars: ["alex_teach", "mao_aha"],
          bubbles: [
            { side: "left", sayVi: "**V + 下去** nghĩa là **làm tiếp** việc đang nói.", fn: 1 },
            { side: "right", zh: "遇到困难也要坚持学下去！", py: "Yùdào kùnnan yě yào jiānchí xué xiàqù!", speak: true, vi: "Gặp khó khăn cũng phải kiên trì học tiếp nhé!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_listen"],
          bubbles: [
            { side: "center", zh: "你刚才讲的故事很有意思，请继续说下去吧。", py: "Nǐ gāngcái jiǎng de gùshi hěn yǒuyìsi, qǐng jìxù shuō xiàqù ba.", speak: true, vi: "Câu chuyện bạn vừa kể rất hay, xin hãy tiếp tục kể đi." }
          ]
        },
        {
          stamp: "Bẫy từ ly hợp",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "我们在医院见面了两个小时。", wrong: true, vi: "Chúng tôi gặp nhau ở bệnh viện hai tiếng đồng hồ." },
            { side: "right", sayVi: "**见面** là từ ly hợp — tách ra đặt thời lượng vào giữa!", fn: 2 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "我们见了两个小时面，聊了很多以前的事。", py: "Wǒmen jiàn le liǎng gè xiǎoshí miàn, liáo le hěn duō yǐqián de shì.", speak: true, fn: 3, vi: "Chúng tôi gặp nhau hai tiếng, trò chuyện rất nhiều chuyện trước đây." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_peek", "alex_glasses"],
          bubbles: [
            { side: "left", zh: "我住了五天院，今天终于出院了！", py: "Wǒ zhù le wǔ tiān yuàn, jīntiān zhōngyú chūyuàn le!", speak: true, vi: "Tôi nằm viện năm ngày, hôm nay cuối cùng cũng xuất viện rồi!" },
            { side: "right", zh: "恢复以后要多休息，也要坚持锻炼下去。", py: "Huīfù yǐhòu yào duō xiūxi, yě yào jiānchí duànliàn xiàqù.", speak: true, vi: "Sau khi hồi phục phải nghỉ ngơi nhiều, cũng phải kiên trì tập luyện tiếp nhé." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_thumb"],
          bubbles: [
            { side: "center", zh: "每天游半个小时泳，身体很快就会恢复！", py: "Měitiān yóu bàn gè xiǎoshí yǒng, shēntǐ hěn kuài jiù huì huīfù!", speak: true, fn: 4, vi: "Mỗi ngày bơi nửa tiếng, cơ thể sẽ rất nhanh hồi phục!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**V + 下去** biểu thị hành động đang diễn ra sẽ **tiếp tục kéo dài** về sau (**说下去**, **学下去**, **坚持下去**)." },
        { mark: "*2", text: "**Bẫy HSK 3:** Từ ly hợp (**见面**, **住院**, **游泳**, **睡觉**) không mang trực tiếp bổ ngữ thời lượng ở sau (_见面了两个小时_ là sai)." },
        { mark: "*3", text: "Cách đúng: tách đôi động từ và danh từ, chèn **了 + Thời lượng + (的)** vào giữa (**见了两个小时面**, **住了五天院**)." },
        { mark: "*4", text: "Các từ ly hợp hay thi: **游半个小时泳**, **睡八个小时觉**, **唱了一会儿歌**, **帮了很大忙**." }
      ]
    }
  ],

  "hsk3-9": [
    {
      formula: "V + 得 / 不 + Bổ ngữ (năng lực/điều kiện) · 越 + A + 越 + B (càng A càng B)",
      cols: 2,
      panels: [
        {
          stamp: "Thừa 能 trước 得",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "黑板上的汉字你能看得清楚吗？", wrong: true, vi: "Chữ Hán trên bảng đen bạn có thể nhìn rõ không?" },
            { side: "right", sayVi: "**V + 得 + Bổ ngữ** đã mang nghĩa *có thể*, bỏ **能** đi!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "黑板上的汉字你看得清楚吗？我听得懂！", py: "Hēibǎn shàng de Hànzì nǐ kàn de qīngchu ma? Wǒ tīng de dǒng!", speak: true, fn: 2, vi: "Chữ Hán trên bảng bạn nhìn rõ không? Tôi nghe hiểu được!" }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_sigh", "mao_wave"],
          bubbles: [
            { side: "left", zh: "这件行李太重了，我一个人拿不动。", py: "Zhè jiàn xíngli tài zhòng le, wǒ yí gè rén ná bu dòng.", speak: true, vi: "Kiện hành lý này nặng quá, một mình tôi nhấc không nổi." },
            { side: "right", zh: "打不好没关系，我来帮你一起练习！", py: "Dǎ bu hǎo méiguānxi, wǒ lái bāng nǐ yìqǐ liànxí!", speak: true, vi: "Đánh chưa tốt không sao đâu, mình giúp bạn cùng luyện tập nhé!" }
          ]
        },
        {
          stamp: "Bẫy thêm 很 sau 越",
          layout: "duo",
          chars: ["mao_book", "alex_stop"],
          bubbles: [
            { side: "left", zh: "外面的雨越下越很大了！", wrong: true, vi: "Mưa bên ngoài càng rơi càng rất to rồi!" },
            { side: "right", sayVi: "Sau **越** không chèn **很 / 非常** đâu!", fn: 3 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "为了准备比赛，她越练越熟练！", py: "Wèile zhǔnbèi bǐsài, tā yuè liàn yuè shúliàn!", speak: true, fn: 4, vi: "Để chuẩn bị cho cuộc thi, cô ấy càng luyện càng thành thạo!" }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "汉字越写越好看，汉语也越说越清楚了！", py: "Hànzì yuè xiě yuè hǎokàn, Hànyǔ yě yuè shuō yuè qīngchu le!", speak: true, vi: "Chữ Hán càng viết càng đẹp, tiếng Trung cũng càng nói càng rõ rồi!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Bẫy phòng thi:** Không ghép **能 / 可以** với bổ ngữ khả năng khẳng định (**看得清楚吗？** hoặc **看得清楚看不清楚？**, không nói _能看得清楚吗_)." },
        { mark: "*2", text: "Khẳng định dùng **V + 得 + Bổ ngữ** (**听得懂**, **吃得完**); phủ định thay bằng **不** (**听不懂**, **拿不动**, **打不好**)." },
        { mark: "*3", text: "Trong cấu trúc **越 A 越 B**, bản thân **越** đã chỉ mức độ tăng tiến, tuyệt đối không chèn **很 / 非常 / 太** trước B." },
        { mark: "*4", text: "Nếu có tân ngữ hoặc muốn nhấn mạnh mục đích ở đầu câu, kết hợp cùng **为了……** (**为了准备比赛，越练越熟练**)." }
      ]
    }
  ],

  "hsk3-10": [
    {
      formula: "S + (不/没/想/要/请) + 把 + O xác định + V + Thành phần khác (给/在/到/完/干净…)",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy đặt 没 sau 把",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "对不起，我把书没带回来！", wrong: true, vi: "Xin lỗi, tôi đã không mang sách về!" },
            { side: "right", sayVi: "**不 / 没** và **想 / 要** luôn đứng **TRƯỚC 把**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_aha"],
          bubbles: [
            { side: "center", zh: "我没把书带回来，你明天再把书还给我吧。", py: "Wǒ méi bǎ shū dài huílai, nǐ míngtiān zài bǎ shū huán gěi wǒ ba.", speak: true, fn: 2, vi: "Tôi chưa mang sách về, ngày mai bạn hãy trả sách lại cho tôi nhé." }
          ]
        },
        {
          stamp: "Động từ không đứng trơ",
          layout: "duo",
          chars: ["alex_teach", "mao_happy"],
          bubbles: [
            { side: "left", zh: "请你把教室的窗户打开一下。", py: "Qǐng nǐ bǎ jiàoshì de chuānghù dǎkāi yíxià.", speak: true, fn: 3, vi: "Xin bạn hãy mở cửa sổ phòng học ra một chút." },
            { side: "right", zh: "好的！我马上把房间打扫干净！", py: "Hǎo de! Wǒ mǎshàng bǎ fángjiān dǎsǎo gānjìng!", speak: true, vi: "Vâng! Em lập tức quét dọn căn phòng sạch sẽ ngay!" }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "我决定把笔记本放到书包里，不会再忘了！", py: "Wǒ juédìng bǎ bǐjìběn fàng dào shūbāo lǐ, bú huì zài wàng le!", speak: true, fn: 4, vi: "Tôi quyết định bỏ sổ ghi chép vào trong cặp, sẽ không quên nữa đâu!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Bẫy kinh điển câu chữ 把:** Phó từ phủ định (**不 / 没**), trạng từ thời gian và động từ năng nguyện (**想 / 要 / 应该 / 可以**) phải đứng **trước 把**, cấm đặt sau tân ngữ." },
        { mark: "*2", text: "Chú ý âm đọc: **还** trong **还给** (*trả lại*) đọc là **huán**, khác với phó từ **hái** (*vẫn, còn*)." },
        { mark: "*3", text: "Sau động từ chính trong câu chữ **把** **không được đứng một mình**; phải có bổ ngữ kết quả/xu hướng (**打开**, **打扫干净**), **了**, lặp động từ hoặc **一下**." },
        { mark: "*4", text: "Tân ngữ sau **把** phải là đối tượng **xác định** mà người nghe biết rõ là cái nào (**把笔记本**, **把教室的窗户**)." }
      ]
    }
  ],

  "hsk3-11": [
    {
      formula: "对 + [Đối tượng] + 来说，[Nhận xét] · Câu kể: A + 或者 + B (khác câu hỏi 还是)",
      cols: 2,
      panels: [
        {
          layout: "duo",
          chars: ["alex_glasses", "mao_aha"],
          bubbles: [
            { side: "left", sayVi: "Nêu góc nhìn của ai đó: dùng **对……来说**.", fn: 1 },
            { side: "right", zh: "对留学生来说，汉语的声调挺难的。", py: "Duì liúxuéshēng láishuō, Hànyǔ de shēngdiào tǐng nán de.", speak: true, vi: "Đối với du học sinh mà nói, thanh điệu tiếng Trung khá khó đấy." }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_peek"],
          bubbles: [
            { side: "center", zh: "对我来说，这个问题有点儿难，看来我没办法解决。", py: "Duì wǒ láishuō, zhège wèntí yǒudiǎnr nán, kànlái wǒ méi bànfǎ jiějué.", speak: true, fn: 2, vi: "Đối với tôi mà nói, vấn đề này hơi khó, xem ra tôi không có cách nào giải quyết." }
          ]
        },
        {
          stamp: "Bẫy 或者 vs 还是",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "请问，你想喝茶或者喝咖啡？", wrong: true, vi: "Xin hỏi, bạn muốn uống trà hay uống cà phê?" },
            { side: "right", sayVi: "Câu hỏi lựa chọn phải dùng **还是**, không dùng **或者**!", fn: 3 }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_teach"],
          bubbles: [
            { side: "center", zh: "周六我可以跟你去爬山，或者在家一起做饭。", py: "Zhōuliù wǒ kěyǐ gēn nǐ qù páshān, huòzhě zài jiā yìqǐ zuò fàn.", speak: true, fn: 4, vi: "Thứ Bảy tôi có thể đi leo núi cùng bạn, hoặc ở nhà cùng nấu cơm." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_happy", "alex_thumb"],
          bubbles: [
            { side: "left", zh: "我们可以先问问老师，或者上网查资料。", py: "Wǒmen kěyǐ xiān wènwen lǎoshī, huòzhě shàngwǎng chá zīliào.", speak: true, vi: "Chúng ta có thể hỏi thử cô giáo trước, hoặc lên mạng tra tài liệu." },
            { side: "right", zh: "好主意！看来我们很快就能解决这个问题了。", py: "Hǎo zhǔyi! Kànlái wǒmen hěn kuài jiù néng jiějué zhège wèntí le.", speak: true, vi: "Ý hay đấy! Xem ra chúng ta rất nhanh sẽ giải quyết được vấn đề này thôi." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "对大家来说，多练习才是学好汉语最好的办法！", py: "Duì dàjiā láishuō, duō liànxí cái shì xuéhǎo Hànyǔ zuì hǎo de bànfǎ!", speak: true, vi: "Đối với mọi người mà nói, luyện tập nhiều mới là cách tốt nhất để học giỏi tiếng Trung!" }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**对 + [Ai / Cái gì] + 来说** (*đối với… mà nói*) thường đặt ở đầu câu (hoặc sau chủ ngữ thứ 2) để giới hạn góc độ đánh giá." },
        { mark: "*2", text: "**看来** (*xem ra, có vẻ như*) đứng đầu vế nhận xét, nêu phán đoán dựa trên tình huống đã thấy." },
        { mark: "*3", text: "**Phân biệt cặp vàng HSK:** **或者** dùng trong **câu trần thuật / kể**; còn **câu hỏi lựa chọn** bắt buộc dùng **还是** (*bạn uống trà hay cà phê?*)." },
        { mark: "*4", text: "Có thể dùng cặp **或者……或者……** (*hoặc là… hoặc là…*) để liệt kê rõ 2 phương án ngang nhau." }
      ]
    }
  ],

  "hsk3-12": [
    {
      formula: "V + 起来 (bắt đầu / nổi lên) · V + 下来 (lắng xuống / lưu lại) · Tân ngữ đặt giữa V + 起 + O + 来",
      cols: 2,
      panels: [
        {
          stamp: "Bẫy vị trí tân ngữ",
          layout: "duo",
          chars: ["mao_confused", "alex_stop"],
          bubbles: [
            { side: "left", zh: "雨停了，大家高兴地唱起来歌了！", wrong: true, vi: "Mưa tạnh rồi, mọi người vui vẻ bắt đầu hát ca!" },
            { side: "right", sayVi: "Có tân ngữ **歌** thì chèn vào giữa: **唱起歌来**!", fn: 1 }
          ]
        },
        {
          layout: "solo",
          chars: ["mao_happy"],
          bubbles: [
            { side: "center", zh: "下课以后，同学们都高兴地唱起歌来了！", py: "Xiàkè yǐhòu, tóngxuémen dōu gāoxìng de chàng qǐ gē lái le!", speak: true, fn: 2, vi: "Tan học xong, các bạn học sinh đều vui vẻ cất tiếng hát!" }
          ]
        },
        {
          layout: "duo",
          chars: ["alex_teach", "mao_aha"],
          bubbles: [
            { side: "left", sayVi: "Lưu giữ hoặc lắng xuống: dùng **V + 下来**.", fn: 3 },
            { side: "right", zh: "请先把这几个生词写下来，然后跟着我读起来。", py: "Qǐng xiān bǎ zhè jǐ gè shēngcí xiě xiàlái, ránhòu gēnzhe wǒ dú qǐlái.", speak: true, vi: "Hãy viết mấy từ mới này xuống trước rồi cùng tôi đọc to lên nhé." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_glasses"],
          bubbles: [
            { side: "center", zh: "这个季节天气变化很快，晚上慢慢凉快下来了。", py: "Zhège jìjié tiānqì biànhuà hěn kuài, wǎnshang mànmàn liángkuai xiàlái le.", speak: true, vi: "Mùa này thời tiết thay đổi rất nhanh, buổi tối dần dần mát mẻ xuống rồi." }
          ]
        },
        {
          layout: "duo",
          chars: ["mao_wave", "alex_thumb"],
          bubbles: [
            { side: "left", zh: "这里的风景真美，我把照片都拍下来了！", py: "Zhèlǐ de fēngjǐng zhēn měi, wǒ bǎ zhàopiàn dōu pāi xiàlái le!", speak: true, vi: "Phong cảnh ở đây đẹp thật, tôi chụp lưu lại hết ảnh rồi!" },
            { side: "right", zh: "天快黑了，外面也渐渐安静下来了。", py: "Tiān kuài hēi le, wàimiàn yě jiànjiàn ānjìng xiàlái le.", speak: true, vi: "Trời sắp tối rồi, bên ngoài cũng dần dần yên tĩnh lại rồi." }
          ]
        },
        {
          layout: "solo",
          chars: ["alex_present"],
          bubbles: [
            { side: "center", zh: "周末天气变化大，我们或者去书店，或者在家看电影。", py: "Zhōumò tiānqì biànhuà dà, wǒmen huòzhě qù shūdiàn, huòzhě zài jiā kàn diànyǐng.", speak: true, fn: 4, vi: "Cuối tuần thời tiết thay đổi nhiều, chúng ta hoặc là đi hiệu sách, hoặc là ở nhà xem phim." }
          ]
        }
      ],
      footnotes: [
        { mark: "*1", text: "**Bẫy HSK 3:** Khi **V + 起来** đi với tân ngữ danh từ thông thường, **không** viết _唱起来歌_; phải tách đặt tân ngữ vào giữa: **唱起歌来**, **说起话来**." },
        { mark: "*2", text: "**V + 起来** diễn tả hành động/trạng thái **bắt đầu khởi phát** và tiếp diễn (**唱起来**, **下起雨来**, **好起来**)." },
        { mark: "*3", text: "**V / Adj + 下来** mang 2 nghĩa mở rộng quan trọng: (a) **lưu giữ lại** (**写下来**, **拍下来**); (b) **dần lắng xuống / giảm dần** (**安静下来**, **停下来**)." },
        { mark: "*4", text: "Khi dùng câu chữ **把** (**把生词写下来**, **把照片拍下来**), tân ngữ đã đứng trước động từ nên giữ nguyên **写下来 / 拍下来** ở cuối." }
      ]
    }
  ]
});
