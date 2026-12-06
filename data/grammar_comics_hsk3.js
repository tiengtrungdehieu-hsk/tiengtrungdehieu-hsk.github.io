// Tiếng Trung Dễ Hiểu · Truyện tranh ngữ pháp HSK 3 (phiếu 035) — nạp lười khi mở tab Ngữ pháp.
// Claude 06/12/2026: mẫu Bài 01 (2 chương). Antigravity soạn tiếp Bài 02–18 theo đúng khuôn này,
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
  ]
});
