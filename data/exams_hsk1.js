/* Đề thi mô phỏng & Đề mẫu chính thức HSK 3.0 Cấp 1 (4 đề — 160 câu) — Tiếng Trung Dễ Hiểu */
window.HSK_EXAMS_DATA = window.HSK_EXAMS_DATA || {};

window.HSK_EXAMS_DATA["hsk1_t1"] = {
  id: "hsk1_t1",
  sections: [
    {
      id: "listening",
      title: "一、听力 · Nghe hiểu",
      parts: [
        {
          id: "l1",
          title: "第一部分 · Phần 1 (Câu 1–5)",
          type: "mcq",
          instruction: "Nghe cụm từ ngắn và chọn bức tranh đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          items: [
            {
              num: 1,
              type: "mcq",
              img: "assets/exams/hsk1_t1_l1_q1.jpg",
              options: [
                { id: "A", text: "Tranh A" },
                { id: "B", text: "Tranh B" },
                { id: "C", text: "Tranh C" }
              ],
              answer: "B",
              audioLines: [{ speaker: "", text: "喝茶" }],
              explainVi: "喝茶 (hē chá): uống trà. Tranh B vẽ người đàn ông đang ngồi uống trà bên ấm trà."
            },
            {
              num: 2,
              type: "mcq",
              img: "assets/exams/hsk1_t1_l1_q2.jpg",
              options: [
                { id: "A", text: "Tranh A" },
                { id: "B", text: "Tranh B" },
                { id: "C", text: "Tranh C" }
              ],
              answer: "C",
              audioLines: [{ speaker: "", text: "做午饭" }],
              explainVi: "做午饭 (zuò wǔfàn): nấu bữa trưa. Tranh C vẽ người đàn ông đang nấu ăn trong bếp."
            },
            {
              num: 3,
              type: "mcq",
              img: "assets/exams/hsk1_t1_l1_q3.jpg",
              options: [
                { id: "A", text: "Tranh A" },
                { id: "B", text: "Tranh B" },
                { id: "C", text: "Tranh C" }
              ],
              answer: "B",
              audioLines: [{ speaker: "", text: "两个面包" }],
              explainVi: "两个面包 (liǎng gè miànbāo): hai cái bánh mì. Tranh B vẽ hai ổ bánh mì."
            },
            {
              num: 4,
              type: "mcq",
              img: "assets/exams/hsk1_t1_l1_q4.jpg",
              options: [
                { id: "A", text: "Tranh A" },
                { id: "B", text: "Tranh B" },
                { id: "C", text: "Tranh C" }
              ],
              answer: "A",
              audioLines: [{ speaker: "", text: "在房间学习" }],
              explainVi: "在房间学习 (zài fángjiān xuéxí): học bài trong phòng. Tranh A vẽ cậu bé đang ngồi học bên bàn có đèn học."
            },
            {
              num: 5,
              type: "mcq",
              img: "assets/exams/hsk1_t1_l1_q5.jpg",
              options: [
                { id: "A", text: "Tranh A" },
                { id: "B", text: "Tranh B" },
                { id: "C", text: "Tranh C" }
              ],
              answer: "C",
              audioLines: [{ speaker: "", text: "漂亮的衣服" }],
              explainVi: "漂亮的衣服 (piàoliang de yīfu): quần áo đẹp. Tranh C vẽ một chiếc váy/áo đẹp."
            }
          ]
        },
        {
          id: "l2",
          title: "第二部分 · Phần 2 (Câu 6–10)",
          type: "mcq",
          instruction: "Nghe câu hỏi và chọn câu trả lời đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          items: [
            {
              num: 6,
              type: "mcq",
              options: [
                { id: "A", text: "三月", pinyin: "sān yuè" },
                { id: "B", text: "五个", pinyin: "wǔ gè" },
                { id: "C", text: "星期天", pinyin: "xīngqītiān" }
              ],
              answer: "C",
              audioLines: [{ speaker: "", text: "今天星期几？" }],
              explainVi: "Câu hỏi: \"今天星期几？\" (Hôm nay là thứ mấy?). Đáp án phù hợp là C: 星期天 (Chủ nhật)."
            },
            {
              num: 7,
              type: "mcq",
              options: [
                { id: "A", text: "上课", pinyin: "shàngkè" },
                { id: "B", text: "书店", pinyin: "shūdiàn" },
                { id: "C", text: "大学生", pinyin: "dàxuéshēng" }
              ],
              answer: "B",
              audioLines: [{ speaker: "", text: "你现在在哪儿？" }],
              explainVi: "Câu hỏi: \"你现在在哪儿？\" (Bây giờ bạn đang ở đâu?). Đáp án chỉ địa điểm là B: 书店 (hiệu sách)."
            },
            {
              num: 8,
              type: "mcq",
              options: [
                { id: "A", text: "没有", pinyin: "méiyǒu" },
                { id: "B", text: "不知道", pinyin: "bù zhīdào" },
                { id: "C", text: "六点十分", pinyin: "liù diǎn shí fēn" }
              ],
              answer: "A",
              audioLines: [{ speaker: "", text: "请问你有时间吗？" }],
              explainVi: "Câu hỏi: \"请问你有时间吗？\" (Xin hỏi bạn có thời gian không?). Đáp án phù hợp cho câu hỏi 有...吗 là A: 没有 (Không có)."
            },
            {
              num: 9,
              type: "mcq",
              options: [
                { id: "A", text: "没关系", pinyin: "méi guānxi" },
                { id: "B", text: "非常好", pinyin: "fēicháng hǎo" },
                { id: "C", text: "很好看", pinyin: "hěn hǎokàn" }
              ],
              answer: "B",
              audioLines: [{ speaker: "", text: "她的中文怎么样？" }],
              explainVi: "Câu hỏi: \"她的中文怎么样？\" (Tiếng Trung của cô ấy thế nào?). Đáp án đúng là B: 非常好 (Rất tốt/giỏi)."
            },
            {
              num: 10,
              type: "mcq",
              options: [
                { id: "A", text: "十个", pinyin: "shí gè" },
                { id: "B", text: "不好吃", pinyin: "bù hǎochī" },
                { id: "C", text: "在饭店", pinyin: "zài fàndiàn" }
              ],
              answer: "A",
              audioLines: [{ speaker: "", text: "你吃几个饺子？" }],
              explainVi: "Câu hỏi: \"你吃几个饺子？\" (Bạn ăn mấy cái sủi cảo?). Đáp án chỉ số lượng là A: 十个 (Mười cái)."
            }
          ]
        },
        {
          id: "l3",
          title: "第三部分 · Phần 3 (Câu 11–15)",
          type: "match",
          sharedImage: "assets/exams/hsk1_t1_l3_pool.jpg",
          poolOptions: ["A", "B", "C", "D", "E", "F"],
          instruction: "Nghe hội thoại và chọn bức tranh tương ứng (A–F). Mỗi câu nghe 2 lần.",
          items: [
            {
              num: 11,
              type: "match",
              answer: "B",
              audioLines: [
                { speaker: "女", text: "请坐！" },
                { speaker: "男", text: "谢谢！" }
              ],
              explainVi: "Nữ nói \"请坐！\" (Mời ngồi!), Nam đáp \"谢谢！\" (Cảm ơn!). Khớp tranh B (người phụ nữ kéo ghế mời ngồi)."
            },
            {
              num: 12,
              type: "match",
              answer: "E",
              audioLines: [
                { speaker: "男", text: "现在几点？" },
                { speaker: "女", text: "四点十分。" }
              ],
              explainVi: "Nam hỏi \"现在几点？\" (Bây giờ mấy giờ?), Nữ trả lời \"四点十分。\" (4 giờ 10 phút). Khớp đồng hồ tranh E."
            },
            {
              num: 13,
              type: "match",
              answer: "A",
              audioLines: [
                { speaker: "女", text: "你在做什么呢？" },
                { speaker: "男", text: "我在超市买东西呢。" }
              ],
              explainVi: "Nam nói đang mua đồ ở siêu thị (在超市买东西). Khớp tranh A (người đẩy xe mua hàng trong siêu thị)."
            },
            {
              num: 14,
              type: "match",
              answer: "F",
              audioLines: [
                { speaker: "男", text: "你晚上想吃什么？" },
                { speaker: "女", text: "吃面条儿，怎么样？" }
              ],
              explainVi: "Nữ gợi ý ăn mì (吃面条儿). Khớp tranh F (bát mì)."
            },
            {
              num: 15,
              type: "match",
              answer: "D",
              audioLines: [
                { speaker: "男", text: "房间里有电脑吗？" },
                { speaker: "女", text: "有。" }
              ],
              explainVi: "Hỏi trong phòng có máy tính không (房间里有电脑吗), đáp Có. Khớp tranh D (máy tính trên bàn trong phòng)."
            }
          ]
        },
        {
          id: "l4",
          title: "第四部分 · Phần 4 (Câu 16–20)",
          type: "mcq",
          instruction: "Nghe câu trần thuật và câu hỏi, chọn đáp án đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          items: [
            {
              num: 16,
              type: "mcq",
              options: [
                { id: "A", text: "很热", pinyin: "hěn rè" },
                { id: "B", text: "下雪", pinyin: "xià xuě" },
                { id: "C", text: "下雨", pinyin: "xià yǔ" }
              ],
              answer: "C",
              audioLines: [
                { speaker: "", text: "今天天气不好，下雨了。" },
                { speaker: "问", text: "今天是什么天气？" }
              ],
              explainVi: "Bài nghe nói: \"今天天气不好，下雨了。\" (Hôm nay thời tiết không tốt, trời mưa rồi). Đáp án đúng: C (下雨)."
            },
            {
              num: 17,
              type: "mcq",
              options: [
                { id: "A", text: "做饭", pinyin: "zuò fàn" },
                { id: "B", text: "学中文", pinyin: "xué Zhōngwén" },
                { id: "C", text: "去外边玩", pinyin: "qù wàibian wán" }
              ],
              answer: "B",
              audioLines: [
                { speaker: "", text: "我今天晚上和同学一起学习中文。" },
                { speaker: "问", text: "说话人今晚做什么？" }
              ],
              explainVi: "Bài nghe nói tối nay cùng bạn học học tiếng Trung (学习中文). Đáp án đúng: B (学中文)."
            },
            {
              num: 18,
              type: "mcq",
              options: [
                { id: "A", text: "家", pinyin: "jiā" },
                { id: "B", text: "医院", pinyin: "yīyuàn" },
                { id: "C", text: "学校", pinyin: "xuéxiào" }
              ],
              answer: "A",
              audioLines: [
                { speaker: "", text: "我明天不忙，可以在家里休息。" },
                { speaker: "问", text: "说话人明天在哪里？" }
              ],
              explainVi: "Bài nghe nói ngày mai không bận, có thể nghỉ ngơi ở nhà (在家里休息). Đáp án đúng: A (家)."
            },
            {
              num: 19,
              type: "mcq",
              options: [
                { id: "A", text: "读书", pinyin: "dúshū" },
                { id: "B", text: "唱歌", pinyin: "chàng gē" },
                { id: "C", text: "买衣服", pinyin: "mǎi yīfu" }
              ],
              answer: "C",
              audioLines: [
                { speaker: "", text: "这件衣服小了，我想买件新的。" },
                { speaker: "问", text: "说话人想做什么？" }
              ],
              explainVi: "Bài nghe nói chiếc áo này chật rồi, muốn mua cái mới (买件新的). Đáp án đúng: C (买衣服)."
            },
            {
              num: 20,
              type: "mcq",
              options: [
                { id: "A", text: "开车", pinyin: "kāichē" },
                { id: "B", text: "坐火车", pinyin: "zuò huǒchē" },
                { id: "C", text: "坐飞机", pinyin: "zuò fēijī" }
              ],
              answer: "B",
              audioLines: [
                { speaker: "", text: "坐飞机太贵了，我坐火车去那儿吧。" },
                { speaker: "问", text: "说话人怎么去那儿？" }
              ],
              explainVi: "Bài nghe nói đi máy bay đắt quá nên đi tàu hỏa đến đó (坐火车去那儿). Đáp án đúng: B (坐火车)."
            }
          ]
        }
      ]
    },
    {
      id: "reading",
      title: "二、阅读 · Đọc hiểu",
      parts: [
        {
          id: "r1",
          title: "第一部分 · Phần 1 (Câu 21–25)",
          type: "match",
          sharedImage: "assets/exams/hsk1_t1_r1_pool.jpg",
          poolOptions: ["A", "B", "C", "D", "E", "F"],
          instruction: "Đọc câu và chọn bức tranh phù hợp (A–F).",
          items: [
            {
              num: 21,
              type: "match",
              text: "我的儿子还没下课。",
              pinyin: "Wǒ de érzi hái méi xiàkè.",
              answer: "D",
              explainVi: "\"我的儿子还没下课。\" (Con trai tôi vẫn chưa tan học). Khớp tranh D (học sinh đang ngồi trong lớp)."
            },
            {
              num: 22,
              type: "match",
              text: "她明天去医院看病。",
              pinyin: "Tā míngtiān qù yīyuàn kànbìng.",
              answer: "C",
              explainVi: "\"她明天去医院看病。\" (Ngày mai cô ấy đi bệnh viện khám bệnh). Khớp tranh C (bác sĩ khám cho bệnh nhân)."
            },
            {
              num: 23,
              type: "match",
              text: "你的小猫真漂亮！它几岁了？",
              pinyin: "Nǐ de xiǎo māo zhēn piàoliang! Tā jǐ suì le?",
              answer: "A",
              explainVi: "\"你的小猫真漂亮！它几岁了？\" (Chú mèo con của bạn thật xinh! Nó mấy tuổi rồi?). Khớp tranh A (chú mèo)."
            },
            {
              num: 24,
              type: "match",
              text: "妈妈正在睡觉，不要说话。",
              pinyin: "Māma zhèngzài shuìjiào, búyào shuōhuà.",
              answer: "B",
              explainVi: "\"妈妈正在睡觉，不要说话。\" (Mẹ đang ngủ, đừng nói chuyện). Khớp tranh B (người mẹ đang ngủ)."
            },
            {
              num: 25,
              type: "match",
              text: "朋友在一家公司工作。",
              pinyin: "Péngyou zài yì jiā gōngsī gōngzuò.",
              answer: "F",
              explainVi: "\"朋友在一家公司工作。\" (Bạn tôi làm việc tại một công ty). Khớp tranh F (người làm việc trước máy tính)."
            }
          ]
        },
        {
          id: "r2",
          title: "第二部分 · Phần 2 (Câu 26–30)",
          type: "match",
          wordBank: [
            { id: "A", text: "有点儿贵。", pinyin: "Yǒudiǎnr guì." },
            { id: "B", text: "没有。", pinyin: "Méiyǒu." },
            { id: "C", text: "20岁。", pinyin: "20 suì." },
            { id: "D", text: "没事。", pinyin: "Méishì." },
            { id: "E", text: "对，他是我同学。", pinyin: "Duì, tā shì wǒ tóngxué." },
            { id: "F", text: "好的，谢谢！", pinyin: "Hǎo de, xièxie!" }
          ],
          poolOptions: ["A", "B", "C", "D", "E", "F"],
          instruction: "Đọc vế trái (26–30) và ghép với câu đáp lại phù hợp (A–F).",
          items: [
            {
              num: 26,
              type: "match",
              text: "你认识高先生吧？",
              pinyin: "Nǐ rènshi Gāo xiānsheng ba?",
              answer: "E",
              explainVi: "\"你认识高先生吧？\" (Bạn quen ông Cao phải không?) → E: \"对，他是我同学。\" (Đúng vậy, anh ấy là bạn học của tôi)."
            },
            {
              num: 27,
              type: "match",
              text: "真对不起，我来晚了。",
              pinyin: "Zhēn duìbuqǐ, wǒ láiwǎn le.",
              answer: "D",
              explainVi: "\"真对不起，我来晚了。\" (Thật xin lỗi, tôi đến muộn rồi) → D: \"没事。\" (Không sao đâu)."
            },
            {
              num: 28,
              type: "match",
              text: "你看见谢老师了吗？",
              pinyin: "Nǐ kànjiàn Xiè lǎoshī le ma?",
              answer: "B",
              explainVi: "\"你看见谢老师了吗？\" (Bạn có thấy thầy/cô Tạ không?) → B: \"没有。\" (Không thấy)."
            },
            {
              num: 29,
              type: "match",
              text: "那个超市的东西怎么样？",
              pinyin: "Nàge chāoshì de dōngxi zěnmeyàng?",
              answer: "A",
              explainVi: "\"那个超市的东西怎么样？\" (Đồ ở siêu thị kia thế nào?) → A: \"有点儿贵。\" (Hơi đắt một chút)."
            },
            {
              num: 30,
              type: "match",
              text: "你姐姐今年多大？",
              pinyin: "Nǐ jiějie jīnnián duō dà?",
              answer: "C",
              explainVi: "\"你姐姐今年多大？\" (Chị gái bạn năm nay bao nhiêu tuổi?) → C: \"20岁。\" (20 tuổi)."
            }
          ]
        },
        {
          id: "r3",
          title: "第三部分 · Phần 3 (Câu 31–35)",
          type: "match",
          wordBank: [
            { id: "A", text: "问", pinyin: "wèn" },
            { id: "B", text: "电视", pinyin: "diànshì" },
            { id: "C", text: "生病", pinyin: "shēngbìng" },
            { id: "D", text: "叫", pinyin: "jiào" },
            { id: "E", text: "一下", pinyin: "yíxià" },
            { id: "F", text: "说话", pinyin: "shuōhuà" }
          ],
          poolOptions: ["A", "B", "C", "D", "E", "F"],
          instruction: "Chọn từ thích hợp (A–F) điền vào chỗ trống ( ).",
          items: [
            {
              num: 31,
              type: "match",
              text: "他 ( ) 了，今天不能来上班了。",
              pinyin: "Tā ( ) le, jīntiān bù néng lái shàngbān le.",
              answer: "C",
              explainVi: "\"他（生病）了，今天不能来上班了。\" (Anh ấy bị ốm rồi, hôm nay không thể đi làm được). Chọn C: 生病."
            },
            {
              num: 32,
              type: "match",
              text: "女士，你好！请在这儿写 ( ) 你的手机号。",
              pinyin: "Nǚshì, nǐ hǎo! Qǐng zài zhèr xiě ( ) nǐ de shǒujīhào.",
              answer: "E",
              explainVi: "\"写一下\" (viết một chút / ghi giúp): động từ + 一下 diễn đạt sự nhờ vả nhẹ nhàng. Chọn E: 一下."
            },
            {
              num: 33,
              type: "match",
              text: "现在看 ( ) 的人很少了。",
              pinyin: "Xiànzài kàn ( ) de rén hěn shǎo le.",
              answer: "B",
              explainVi: "\"看电视\" (xem tivi): \"现在看电视的人很少了。\" (Bây giờ người xem tivi rất ít rồi). Chọn B: 电视."
            },
            {
              num: 34,
              type: "match",
              text: "A: 你找老师有什么事？\nB: 我想 ( ) 他一个问题。",
              pinyin: "A: Nǐ zhǎo lǎoshī yǒu shénme shì?\nB: Wǒ xiǎng ( ) tā yí gè wèntí.",
              dialogue: [
                { speaker: "A", text: "你找老师有什么事？", pinyin: "Nǐ zhǎo lǎoshī yǒu shénme shì?" },
                { speaker: "B", text: "我想 ( ) 他一个问题。", pinyin: "Wǒ xiǎng ( ) tā yí gè wèntí." }
              ],
              answer: "A",
              explainVi: "\"问他一个问题\" (hỏi thầy/cô một câu hỏi). Chọn A: 问 (hỏi)."
            },
            {
              num: 35,
              type: "match",
              text: "A: 你孩子会 ( ) 了吗？\nB: 她会叫“妈妈”了。",
              pinyin: "A: Nǐ háizi huì ( ) le ma?\nB: Tā huì jiào “māma” le.",
              dialogue: [
                { speaker: "A", text: "你孩子会 ( ) 了吗？", pinyin: "Nǐ háizi huì ( ) le ma?" },
                { speaker: "B", text: "她会叫“妈妈”了。", pinyin: "Tā huì jiào “māma” le." }
              ],
              answer: "F",
              explainVi: "A hỏi: \"Con bạn biết nói chuyện chưa?\", B đáp: \"Bé biết gọi 'mẹ' rồi\". Chọn F: 说话 (nói chuyện)."
            }
          ]
        },
        {
          id: "r4",
          title: "第四部分 · Phần 4 (Câu 36–40)",
          type: "mcq",
          instruction: "Đọc đoạn ngắn và câu hỏi (★), chọn đáp án đúng (A, B hoặc C).",
          items: [
            {
              num: 36,
              type: "mcq",
              passage: "下雪了，你多穿一件衣服吧。",
              passagePinyin: "Xià xuě le, nǐ duō chuān yí jiàn yīfu ba.",
              question: "说话人觉得天气怎么样？",
              questionPinyin: "Shuōhuàrén juéde tiānqì zěnmeyàng?",
              options: [
                { id: "A", text: "雨太大", pinyin: "yǔ tài dà" },
                { id: "B", text: "太热了", pinyin: "tài rè le" },
                { id: "C", text: "有点儿冷", pinyin: "yǒudiǎnr lěng" }
              ],
              answer: "C",
              explainVi: "Tuyết rơi rồi, khuyên mặc thêm một chiếc áo → thời tiết hơi lạnh (C: 有点儿冷)."
            },
            {
              num: 37,
              type: "mcq",
              passage: "今天公司有很多事，他没有时间吃饭。",
              passagePinyin: "Jīntiān gōngsī yǒu hěn duō shì, tā méiyǒu shíjiān chī fàn.",
              question: "我们可以知道什么？",
              questionPinyin: "Wǒmen kěyǐ zhīdào shénme?",
              options: [
                { id: "A", text: "他很忙", pinyin: "tā hěn máng" },
                { id: "B", text: "他生病了", pinyin: "tā shēngbìng le" },
                { id: "C", text: "他喜欢做饭", pinyin: "tā xǐhuan zuò fàn" }
              ],
              answer: "A",
              explainVi: "Công ty có nhiều việc đến mức không có thời gian ăn cơm → anh ấy rất bận (A: 他很忙)."
            },
            {
              num: 38,
              type: "mcq",
              passage: "家里没有水果了，我再去买些吧。",
              passagePinyin: "Jiā li méiyǒu shuǐguǒ le, wǒ zài qù mǎi xiē ba.",
              question: "说话人要去哪儿？",
              questionPinyin: "Shuōhuàrén yào qù nǎr?",
              options: [
                { id: "A", text: "超市", pinyin: "chāoshì" },
                { id: "B", text: "朋友家", pinyin: "péngyoujiā" },
                { id: "C", text: "电影院", pinyin: "diànyǐngyuàn" }
              ],
              answer: "A",
              explainVi: "Nhà hết hoa quả, đi mua thêm → nơi mua hoa quả là siêu thị (A: 超市)."
            },
            {
              num: 39,
              type: "mcq",
              passage: "他的女朋友很漂亮，学习也很好。",
              passagePinyin: "Tā de nǚpéngyou hěn piàoliang, xuéxí yě hěn hǎo.",
              question: "他的女朋友怎么样？",
              questionPinyin: "Tā de nǚpéngyou zěnmeyàng?",
              options: [
                { id: "A", text: "很好看", pinyin: "hěn hǎokàn" },
                { id: "B", text: "很少生病", pinyin: "hěn shǎo shēngbìng" },
                { id: "C", text: "不爱说话", pinyin: "bú ài shuōhuà" }
              ],
              answer: "A",
              explainVi: "Đoạn văn nói bạn gái rất xinh (很漂亮), đồng nghĩa với rất đẹp/ưa nhìn (A: 很好看)."
            },
            {
              num: 40,
              type: "mcq",
              passage: "一个杯子八十块？太贵了！有便宜一点儿的吗？",
              passagePinyin: "Yí gè bēizi bāshí kuài? Tài guì le! Yǒu piányi yìdiǎnr de ma?",
              question: "说话人正在做什么？",
              questionPinyin: "Shuōhuàrén zhèngzài zuò shénme?",
              options: [
                { id: "A", text: "见朋友", pinyin: "jiàn péngyou" },
                { id: "B", text: "写汉字", pinyin: "xiě Hànzì" },
                { id: "C", text: "买东西", pinyin: "mǎi dōngxi" }
              ],
              answer: "C",
              explainVi: "Người nói hỏi giá chiếc cốc (80 tệ, đắt quá, có loại rẻ hơn chút không?) → đang mua đồ (C: 买东西)."
            }
          ]
        }
      ]
    }
  ]
};

window.HSK_EXAMS_DATA["hsk1_t2"] = {
  id: "hsk1_t2",
  sections: [
    {
      id: "listening",
      title: "一、听力 · Nghe hiểu",
      parts: [
        {
          id: "l1",
          title: "第一部分 · Phần 1 (Câu 1–5)",
          type: "mcq",
          instruction: "Nghe cụm từ ngắn và chọn bức tranh đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          items: [
            {
              num: 1,
              type: "mcq",
              img: "assets/exams/hsk1_t2_l1_q1.jpg",
              options: [
                { id: "A", text: "Tranh A" },
                { id: "B", text: "Tranh B" },
                { id: "C", text: "Tranh C" }
              ],
              answer: "A",
              audioLines: [{ speaker: "", text: "喝牛奶" }],
              explainVi: "喝牛奶 (hē niúnǎi): uống sữa. Tranh A vẽ cậu bé đang uống ly sữa."
            },
            {
              num: 2,
              type: "mcq",
              img: "assets/exams/hsk1_t2_l1_q2.jpg",
              options: [
                { id: "A", text: "Tranh A" },
                { id: "B", text: "Tranh B" },
                { id: "C", text: "Tranh C" }
              ],
              answer: "C",
              audioLines: [{ speaker: "", text: "坐出租车" }],
              explainVi: "坐出租车 (zuò chūzūchē): đi xe taxi. Tranh C vẽ người đàn ông ngồi trong xe có biển TAXI."
            },
            {
              num: 3,
              type: "mcq",
              img: "assets/exams/hsk1_t2_l1_q3.jpg",
              options: [
                { id: "A", text: "Tranh A" },
                { id: "B", text: "Tranh B" },
                { id: "C", text: "Tranh C" }
              ],
              answer: "A",
              audioLines: [{ speaker: "", text: "三只猫" }],
              explainVi: "三只猫 (sān zhī māo): ba con mèo. Tranh A vẽ ba chú mèo."
            },
            {
              num: 4,
              type: "mcq",
              img: "assets/exams/hsk1_t2_l1_q4.jpg",
              options: [
                { id: "A", text: "Tranh A" },
                { id: "B", text: "Tranh B" },
                { id: "C", text: "Tranh C" }
              ],
              answer: "A",
              audioLines: [{ speaker: "", text: "在书店看书" }],
              explainVi: "在书店看书 (zài shūdiàn kànshū): đọc sách ở hiệu sách. Tranh A vẽ cô gái đọc sách giữa các giá sách."
            },
            {
              num: 5,
              type: "mcq",
              img: "assets/exams/hsk1_t2_l1_q5.jpg",
              options: [
                { id: "A", text: "Tranh A" },
                { id: "B", text: "Tranh B" },
                { id: "C", text: "Tranh C" }
              ],
              answer: "B",
              audioLines: [{ speaker: "", text: "漂亮的汉字" }],
              explainVi: "漂亮的汉字 (piàoliang de Hànzì): chữ Hán đẹp. Tranh B vẽ trang giấy viết chữ Hán ngay ngắn."
            }
          ]
        },
        {
          id: "l2",
          title: "第二部分 · Phần 2 (Câu 6–10)",
          type: "mcq",
          instruction: "Nghe câu hỏi và chọn câu trả lời đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          items: [
            {
              num: 6,
              type: "mcq",
              options: [
                { id: "A", text: "没关系", pinyin: "méi guānxi" },
                { id: "B", text: "很喜欢", pinyin: "hěn xǐhuan" },
                { id: "C", text: "不好吃", pinyin: "bù hǎochī" }
              ],
              answer: "B",
              audioLines: [{ speaker: "", text: "你喜欢吃饺子吗？" }],
              explainVi: "Câu hỏi: \"你喜欢吃饺子吗？\" (Bạn có thích ăn sủi cảo không?). Đáp án phù hợp là B: 很喜欢 (Rất thích)."
            },
            {
              num: 7,
              type: "mcq",
              options: [
                { id: "A", text: "谢谢", pinyin: "xièxie" },
                { id: "B", text: "很好听", pinyin: "hěn hǎotīng" },
                { id: "C", text: "会一点儿", pinyin: "huì yìdiǎnr" }
              ],
              answer: "C",
              audioLines: [{ speaker: "", text: "先生，请问您会说中文吗？" }],
              explainVi: "Câu hỏi: \"先生，请问您会说中文吗？\" (Thưa ngài, xin hỏi ngài biết nói tiếng Trung không?). Đáp án là C: 会一点儿 (Biết một chút)."
            },
            {
              num: 8,
              type: "mcq",
              options: [
                { id: "A", text: "十分钟", pinyin: "shí fēnzhōng" },
                { id: "B", text: "八点半", pinyin: "bā diǎn bàn" },
                { id: "C", text: "三个小时", pinyin: "sān gè xiǎoshí" }
              ],
              answer: "B",
              audioLines: [{ speaker: "", text: "你每天早上几点起床？" }],
              explainVi: "Câu hỏi: \"你每天早上几点起床？\" (Mỗi sáng bạn thức dậy lúc mấy giờ?). Đáp án chỉ mốc giờ là B: 八点半 (8 giờ rưỡi)."
            },
            {
              num: 9,
              type: "mcq",
              options: [
                { id: "A", text: "商店", pinyin: "shāngdiàn" },
                { id: "B", text: "衣服", pinyin: "yīfu" },
                { id: "C", text: "睡觉", pinyin: "shuìjiào" }
              ],
              answer: "A",
              audioLines: [{ speaker: "", text: "哥哥去哪儿买东西了？" }],
              explainVi: "Câu hỏi: \"哥哥去哪儿买东西了？\" (Anh trai đi đâu mua đồ rồi?). Đáp án chỉ nơi chốn là A: 商店 (cửa hàng)."
            },
            {
              num: 10,
              type: "mcq",
              options: [
                { id: "A", text: "两岁", pinyin: "liǎng suì" },
                { id: "B", text: "很漂亮", pinyin: "hěn piàoliang" },
                { id: "C", text: "是学生", pinyin: "shì xuésheng" }
              ],
              answer: "A",
              audioLines: [{ speaker: "", text: "你妹妹今年多大了？" }],
              explainVi: "Câu hỏi: \"你妹妹今年多大了？\" (Em gái bạn năm nay mấy tuổi rồi?). Đáp án chỉ tuổi là A: 两岁 (2 tuổi)."
            }
          ]
        },
        {
          id: "l3",
          title: "第三部分 · Phần 3 (Câu 11–15)",
          type: "match",
          sharedImage: "assets/exams/hsk1_t2_l3_pool.jpg",
          poolOptions: ["A", "B", "C", "D", "E", "F"],
          instruction: "Nghe hội thoại và chọn bức tranh tương ứng (A–F). Mỗi câu nghe 2 lần.",
          items: [
            {
              num: 11,
              type: "match",
              answer: "F",
              audioLines: [
                { speaker: "女", text: "谢谢你给我面包！" },
                { speaker: "男", text: "不客气。多吃点儿。" }
              ],
              explainVi: "Nữ cảm ơn vì được tặng bánh mì (谢谢你给我面包). Khớp tranh F (chàng trai đưa túi bánh mì cho cô gái)."
            },
            {
              num: 12,
              type: "match",
              answer: "A",
              audioLines: [
                { speaker: "男", text: "你看见女儿了吗？" },
                { speaker: "女", text: "在那儿呢。" }
              ],
              explainVi: "Hỏi có nhìn thấy con gái đâu không (看见女儿了吗). Khớp tranh A (bé gái đang chơi trên bãi cỏ)."
            },
            {
              num: 13,
              type: "match",
              answer: "B",
              audioLines: [
                { speaker: "女", text: "外边天气怎么样？" },
                { speaker: "男", text: "很冷，还下雨了。" }
              ],
              explainVi: "Bên ngoài rất lạnh, lại còn mưa (很冷，还下雨了). Khớp tranh B (đôi nam nữ mặc áo ấm giữa trời mưa lạnh)."
            },
            {
              num: 14,
              type: "match",
              answer: "D",
              audioLines: [
                { speaker: "男", text: "你晚上要做什么？" },
                { speaker: "女", text: "我去和朋友吃饭。" }
              ],
              explainVi: "Tối đi ăn cơm với bạn bè (去和朋友吃饭). Khớp tranh D (nhóm bạn ngồi ăn uống quanh bàn)."
            },
            {
              num: 15,
              type: "match",
              answer: "E",
              audioLines: [
                { speaker: "女", text: "那是你的手机吗？" },
                { speaker: "男", text: "桌子上的那个吗？不是。" }
              ],
              explainVi: "Hỏi chiếc điện thoại trên bàn (桌子上的那个手机). Khớp tranh E (điện thoại đặt trên mặt bàn)."
            }
          ]
        },
        {
          id: "l4",
          title: "第四部分 · Phần 4 (Câu 16–20)",
          type: "mcq",
          instruction: "Nghe câu trần thuật và câu hỏi, chọn đáp án đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          items: [
            {
              num: 16,
              type: "mcq",
              options: [
                { id: "A", text: "608", pinyin: "" },
                { id: "B", text: "809", pinyin: "" },
                { id: "C", text: "908", pinyin: "" }
              ],
              answer: "C",
              audioLines: [
                { speaker: "", text: "我的房间号是908。" },
                { speaker: "问", text: "说话人住在哪个房间？" }
              ],
              explainVi: "Bài nghe nói rõ số phòng là 908 (我的房间号是908). Đáp án đúng: C (908)."
            },
            {
              num: 17,
              type: "mcq",
              options: [
                { id: "A", text: "姐姐", pinyin: "jiějie" },
                { id: "B", text: "弟弟", pinyin: "dìdi" },
                { id: "C", text: "哥哥", pinyin: "gēge" }
              ],
              answer: "A",
              audioLines: [
                { speaker: "", text: "弟弟喜欢吃面条儿，姐姐喜欢吃米饭。" },
                { speaker: "问", text: "谁喜欢吃米饭？" }
              ],
              explainVi: "Em trai thích ăn mì, chị gái thích ăn cơm (姐姐喜欢吃米饭). Câu hỏi: Ai thích ăn cơm? → A: 姐姐."
            },
            {
              num: 18,
              type: "mcq",
              options: [
                { id: "A", text: "吃晚饭", pinyin: "chī wǎnfàn" },
                { id: "B", text: "看电影", pinyin: "kàn diànyǐng" },
                { id: "C", text: "玩电脑", pinyin: "wán diànnǎo" }
              ],
              answer: "B",
              audioLines: [
                { speaker: "", text: "我下课后和朋友去电影院。" },
                { speaker: "问", text: "说话人下课后做什么？" }
              ],
              explainVi: "Sau giờ học đi rạp chiếu phim cùng bạn (去电影院) → đi xem phim (B: 看电影)."
            },
            {
              num: 19,
              type: "mcq",
              options: [
                { id: "A", text: "三月", pinyin: "sān yuè" },
                { id: "B", text: "星期三", pinyin: "xīngqīsān" },
                { id: "C", text: "三年后", pinyin: "sān nián hòu" }
              ],
              answer: "A",
              audioLines: [
                { speaker: "", text: "我三月回国去看爸爸妈妈。" },
                { speaker: "问", text: "说话人什么时候回国？" }
              ],
              explainVi: "Tháng 3 về nước thăm bố mẹ (三月回国). Đáp án đúng: A (三月)."
            },
            {
              num: 20,
              type: "mcq",
              options: [
                { id: "A", text: "上班了", pinyin: "shàngbān le" },
                { id: "B", text: "不喝茶", pinyin: "bù hē chá" },
                { id: "C", text: "生病了", pinyin: "shēngbìng le" }
              ],
              answer: "C",
              audioLines: [
                { speaker: "", text: "小高生病了，不能来上班了。" },
                { speaker: "问", text: "小高怎么了？" }
              ],
              explainVi: "Tiểu Cao bị ốm rồi, không đến làm việc được (小高生病了). Đáp án đúng: C (生病了)."
            }
          ]
        }
      ]
    },
    {
      id: "reading",
      title: "二、阅读 · Đọc hiểu",
      parts: [
        {
          id: "r1",
          title: "第一部分 · Phần 1 (Câu 21–25)",
          type: "match",
          sharedImage: "assets/exams/hsk1_t2_r1_pool.jpg",
          poolOptions: ["A", "B", "C", "D", "E", "F"],
          instruction: "Đọc câu và chọn bức tranh phù hợp (A–F).",
          items: [
            {
              num: 21,
              type: "match",
              text: "昨天是妈妈的生日。",
              pinyin: "Zuótiān shì māma de shēngrì.",
              answer: "D",
              explainVi: "\"昨天是妈妈的生日。\" (Hôm qua là sinh nhật của mẹ). Khớp tranh D (mẹ mỉm cười bên bánh sinh nhật cắm nến)."
            },
            {
              num: 22,
              type: "match",
              text: "这是我新买的电视。",
              pinyin: "Zhè shì wǒ xīn mǎi de diànshì.",
              answer: "F",
              explainVi: "\"这是我新买的电视。\" (Đây là chiếc tivi tôi mới mua). Khớp tranh F (màn hình tivi)."
            },
            {
              num: 23,
              type: "match",
              text: "这些衣服都很好看。",
              pinyin: "Zhèxiē yīfu dōu hěn hǎokàn.",
              answer: "C",
              explainVi: "\"这些衣服都很好看。\" (Những bộ quần áo này đều rất đẹp). Khớp tranh C (giá treo nhiều quần áo)."
            },
            {
              num: 24,
              type: "match",
              text: "这儿有一只小狗，真可爱。",
              pinyin: "Zhèr yǒu yì zhī xiǎo gǒu, zhēn kě'ài.",
              answer: "B",
              explainVi: "\"这儿有一只小狗，真可爱。\" (Ở đây có một chú chó con, thật đáng yêu). Khớp tranh B (chú chó con)."
            },
            {
              num: 25,
              type: "match",
              text: "爸爸给家人做饭呢。",
              pinyin: "Bàba gěi jiārén zuò fàn ne.",
              answer: "A",
              explainVi: "\"爸爸给家人做饭呢。\" (Bố đang nấu cơm cho cả nhà). Khớp tranh A (bố đang nấu ăn bên bếp)."
            }
          ]
        },
        {
          id: "r2",
          title: "第二部分 · Phần 2 (Câu 26–30)",
          type: "match",
          wordBank: [
            { id: "A", text: "下了，雪不大。", pinyin: "Xià le, xuě bú dà." },
            { id: "B", text: "坐吧，没人。", pinyin: "Zuò ba, méi rén." },
            { id: "C", text: "一杯牛奶吧。", pinyin: "Yì bēi niúnǎi ba." },
            { id: "D", text: "没有，怎么了？", pinyin: "Méiyǒu, zěnme le?" },
            { id: "E", text: "一百五十个。", pinyin: "Yìbǎi wǔshí gè." },
            { id: "F", text: "好的，谢谢！", pinyin: "Hǎo de, xièxie!" }
          ],
          poolOptions: ["A", "B", "C", "D", "E", "F"],
          instruction: "Đọc vế trái (26–30) và ghép với câu đáp lại phù hợp (A–F).",
          items: [
            {
              num: 26,
              type: "match",
              text: "你们公司有多少人？",
              pinyin: "Nǐmen gōngsī yǒu duōshao rén?",
              answer: "E",
              explainVi: "\"你们公司有多少人？\" (Công ty các bạn có bao nhiêu người?) → E: \"一百五十个。\" (150 người)."
            },
            {
              num: 27,
              type: "match",
              text: "你们那儿下雪了吗？",
              pinyin: "Nǐmen nàr xià xuě le ma?",
              answer: "A",
              explainVi: "\"你们那儿下雪了吗？\" (Chỗ các bạn tuyết rơi chưa?) → A: \"下了，雪不大。\" (Rơi rồi, tuyết không lớn)."
            },
            {
              num: 28,
              type: "match",
              text: "老师给你打电话了吗？",
              pinyin: "Lǎoshī gěi nǐ dǎ diànhuà le ma?",
              answer: "D",
              explainVi: "\"老师给你打电话了吗？\" (Thầy/cô giáo đã gọi điện cho bạn chưa?) → D: \"没有，怎么了？\" (Chưa, có chuyện gì thế?)."
            },
            {
              num: 29,
              type: "match",
              text: "睡觉前你想喝点儿什么？",
              pinyin: "Shuìjiào qián nǐ xiǎng hē diǎnr shénme?",
              answer: "C",
              explainVi: "\"睡觉前你想喝点儿什么？\" (Trước khi ngủ bạn muốn uống chút gì?) → C: \"一杯牛奶吧。\" (Một cốc sữa nhé)."
            },
            {
              num: 30,
              type: "match",
              text: "请问，我可以坐在这儿吗？",
              pinyin: "Qǐngwèn, wǒ kěyǐ zuò zài zhèr ma?",
              answer: "B",
              explainVi: "\"请问，我可以坐在这儿吗？\" (Xin hỏi, tôi có thể ngồi ở đây không?) → B: \"坐吧，没人。\" (Ngồi đi, không có ai đâu)."
            }
          ]
        },
        {
          id: "r3",
          title: "第三部分 · Phần 3 (Câu 31–35)",
          type: "match",
          wordBank: [
            { id: "A", text: "去", pinyin: "qù" },
            { id: "B", text: "有点儿", pinyin: "yǒudiǎnr" },
            { id: "C", text: "正在", pinyin: "zhèngzài" },
            { id: "D", text: "叫", pinyin: "jiào" },
            { id: "E", text: "同学", pinyin: "tóngxué" },
            { id: "F", text: "个", pinyin: "gè" }
          ],
          poolOptions: ["A", "B", "C", "D", "E", "F"],
          instruction: "Chọn từ thích hợp (A–F) điền vào chỗ trống ( ).",
          items: [
            {
              num: 31,
              type: "match",
              text: "我早上吃了一 ( ) 苹果。",
              pinyin: "Wǒ zǎoshang chīle yí ( ) píngguǒ.",
              answer: "F",
              explainVi: "\"一个苹果\" (một quả táo): dùng lượng từ 个. Chọn F: 个."
            },
            {
              num: 32,
              type: "match",
              text: "昨天这个时候，我 ( ) 飞机上呢。",
              pinyin: "Zuótiān zhège shíhou, wǒ ( ) fēijī shang ne.",
              answer: "C",
              explainVi: "\"昨天这个时候，我（正在）飞机上呢。\" (Giờ này hôm qua tôi đang ở trên máy bay). Chọn C: 正在 (đang)."
            },
            {
              num: 33,
              type: "match",
              text: "现在 ( ) 热，我们喝口水吧。",
              pinyin: "Xiànzài ( ) rè, wǒmen hē kǒu shuǐ ba.",
              answer: "B",
              explainVi: "Cấu trúc \"有点儿 + tính từ\" (hơi...): \"现在有点儿热\" (Bây giờ hơi nóng). Chọn B: 有点儿."
            },
            {
              num: 34,
              type: "match",
              text: "A: 妈妈，下午我想 ( ) 书店买本书。\nB: 去吧。对了，你有钱吗？",
              pinyin: "A: Māma, xiàwǔ wǒ xiǎng ( ) shūdiàn mǎi běn shū.\nB: Qù ba. Duìle, nǐ yǒu qián ma?",
              dialogue: [
                { speaker: "A", text: "妈妈，下午我想 ( ) 书店买本书。", pinyin: "Māma, xiàwǔ wǒ xiǎng ( ) shūdiàn mǎi běn shū." },
                { speaker: "B", text: "去吧。对了，你有钱吗？", pinyin: "Qù ba. Duìle, nǐ yǒu qián ma?" }
              ],
              answer: "A",
              explainVi: "\"去书店买本书\" (đi hiệu sách mua một quyển sách), B cũng đáp lại \"去吧\". Chọn A: 去."
            },
            {
              num: 35,
              type: "match",
              text: "A: 你们认识很多年了吧？\nB: 对，我们是小学 ( )。",
              pinyin: "A: Nǐmen rènshi hěn duō nián le ba?\nB: Duì, wǒmen shì xiǎoxué ( ).",
              dialogue: [
                { speaker: "A", text: "你们认识很多年了吧？", pinyin: "Nǐmen rènshi hěn duō nián le ba?" },
                { speaker: "B", text: "对，我们是小学 ( )。", pinyin: "Duì, wǒmen shì xiǎoxué ( )." }
              ],
              answer: "E",
              explainVi: "\"小学同学\" (bạn học tiểu học): phù hợp với câu hỏi hai người quen nhau nhiều năm. Chọn E: 同学."
            }
          ]
        },
        {
          id: "r4",
          title: "第四部分 · Phần 4 (Câu 36–40)",
          type: "mcq",
          instruction: "Đọc đoạn ngắn và câu hỏi (★), chọn đáp án đúng (A, B hoặc C).",
          items: [
            {
              num: 36,
              type: "mcq",
              passage: "明天是星期六，我不上班。我们去买衣服吧。",
              passagePinyin: "Míngtiān shì xīngqīliù, wǒ bú shàngbān. Wǒmen qù mǎi yīfu ba.",
              question: "说话人明天要去哪里？",
              questionPinyin: "Shuōhuàrén míngtiān yào qù nǎli?",
              options: [
                { id: "A", text: "公司", pinyin: "gōngsī" },
                { id: "B", text: "饭店", pinyin: "fàndiàn" },
                { id: "C", text: "商店", pinyin: "shāngdiàn" }
              ],
              answer: "C",
              explainVi: "Ngày mai thứ Bảy không đi làm, rủ nhau đi mua quần áo (去买衣服) → đến cửa hàng (C: 商店)."
            },
            {
              num: 37,
              type: "mcq",
              passage: "我爸爸在医院上班，今天很多人去找他看病，他非常忙。",
              passagePinyin: "Wǒ bàba zài yīyuàn shàngbān, jīntiān hěn duō rén qù zhǎo tā kànbìng, tā fēicháng máng.",
              question: "说话人的爸爸做什么工作？",
              questionPinyin: "Shuōhuàrén de bàba zuò shénme gōngzuò?",
              options: [
                { id: "A", text: "医生", pinyin: "yīshēng" },
                { id: "B", text: "老师", pinyin: "lǎoshī" },
                { id: "C", text: "学生", pinyin: "xuésheng" }
              ],
              answer: "A",
              explainVi: "Bố làm ở bệnh viện, nhiều người tìm ông khám bệnh (找他看病) → nghề nghiệp là bác sĩ (A: 医生)."
            },
            {
              num: 38,
              type: "mcq",
              passage: "我昨天晚上没去上课，在家看电视了。",
              passagePinyin: "Wǒ zuótiān wǎnshang méi qù shàngkè, zài jiā kàn diànshì le.",
              question: "说话人昨天晚上在哪儿？",
              questionPinyin: "Shuōhuàrén zuótiān wǎnshang zài nǎr?",
              options: [
                { id: "A", text: "家", pinyin: "jiā" },
                { id: "B", text: "学校", pinyin: "xuéxiào" },
                { id: "C", text: "电影院", pinyin: "diànyǐngyuàn" }
              ],
              answer: "A",
              explainVi: "Tối hôm qua không đi học mà xem tivi ở nhà (在家看电视了) → ở nhà (A: 家)."
            },
            {
              num: 39,
              type: "mcq",
              passage: "我爱去学校后边那家超市，那里卖的东西很便宜。",
              passagePinyin: "Wǒ ài qù xuéxiào hòubian nà jiā chāoshì, nàlǐ mài de dōngxi hěn piányi.",
              question: "那家超市的东西怎么样？",
              questionPinyin: "Nà jiā chāoshì de dōngxi zěnmeyàng?",
              options: [
                { id: "A", text: "不多", pinyin: "bù duō" },
                { id: "B", text: "不贵", pinyin: "bú guì" },
                { id: "C", text: "不好吃", pinyin: "bù hǎochī" }
              ],
              answer: "B",
              explainVi: "Đồ bán ở siêu thị đó rất rẻ (很便宜), đồng nghĩa với không đắt (B: 不贵)."
            },
            {
              num: 40,
              type: "mcq",
              passage: "A: 你好，我要一个鸡蛋和一个包子，多少钱？\nB: 六块五。",
              passagePinyin: "A: Nǐ hǎo, wǒ yào yí gè jīdàn hé yí gè bāozi, duōshao qián?\nB: Liù kuài wǔ.",
              question: "说话人在做什么？",
              questionPinyin: "Shuōhuàrén zài zuò shénme?",
              options: [
                { id: "A", text: "休息", pinyin: "xiūxi" },
                { id: "B", text: "看病", pinyin: "kànbìng" },
                { id: "C", text: "买东西", pinyin: "mǎi dōngxi" }
              ],
              answer: "C",
              explainVi: "A gọi mua một quả trứng và một cái bánh bao rồi hỏi giá tiền → đang mua đồ (C: 买东西)."
            }
          ]
        }
      ]
    }
  ]
};

window.HSK_EXAMS_DATA["hsk1_t3"] = {
  "id": "hsk1_t3",
  "sections": [
    {
      "id": "listening",
      "title": "一、听力 · Nghe hiểu",
      "parts": [
        {
          "id": "l1",
          "title": "第一部分 · Phần 1 (Câu 1–5)",
          "type": "mcq",
          "instruction": "Nghe cụm từ ngắn và chọn bức tranh đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          "items": [
            {
              "num": 1,
              "type": "mcq",
              "img": "assets/exams/hsk1_t3_l1_q1.jpg",
              "options": [
                {
                  "id": "A",
                  "text": "Tranh A"
                },
                {
                  "id": "B",
                  "text": "Tranh B"
                },
                {
                  "id": "C",
                  "text": "Tranh C"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "坐飞机"
                }
              ],
              "explainVi": "坐飞机 (zuò fēijī): đi máy bay. Tranh C vẽ chiếc máy bay (A là ô tô, B là tàu cao tốc)."
            },
            {
              "num": 2,
              "type": "mcq",
              "img": "assets/exams/hsk1_t3_l1_q2.jpg",
              "options": [
                {
                  "id": "A",
                  "text": "Tranh A"
                },
                {
                  "id": "B",
                  "text": "Tranh B"
                },
                {
                  "id": "C",
                  "text": "Tranh C"
                }
              ],
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "不想听"
                }
              ],
              "explainVi": "不想听 (bù xiǎng tīng): không muốn nghe. Tranh A vẽ cô gái đang dùng hai tay bịt tai lại (B che mắt, C ra hiệu im lặng)."
            },
            {
              "num": 3,
              "type": "mcq",
              "img": "assets/exams/hsk1_t3_l1_q3.jpg",
              "options": [
                {
                  "id": "A",
                  "text": "Tranh A"
                },
                {
                  "id": "B",
                  "text": "Tranh B"
                },
                {
                  "id": "C",
                  "text": "Tranh C"
                }
              ],
              "answer": "B",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "在椅子上"
                }
              ],
              "explainVi": "在椅子上 (zài yǐzi shàng): ở trên ghế. Tranh B vẽ chú chó ngồi trên ghế (khác với tranh C là ở dưới ghế)."
            },
            {
              "num": 4,
              "type": "mcq",
              "img": "assets/exams/hsk1_t3_l1_q4.jpg",
              "options": [
                {
                  "id": "A",
                  "text": "Tranh A"
                },
                {
                  "id": "B",
                  "text": "Tranh B"
                },
                {
                  "id": "C",
                  "text": "Tranh C"
                }
              ],
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "一杯茶"
                }
              ],
              "explainVi": "一杯茶 (yì bēi chá): một cốc trà. Tranh A vẽ cốc trà (B là cà phê, C là nước cam)."
            },
            {
              "num": 5,
              "type": "mcq",
              "img": "assets/exams/hsk1_t3_l1_q5.jpg",
              "options": [
                {
                  "id": "A",
                  "text": "Tranh A"
                },
                {
                  "id": "B",
                  "text": "Tranh B"
                },
                {
                  "id": "C",
                  "text": "Tranh C"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "很高兴"
                }
              ],
              "explainVi": "很高兴 (hěn gāoxìng): rất vui vẻ. Tranh C vẽ cô gái đang cười rất vui (A ngạc nhiên, B đang khóc)."
            }
          ]
        },
        {
          "id": "l2",
          "title": "第二部分 · Phần 2 (Câu 6–10)",
          "type": "mcq",
          "instruction": "Nghe câu hỏi và chọn câu trả lời đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          "items": [
            {
              "num": 6,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "星期四",
                  "pinyin": "xīngqīsì"
                },
                {
                  "id": "B",
                  "text": "三块钱",
                  "pinyin": "sān kuài qián"
                },
                {
                  "id": "C",
                  "text": "五口人",
                  "pinyin": "wǔ kǒu rén"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "你家有几口人？"
                }
              ],
              "explainVi": "Câu hỏi: \"你家有几口人？\" (Nhà bạn có mấy người?). Đáp án phù hợp chỉ số người trong gia đình là C: 五口人 (5 người)."
            },
            {
              "num": 7,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "前边",
                  "pinyin": "qiánbian"
                },
                {
                  "id": "B",
                  "text": "做饭",
                  "pinyin": "zuò fàn"
                },
                {
                  "id": "C",
                  "text": "不客气",
                  "pinyin": "bú kèqi"
                }
              ],
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "你坐哪儿？"
                }
              ],
              "explainVi": "Câu hỏi: \"你坐哪儿？\" (Bạn ngồi chỗ nào?). Đáp án chỉ vị trí là A: 前边 (phía trước)."
            },
            {
              "num": 8,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "不会",
                  "pinyin": "bú huì"
                },
                {
                  "id": "B",
                  "text": "写字",
                  "pinyin": "xiě zì"
                },
                {
                  "id": "C",
                  "text": "昨天晚上",
                  "pinyin": "zuótiān wǎnshang"
                }
              ],
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "你会开车吗？"
                }
              ],
              "explainVi": "Câu hỏi: \"你会开车吗？\" (Bạn biết lái xe không?). Đáp án phù hợp cho câu hỏi 会...吗 là A: 不会 (Không biết)."
            },
            {
              "num": 9,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "好玩儿",
                  "pinyin": "hǎowánr"
                },
                {
                  "id": "B",
                  "text": "玩电脑",
                  "pinyin": "wán diànnǎo"
                },
                {
                  "id": "C",
                  "text": "上大学了",
                  "pinyin": "shàng dàxué le"
                }
              ],
              "answer": "B",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "儿子在做什么呢？"
                }
              ],
              "explainVi": "Câu hỏi: \"儿子在做什么呢？\" (Con trai đang làm gì thế?). Đáp án chỉ hành động đang diễn ra là B: 玩电脑 (chơi máy tính)."
            },
            {
              "num": 10,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "汉语课",
                  "pinyin": "Hànyǔ kè"
                },
                {
                  "id": "B",
                  "text": "男学生",
                  "pinyin": "nán xuéshēng"
                },
                {
                  "id": "C",
                  "text": "我也不认识",
                  "pinyin": "wǒ yě bú rènshi"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "这个汉字怎么读？"
                }
              ],
              "explainVi": "Câu hỏi: \"这个汉字怎么读？\" (Chữ Hán này đọc thế nào?). Đáp án phù hợp là C: 我也不认识 (Tôi cũng không biết/không nhận ra chữ này)."
            }
          ]
        },
        {
          "id": "l3",
          "title": "第三部分 · Phần 3 (Câu 11–15)",
          "type": "match",
          "sharedImage": "assets/exams/hsk1_t3_l3_pool.jpg",
          "poolOptions": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
          ],
          "instruction": "Nghe hội thoại và chọn bức tranh tương ứng (A–F). Mỗi câu nghe 2 lần.",
          "items": [
            {
              "num": 11,
              "type": "match",
              "answer": "E",
              "audioLines": [
                {
                  "speaker": "男",
                  "text": "这家超市的东西很便宜。"
                },
                {
                  "speaker": "女",
                  "text": "对，东西也很多。"
                }
              ],
              "explainVi": "Nam nói đồ ở siêu thị này rất rẻ (这家超市的东西很便宜), Nữ đồng tình đồ cũng rất nhiều. Khớp tranh E (đôi nam nữ đẩy xe mua hàng trong siêu thị)."
            },
            {
              "num": 12,
              "type": "match",
              "answer": "F",
              "audioLines": [
                {
                  "speaker": "女",
                  "text": "七点了，起床吧。"
                },
                {
                  "speaker": "男",
                  "text": "我还想睡呢，我们今天不上课。"
                }
              ],
              "explainVi": "Nữ gọi dậy vì đã 7 giờ (七点了，起床吧), Nam nói vẫn muốn ngủ vì hôm nay không đi học. Khớp tranh F (chàng trai đang ngủ trên giường cạnh đồng hồ báo thức 7 giờ)."
            },
            {
              "num": 13,
              "type": "match",
              "answer": "B",
              "audioLines": [
                {
                  "speaker": "男",
                  "text": "你喜欢吗？"
                },
                {
                  "speaker": "女",
                  "text": "喜欢，谢谢！"
                }
              ],
              "explainVi": "Nam hỏi \"你喜欢吗？\" (Em có thích không?), Nữ đáp \"喜欢，谢谢！\" (Thích ạ, cảm ơn!). Khớp tranh B (chàng trai tặng hộp quà cho cô gái)."
            },
            {
              "num": 14,
              "type": "match",
              "answer": "D",
              "audioLines": [
                {
                  "speaker": "女",
                  "text": "看，这里有一只猫。"
                },
                {
                  "speaker": "男",
                  "text": "我看见了，它真小。"
                }
              ],
              "explainVi": "Nữ chỉ \"这里有一只猫\" (Ở đây có một con mèo), Nam đáp thấy rồi, nó nhỏ thật. Khớp tranh D (chú mèo con)."
            },
            {
              "num": 15,
              "type": "match",
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "男",
                  "text": "老师，我有一个问题。"
                },
                {
                  "speaker": "女",
                  "text": "好的，你请说。"
                }
              ],
              "explainVi": "Nam nói \"老师，我有一个问题。\" (Thưa cô, em có một câu hỏi), Nữ đáp \"好的，你请说。\" (Được, mời em nói). Khớp tranh A (học sinh giơ tay phát biểu trong lớp)."
            }
          ]
        },
        {
          "id": "l4",
          "title": "第四部分 · Phần 4 (Câu 16–20)",
          "type": "mcq",
          "instruction": "Nghe câu trần thuật và câu hỏi, chọn đáp án đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          "items": [
            {
              "num": 16,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "病了",
                  "pinyin": "bìng le"
                },
                {
                  "id": "B",
                  "text": "没来上学",
                  "pinyin": "méi lái shàngxué"
                },
                {
                  "id": "C",
                  "text": "不想睡觉",
                  "pinyin": "bù xiǎng shuìjiào"
                }
              ],
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "小张生病了，今天没来公司。"
                },
                {
                  "speaker": "问",
                  "text": "小张怎么了？"
                }
              ],
              "explainVi": "Bài nghe nói: \"小张生病了，今天没来公司。\" (Tiểu Trương bị ốm rồi, hôm nay không đến công ty; lưu ý đáp án B gây nhiễu là \"没来上学\" - đi học). Câu hỏi: Tiểu Trương làm sao vậy? → A: 病了 (Bị ốm rồi)."
            },
            {
              "num": 17,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "卖车",
                  "pinyin": "mài chē"
                },
                {
                  "id": "B",
                  "text": "打电话",
                  "pinyin": "dǎ diànhuà"
                },
                {
                  "id": "C",
                  "text": "找手机",
                  "pinyin": "zhǎo shǒujī"
                }
              ],
              "answer": "B",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "喂，您好，是王月女士吗？"
                },
                {
                  "speaker": "问",
                  "text": "说话人正在做什么？"
                }
              ],
              "explainVi": "Người nói mở đầu bằng \"喂，您好，是王月女士吗？\" (Alo, xin chào, có phải bà Vương Nguyệt không?) → đang gọi điện thoại (B: 打电话)."
            },
            {
              "num": 18,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "很新",
                  "pinyin": "hěn xīn"
                },
                {
                  "id": "B",
                  "text": "太贵了",
                  "pinyin": "tài guì le"
                },
                {
                  "id": "C",
                  "text": "不好看",
                  "pinyin": "bù hǎokàn"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "这件衣服不好看。"
                },
                {
                  "speaker": "问",
                  "text": "那件衣服怎么样？"
                }
              ],
              "explainVi": "Bài nghe nói rõ: \"这件衣服不好看。\" (Bộ quần áo này không đẹp). Đáp án đúng: C (不好看)."
            },
            {
              "num": 19,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "学校里边",
                  "pinyin": "xuéxiào lǐbian"
                },
                {
                  "id": "B",
                  "text": "医院后边",
                  "pinyin": "yīyuàn hòubian"
                },
                {
                  "id": "C",
                  "text": "超市后面",
                  "pinyin": "chāoshì hòumiàn"
                }
              ],
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "那家饺子店在学校里边。"
                },
                {
                  "speaker": "问",
                  "text": "那家店在哪儿？"
                }
              ],
              "explainVi": "Bài nghe nói quán sủi cảo đó ở bên trong trường học (在学校里边). Đáp án đúng: A (学校里边)."
            },
            {
              "num": 20,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "一个月",
                  "pinyin": "yí gè yuè"
                },
                {
                  "id": "B",
                  "text": "三个月",
                  "pinyin": "sān gè yuè"
                },
                {
                  "id": "C",
                  "text": "六个月",
                  "pinyin": "liù gè yuè"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "哥哥去中国学习半年了，我很想他。"
                },
                {
                  "speaker": "问",
                  "text": "哥哥去中国几个月了？"
                }
              ],
              "explainVi": "Bài nghe nói anh trai sang Trung Quốc học được nửa năm rồi (半年 = 6 tháng). Đáp án đúng: C (六个月)."
            }
          ]
        }
      ]
    },
    {
      "id": "reading",
      "title": "二、阅读 · Đọc hiểu",
      "parts": [
        {
          "id": "r1",
          "title": "第一部分 · Phần 1 (Câu 21–25)",
          "type": "match",
          "sharedImage": "assets/exams/hsk1_t3_r1_pool.jpg",
          "poolOptions": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
          ],
          "instruction": "Đọc câu và chọn bức tranh phù hợp (A–F).",
          "items": [
            {
              "num": 21,
              "type": "match",
              "text": "王先生，再见。",
              "pinyin": "Wáng xiānsheng, zàijiàn.",
              "answer": "F",
              "explainVi": "\"王先生，再见。\" (Chào tạm biệt ông Vương). Khớp tranh F (người đàn ông mặc vest đang vẫy tay chào tạm biệt)."
            },
            {
              "num": 22,
              "type": "match",
              "text": "弟弟很爱唱歌。",
              "pinyin": "Dìdi hěn ài chàng gē.",
              "answer": "A",
              "explainVi": "\"弟弟很爱唱歌。\" (Em trai rất thích hát). Khớp tranh A (chàng trai đang cầm đàn hát trước micro)."
            },
            {
              "num": 23,
              "type": "match",
              "text": "早饭吃鸡蛋和牛奶，怎么样？",
              "pinyin": "Zǎofàn chī jīdàn hé niúnǎi, zěnmeyàng?",
              "answer": "D",
              "explainVi": "\"早饭吃鸡蛋和牛奶，怎么样？\" (Bữa sáng ăn trứng gà và uống sữa bò, thế nào?). Khớp tranh D (cốc sữa và ba quả trứng)."
            },
            {
              "num": 24,
              "type": "match",
              "text": "今天是妹妹上小学的第一天。",
              "pinyin": "Jīntiān shì mèimei shàng xiǎoxué de dì-yī tiān.",
              "answer": "B",
              "explainVi": "\"今天是妹妹上小学的第一天。\" (Hôm nay là ngày đầu tiên em gái đi học tiểu học). Khớp tranh B (bé gái đeo cặp sách chuẩn bị đi học)."
            },
            {
              "num": 25,
              "type": "match",
              "text": "早上下雨了，有点儿冷。",
              "pinyin": "Zǎoshang xià yǔ le, yǒudiǎnr lěng.",
              "answer": "C",
              "explainVi": "\"早上下雨了，有点儿冷。\" (Buổi sáng trời mưa rồi, hơi lạnh một chút). Khớp tranh C (cô gái che ô dưới trời mưa và co người vì lạnh)."
            }
          ]
        },
        {
          "id": "r2",
          "title": "第二部分 · Phần 2 (Câu 26–30)",
          "type": "match",
          "wordBank": [
            {
              "id": "A",
              "text": "2500元。",
              "pinyin": "2500 yuán."
            },
            {
              "id": "B",
              "text": "坐出租车。",
              "pinyin": "Zuò chūzūchē."
            },
            {
              "id": "C",
              "text": "十岁了。",
              "pinyin": "Shí suì le."
            },
            {
              "id": "D",
              "text": "我女朋友。",
              "pinyin": "Wǒ nǚpéngyou."
            },
            {
              "id": "E",
              "text": "没关系。",
              "pinyin": "Méi guānxi."
            },
            {
              "id": "F",
              "text": "好的，谢谢！",
              "pinyin": "Hǎo de, xièxie!"
            }
          ],
          "poolOptions": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
          ],
          "instruction": "Đọc vế trái (26–30) và ghép với câu đáp lại phù hợp (A–F).",
          "items": [
            {
              "num": 26,
              "type": "match",
              "text": "她是谁？",
              "pinyin": "Tā shì shéi?",
              "answer": "D",
              "explainVi": "\"她是谁？\" (Cô ấy là ai?) → D: \"我女朋友。\" (Bạn gái tôi)."
            },
            {
              "num": 27,
              "type": "match",
              "text": "对不起。",
              "pinyin": "Duìbuqǐ.",
              "answer": "E",
              "explainVi": "\"对不起。\" (Xin lỗi) → E: \"没关系。\" (Không sao đâu)."
            },
            {
              "num": 28,
              "type": "match",
              "text": "你女儿多大了？",
              "pinyin": "Nǐ nǚ'ér duō dà le?",
              "answer": "C",
              "explainVi": "\"你女儿多大了？\" (Con gái bạn mấy tuổi rồi?) → C: \"十岁了。\" (10 tuổi rồi)."
            },
            {
              "num": 29,
              "type": "match",
              "text": "你怎么回学校？",
              "pinyin": "Nǐ zěnme huí xuéxiào?",
              "answer": "B",
              "explainVi": "\"你怎么回学校？\" (Bạn về trường bằng cách nào?) → B: \"坐出租车。\" (Đi taxi)."
            },
            {
              "num": 30,
              "type": "match",
              "text": "请问，这个电视多少钱？",
              "pinyin": "Qǐngwèn, zhège diànshì duōshao qián?",
              "answer": "A",
              "explainVi": "\"请问，这个电视多少钱？\" (Xin hỏi, chiếc tivi này bao nhiêu tiền?) → A: \"2500元。\" (2500 tệ)."
            }
          ]
        },
        {
          "id": "r3",
          "title": "第三部分 · Phần 3 (Câu 31–35)",
          "type": "match",
          "wordBank": [
            {
              "id": "A",
              "text": "上午",
              "pinyin": "shàngwǔ"
            },
            {
              "id": "B",
              "text": "漂亮",
              "pinyin": "piàoliang"
            },
            {
              "id": "C",
              "text": "休息",
              "pinyin": "xiūxi"
            },
            {
              "id": "D",
              "text": "叫",
              "pinyin": "jiào"
            },
            {
              "id": "E",
              "text": "事",
              "pinyin": "shì"
            },
            {
              "id": "F",
              "text": "很",
              "pinyin": "hěn"
            }
          ],
          "poolOptions": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
          ],
          "instruction": "Chọn từ thích hợp (A–F) điền vào chỗ trống ( ).",
          "items": [
            {
              "num": 31,
              "type": "match",
              "text": "今天书店里有 ( ) 多小朋友。",
              "pinyin": "Jīntiān shūdiàn li yǒu ( ) duō xiǎopéngyǒu.",
              "answer": "F",
              "explainVi": "\"很多小朋友\" (rất nhiều bạn nhỏ): dùng phó từ mức độ 很 đứng trước 多. Chọn F: 很."
            },
            {
              "num": 32,
              "type": "match",
              "text": "他们 ( ) 学了中文。",
              "pinyin": "Tāmen ( ) xuéle Zhōngwén.",
              "answer": "A",
              "explainVi": "\"他们上午学了中文。\" (Buổi sáng họ đã học tiếng Trung): danh từ chỉ thời gian 上午 đứng sau chủ ngữ làm trạng ngữ. Chọn A: 上午."
            },
            {
              "num": 33,
              "type": "match",
              "text": "我觉得第二个杯子 ( )，买那个吧。",
              "pinyin": "Wǒ juéde dì-èr gè bēizi ( ), mǎi nàge ba.",
              "answer": "B",
              "explainVi": "\"我觉得第二个杯子漂亮，买那个吧。\" (Tôi thấy cái cốc thứ hai đẹp, mua cái đó đi). Chọn B: 漂亮 (đẹp)."
            },
            {
              "num": 34,
              "type": "match",
              "text": "下课，同学们 ( ) 一下。",
              "pinyin": "Xiàkè, tóngxuémen ( ) yíxià.",
              "answer": "C",
              "explainVi": "\"休息一下\" (nghỉ ngơi một chút): tan học các bạn học sinh nghỉ ngơi một lát. Chọn C: 休息."
            },
            {
              "num": 35,
              "type": "match",
              "text": "A: 你说什么？我没听见。\nB: 我说，我明天白天有 ( )，不能来了。",
              "pinyin": "A: Nǐ shuō shénme? Wǒ méi tīngjiàn.\nB: Wǒ shuō, wǒ míngtiān báitiān yǒu ( ), bù néng lái le.",
              "dialogue": [
                {
                  "speaker": "A",
                  "text": "你说什么？我没听见。",
                  "pinyin": "Nǐ shuō shénme? Wǒ méi tīngjiàn."
                },
                {
                  "speaker": "B",
                  "text": "我说，我明天白天有 ( )，不能来了。",
                  "pinyin": "Wǒ shuō, wǒ míngtiān báitiān yǒu ( ), bù néng lái le."
                }
              ],
              "answer": "E",
              "explainVi": "\"有事\" (có việc): \"我明天白天有事，不能来了。\" (Ban ngày mai tôi có việc, không thể đến được rồi). Chọn E: 事."
            }
          ]
        },
        {
          "id": "r4",
          "title": "第四部分 · Phần 4 (Câu 36–40)",
          "type": "mcq",
          "instruction": "Đọc đoạn ngắn và câu hỏi (★), chọn đáp án đúng (A, B hoặc C).",
          "items": [
            {
              "num": 36,
              "type": "mcq",
              "passage": "它叫多多，是我的好朋友，也是我的家人。",
              "passagePinyin": "Tā jiào Duōduo, shì wǒ de hǎopéngyou, yě shì wǒ de jiārén.",
              "question": "“多多”是：",
              "questionPinyin": "“Duōduo” shì:",
              "options": [
                {
                  "id": "A",
                  "text": "小学生",
                  "pinyin": "xiǎoxuéshēng"
                },
                {
                  "id": "B",
                  "text": "他的家人",
                  "pinyin": "tā de jiārén"
                },
                {
                  "id": "C",
                  "text": "他男朋友",
                  "pinyin": "tā nánpéngyou"
                }
              ],
              "answer": "B",
              "explainVi": "Đoạn văn viết: \"也是我的家人\" (cũng là người nhà của tôi) → đáp án đúng là B: 他的家人."
            },
            {
              "num": 37,
              "type": "mcq",
              "passage": "我星期天不上班，要和孩子去看电影。",
              "passagePinyin": "Wǒ xīngqītiān bú shàngbān, yào hé háizi qù kàn diànyǐng.",
              "question": "他星期天要：",
              "questionPinyin": "Tā xīngqītiān yào:",
              "options": [
                {
                  "id": "A",
                  "text": "上班",
                  "pinyin": "shàngbān"
                },
                {
                  "id": "B",
                  "text": "看电影",
                  "pinyin": "kàn diànyǐng"
                },
                {
                  "id": "C",
                  "text": "见同学",
                  "pinyin": "jiàn tóngxué"
                }
              ],
              "answer": "B",
              "explainVi": "Đoạn văn nói Chủ nhật không đi làm, sẽ cùng con đi xem phim (要和孩子去看电影) → đáp án đúng là B: 看电影."
            },
            {
              "num": 38,
              "type": "mcq",
              "passage": "妈妈中午做了面条儿，大家都觉得好吃。",
              "passagePinyin": "Māma zhōngwǔ zuòle miàntiáor, dàjiā dōu juéde hǎochī.",
              "question": "大家觉得什么好吃？",
              "questionPinyin": "Dàjiā juéde shénme hǎochī?",
              "options": [
                {
                  "id": "A",
                  "text": "包子",
                  "pinyin": "bāozi"
                },
                {
                  "id": "B",
                  "text": "面包",
                  "pinyin": "miànbāo"
                },
                {
                  "id": "C",
                  "text": "面条儿",
                  "pinyin": "miàntiáor"
                }
              ],
              "answer": "C",
              "explainVi": "Mẹ nấu mì sợi vào buổi trưa (做了面条儿), mọi người đều thấy ngon → đáp án đúng là C: 面条儿."
            },
            {
              "num": 39,
              "type": "mcq",
              "passage": "八点太早了，我们九点半见吧。",
              "passagePinyin": "Bā diǎn tài zǎo le, wǒmen jiǔ diǎn bàn jiàn ba.",
              "question": "他想几点见？",
              "questionPinyin": "Tā xiǎng jǐ diǎn jiàn?",
              "options": [
                {
                  "id": "A",
                  "text": "8:00",
                  "pinyin": ""
                },
                {
                  "id": "B",
                  "text": "9:00",
                  "pinyin": ""
                },
                {
                  "id": "C",
                  "text": "9:30",
                  "pinyin": ""
                }
              ],
              "answer": "C",
              "explainVi": "Người nói thấy 8 giờ sớm quá, đề nghị gặp nhau lúc 9 giờ rưỡi (九点半 = 9:30) → đáp án đúng là C: 9:30."
            },
            {
              "num": 40,
              "type": "mcq",
              "passage": "我姐姐是医生，她工作很忙。",
              "passagePinyin": "Wǒ jiějie shì yīshēng, tā gōngzuò hěn máng.",
              "question": "姐姐：",
              "questionPinyin": "Jiějie:",
              "options": [
                {
                  "id": "A",
                  "text": "工作忙",
                  "pinyin": "gōngzuò máng"
                },
                {
                  "id": "B",
                  "text": "还在读书",
                  "pinyin": "hái zài dúshū"
                },
                {
                  "id": "C",
                  "text": "到国外了",
                  "pinyin": "dào guówài le"
                }
              ],
              "answer": "A",
              "explainVi": "Đoạn văn nói chị gái là bác sĩ, công việc rất bận (工作很忙) → đáp án đúng là A: 工作忙."
            }
          ]
        }
      ]
    }
  ]
};

window.HSK_EXAMS_DATA["hsk1_t4"] = {
  "id": "hsk1_t4",
  "sections": [
    {
      "id": "listening",
      "title": "一、听力 · Nghe hiểu",
      "parts": [
        {
          "id": "l1",
          "title": "第一部分 · Phần 1 (Câu 1–5)",
          "type": "mcq",
          "instruction": "Nghe cụm từ ngắn và chọn bức tranh đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          "items": [
            {
              "num": 1,
              "type": "mcq",
              "img": "assets/exams/hsk1_t4_l1_q1.jpg",
              "options": [
                {
                  "id": "A",
                  "text": "Tranh A"
                },
                {
                  "id": "B",
                  "text": "Tranh B"
                },
                {
                  "id": "C",
                  "text": "Tranh C"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "一些饺子"
                }
              ],
              "explainVi": "一些饺子 (yìxiē jiǎozi): một ít sủi cảo. Tranh C vẽ đĩa sủi cảo."
            },
            {
              "num": 2,
              "type": "mcq",
              "img": "assets/exams/hsk1_t4_l1_q2.jpg",
              "options": [
                {
                  "id": "A",
                  "text": "Tranh A"
                },
                {
                  "id": "B",
                  "text": "Tranh B"
                },
                {
                  "id": "C",
                  "text": "Tranh C"
                }
              ],
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "看电视"
                }
              ],
              "explainVi": "看电视 (kàn diànshì): xem ti vi. Tranh A vẽ hai bố con đang ngồi xem trận bóng trên ti vi."
            },
            {
              "num": 3,
              "type": "mcq",
              "img": "assets/exams/hsk1_t4_l1_q3.jpg",
              "options": [
                {
                  "id": "A",
                  "text": "Tranh A"
                },
                {
                  "id": "B",
                  "text": "Tranh B"
                },
                {
                  "id": "C",
                  "text": "Tranh C"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "在书店"
                }
              ],
              "explainVi": "在书店 (zài shūdiàn): ở hiệu sách. Tranh C vẽ hai người đứng chọn và đọc sách trước giá sách ở hiệu sách."
            },
            {
              "num": 4,
              "type": "mcq",
              "img": "assets/exams/hsk1_t4_l1_q4.jpg",
              "options": [
                {
                  "id": "A",
                  "text": "Tranh A"
                },
                {
                  "id": "B",
                  "text": "Tranh B"
                },
                {
                  "id": "C",
                  "text": "Tranh C"
                }
              ],
              "answer": "B",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "八点零五分"
                }
              ],
              "explainVi": "八点零五分 (bā diǎn líng wǔ fēn): 8 giờ 05 phút. Tranh B hiển thị đồng hồ 08:05."
            },
            {
              "num": 5,
              "type": "mcq",
              "img": "assets/exams/hsk1_t4_l1_q5.jpg",
              "options": [
                {
                  "id": "A",
                  "text": "Tranh A"
                },
                {
                  "id": "B",
                  "text": "Tranh B"
                },
                {
                  "id": "C",
                  "text": "Tranh C"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "哥哥和妹妹"
                }
              ],
              "explainVi": "哥哥和妹妹 (gēge hé mèimei): anh trai và em gái. Tranh C vẽ anh trai và cô em gái nhỏ giơ tay chào."
            }
          ]
        },
        {
          "id": "l2",
          "title": "第二部分 · Phần 2 (Câu 6–10)",
          "type": "mcq",
          "instruction": "Nghe câu hỏi và chọn câu trả lời đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          "items": [
            {
              "num": 6,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "哪里",
                  "pinyin": "nǎlǐ"
                },
                {
                  "id": "B",
                  "text": "打电话",
                  "pinyin": "dǎ diànhuà"
                },
                {
                  "id": "C",
                  "text": "做饭好吃",
                  "pinyin": "zuò fàn hǎochī"
                }
              ],
              "answer": "B",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "爸爸在做什么呢？"
                }
              ],
              "explainVi": "Câu hỏi: “爸爸在做什么呢？” (Bố đang làm gì thế?) → Trả lời hoạt động: B (打电话 — gọi điện thoại)."
            },
            {
              "num": 7,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "白天",
                  "pinyin": "báitiān"
                },
                {
                  "id": "B",
                  "text": "生病了",
                  "pinyin": "shēngbìng le"
                },
                {
                  "id": "C",
                  "text": "水果店",
                  "pinyin": "shuǐguǒdiàn"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "你下午要去哪儿？"
                }
              ],
              "explainVi": "Câu hỏi: “你下午要去哪儿？” (Chiều nay bạn định đi đâu?) → Trả lời địa điểm: C (水果店 — cửa hàng hoa quả)."
            },
            {
              "num": 8,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "八元",
                  "pinyin": "bā yuán"
                },
                {
                  "id": "B",
                  "text": "不是",
                  "pinyin": "bú shì"
                },
                {
                  "id": "C",
                  "text": "便宜",
                  "pinyin": "piányi"
                }
              ],
              "answer": "B",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "那件衣服是你的吗？"
                }
              ],
              "explainVi": "Câu hỏi: “那件衣服是你的吗？” (Bộ quần áo kia là của bạn à?) → Trả lời khẳng/phủ định: B (不是 — không phải)."
            },
            {
              "num": 9,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "去年",
                  "pinyin": "qùnián"
                },
                {
                  "id": "B",
                  "text": "很漂亮",
                  "pinyin": "hěn piàoliang"
                },
                {
                  "id": "C",
                  "text": "我弟弟",
                  "pinyin": "wǒ dìdi"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "谁会说汉语？"
                }
              ],
              "explainVi": "Câu hỏi: “谁会说汉语？” (Ai biết nói tiếng Hán?) → Trả lời chỉ người: C (我弟弟 — em trai tôi)."
            },
            {
              "num": 10,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "没有",
                  "pinyin": "méiyǒu"
                },
                {
                  "id": "B",
                  "text": "再见",
                  "pinyin": "zàijiàn"
                },
                {
                  "id": "C",
                  "text": "不要",
                  "pinyin": "búyào"
                }
              ],
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "有人叫你，你听见了吗？"
                }
              ],
              "explainVi": "Câu hỏi: “有人叫你，你听见了吗？” (Có người gọi bạn kìa, bạn nghe thấy không?) → Trả lời trải nghiệm đã nghe thấy chưa: A (没有 — không / chưa nghe thấy)."
            }
          ]
        },
        {
          "id": "l3",
          "title": "第三部分 · Phần 3 (Câu 11–15)",
          "type": "match",
          "sharedImage": "assets/exams/hsk1_t4_l3_pool.jpg",
          "poolOptions": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
          ],
          "instruction": "Nghe hội thoại và chọn bức tranh tương ứng (A–F). Mỗi câu nghe 2 lần.",
          "items": [
            {
              "num": 11,
              "type": "match",
              "answer": "B",
              "audioLines": [
                {
                  "speaker": "男",
                  "text": "椅子一百元一个。"
                },
                {
                  "speaker": "女",
                  "text": "我要这两个。"
                }
              ],
              "explainVi": "Nam: Ghế 100 tệ một chiếc. — Nữ: Tôi lấy hai chiếc này. → Khớp tranh B (hai chiếc ghế)."
            },
            {
              "num": 12,
              "type": "match",
              "answer": "D",
              "audioLines": [
                {
                  "speaker": "女",
                  "text": "你下午去哪儿了？"
                },
                {
                  "speaker": "男",
                  "text": "我去电影院看电影了。"
                }
              ],
              "explainVi": "Nữ hỏi chiều bạn đi đâu, Nam đáp đi rạp xem phim (去电影院看电影了). → Khớp tranh D (rạp chiếu phim)."
            },
            {
              "num": 13,
              "type": "match",
              "answer": "E",
              "audioLines": [
                {
                  "speaker": "男",
                  "text": "这几天太热了！"
                },
                {
                  "speaker": "女",
                  "text": "我也觉得是。"
                }
              ],
              "explainVi": "Nam than mấy hôm nay nóng quá (太热了), Nữ đồng tình. → Khớp tranh E (người phụ nữ lau mồ hôi bên chiếc quạt)."
            },
            {
              "num": 14,
              "type": "match",
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "女",
                  "text": "喂，你晚上几点回家？"
                },
                {
                  "speaker": "男",
                  "text": "不知道呢，今天病人多。"
                }
              ],
              "explainVi": "Nữ gọi điện hỏi mấy giờ về, Nam nói chưa biết vì hôm nay nhiều bệnh nhân (病人多). → Khớp tranh A (bác sĩ mặc áo blouse trắng đang nghe điện thoại)."
            },
            {
              "num": 15,
              "type": "match",
              "answer": "F",
              "audioLines": [
                {
                  "speaker": "男",
                  "text": "孩子睡了。"
                },
                {
                  "speaker": "女",
                  "text": "我们也休息吧。"
                }
              ],
              "explainVi": "Nam bảo con ngủ rồi, Nữ nói hai vợ chồng cũng nghỉ ngơi thôi (休息吧). → Khớp tranh F (cô gái nằm ngủ trên sofa)."
            }
          ]
        },
        {
          "id": "l4",
          "title": "第四部分 · Phần 4 (Câu 16–20)",
          "type": "mcq",
          "instruction": "Nghe một câu trần thuật và câu hỏi, chọn đáp án đúng (A, B hoặc C). Mỗi câu nghe 2 lần.",
          "items": [
            {
              "num": 16,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "60岁",
                  "pinyin": "liùshí suì"
                },
                {
                  "id": "B",
                  "text": "60多岁",
                  "pinyin": "liùshí duō suì"
                },
                {
                  "id": "C",
                  "text": "70岁",
                  "pinyin": "qīshí suì"
                }
              ],
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "他是我的大学老师，今年六十岁了。"
                },
                {
                  "speaker": "问",
                  "text": "说话人的老师今年多大了？"
                }
              ],
              "explainVi": "Câu nghe nói thầy giáo đại học năm nay đúng 60 tuổi (今年六十岁了) → đáp án A (60岁)."
            },
            {
              "num": 17,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "电脑",
                  "pinyin": "diànnǎo"
                },
                {
                  "id": "B",
                  "text": "杯子",
                  "pinyin": "bēizi"
                },
                {
                  "id": "C",
                  "text": "手机",
                  "pinyin": "shǒujī"
                }
              ],
              "answer": "C",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "我非常喜欢昨天买的新手机。"
                },
                {
                  "speaker": "问",
                  "text": "说话人买了什么？"
                }
              ],
              "explainVi": "Người nói rất thích chiếc điện thoại mới mua hôm qua (昨天买的新手机) → đáp án C (手机)."
            },
            {
              "num": 18,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "女儿",
                  "pinyin": "nǚ'ér"
                },
                {
                  "id": "B",
                  "text": "妹妹",
                  "pinyin": "mèimei"
                },
                {
                  "id": "C",
                  "text": "高女士",
                  "pinyin": "Gāo nǚshì"
                }
              ],
              "answer": "A",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "女儿明天没有课，她很高兴。"
                },
                {
                  "speaker": "问",
                  "text": "谁明天不上课？"
                }
              ],
              "explainVi": "Con gái ngày mai không có tiết học (女儿明天没有课) → đáp án A (女儿)."
            },
            {
              "num": 19,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "包子",
                  "pinyin": "bāozi"
                },
                {
                  "id": "B",
                  "text": "面包",
                  "pinyin": "miànbāo"
                },
                {
                  "id": "C",
                  "text": "面条儿",
                  "pinyin": "miàntiáor"
                }
              ],
              "answer": "B",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "我想学做面包。"
                },
                {
                  "speaker": "问",
                  "text": "说话人想学做什么？"
                }
              ],
              "explainVi": "Người nói muốn học làm bánh mì (学做面包) → đáp án B (面包)."
            },
            {
              "num": 20,
              "type": "mcq",
              "options": [
                {
                  "id": "A",
                  "text": "早上",
                  "pinyin": "zǎoshang"
                },
                {
                  "id": "B",
                  "text": "中午",
                  "pinyin": "zhōngwǔ"
                },
                {
                  "id": "C",
                  "text": "星期天",
                  "pinyin": "Xīngqītiān"
                }
              ],
              "answer": "B",
              "audioLines": [
                {
                  "speaker": "",
                  "text": "我现在太忙了，你中午再来找我吧。"
                },
                {
                  "speaker": "问",
                  "text": "什么时间可以找说话人？"
                }
              ],
              "explainVi": "Người nói bảo bây giờ quá bận, trưa hãy quay lại tìm (你中午再来找我吧) → đáp án B (中午)."
            }
          ]
        }
      ]
    },
    {
      "id": "reading",
      "title": "二、阅读 · Đọc hiểu",
      "parts": [
        {
          "id": "r1",
          "title": "第一部分 · Phần 1 (Câu 21–25)",
          "type": "match",
          "sharedImage": "assets/exams/hsk1_t4_r1_pool.jpg",
          "poolOptions": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
          ],
          "instruction": "Đọc câu và chọn bức tranh phù hợp (A–F).",
          "items": [
            {
              "num": 21,
              "type": "match",
              "text": "王先生是医生。",
              "pinyin": "Wáng xiānsheng shì yīshēng.",
              "answer": "B",
              "explainVi": "“王先生是医生。” (Ông Vương là bác sĩ.) → Khớp tranh B (bác sĩ đeo ống nghe)."
            },
            {
              "num": 22,
              "type": "match",
              "text": "姐姐上午去超市买了菜。",
              "pinyin": "Jiějie shàngwǔ qù chāoshì mǎile cài.",
              "answer": "D",
              "explainVi": "“姐姐上午去超市买了菜。” (Buổi sáng chị gái đi siêu thị mua rau.) → Khớp tranh D (cô gái chọn mua rau ở siêu thị)."
            },
            {
              "num": 23,
              "type": "match",
              "text": "今天的早饭是牛奶和鸡蛋。",
              "pinyin": "Jīntiān de zǎofàn shì niúnǎi hé jīdàn.",
              "answer": "A",
              "explainVi": "“今天的早饭是牛奶和鸡蛋。” (Bữa sáng hôm nay là sữa bò và trứng gà.) → Khớp tranh A (cốc sữa và hai quả trứng)."
            },
            {
              "num": 24,
              "type": "match",
              "text": "我家有四口人，爸爸、妈妈、弟弟和我。",
              "pinyin": "Wǒ jiā yǒu sì kǒu rén, bàba, māma, dìdi hé wǒ.",
              "answer": "C",
              "explainVi": "“我家有四口人，爸爸、妈妈、弟弟和我。” (Nhà tôi có 4 người: bố, mẹ, em trai và tôi.) → Khớp tranh C (gia đình 4 người)."
            },
            {
              "num": 25,
              "type": "match",
              "text": "她和好朋友都爱唱歌。",
              "pinyin": "Tā hé hǎo péngyou dōu ài chàng gē.",
              "answer": "F",
              "explainVi": "“她和好朋友都爱唱歌。” (Cô ấy và bạn thân đều thích hát.) → Khớp tranh F (hai cô gái cầm micro cùng hát)."
            }
          ]
        },
        {
          "id": "r2",
          "title": "第二部分 · Phần 2 (Câu 26–30)",
          "type": "match",
          "wordBank": [
            {
              "id": "A",
              "text": "商店。",
              "pinyin": "Shāngdiàn."
            },
            {
              "id": "B",
              "text": "我学生。",
              "pinyin": "Wǒ xuéshēng."
            },
            {
              "id": "C",
              "text": "在桌子上。",
              "pinyin": "Zài zhuōzi shang."
            },
            {
              "id": "D",
              "text": "还没有。",
              "pinyin": "Hái méiyǒu."
            },
            {
              "id": "E",
              "text": "下雪了。",
              "pinyin": "Xià xuě le."
            },
            {
              "id": "F",
              "text": "好的，谢谢！",
              "pinyin": "Hǎo de, xièxie!"
            }
          ],
          "poolOptions": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
          ],
          "instruction": "Đọc câu và chọn câu đáp lại phù hợp nhất (A–F).",
          "items": [
            {
              "num": 26,
              "type": "match",
              "text": "这是我的书，你的呢？",
              "pinyin": "Zhè shì wǒ de shū, nǐ de ne?",
              "answer": "C",
              "explainVi": "“这是我的书，你的呢？” (Đây là sách của tôi, sách của bạn đâu?) → C: “在桌子上。” (Ở trên bàn.)."
            },
            {
              "num": 27,
              "type": "match",
              "text": "你去哪儿买苹果？",
              "pinyin": "Nǐ qù nǎr mǎi píngguǒ?",
              "answer": "A",
              "explainVi": "“你去哪儿买苹果？” (Bạn đi đâu mua táo?) → A: “商店。” (Cửa hàng.)."
            },
            {
              "num": 28,
              "type": "match",
              "text": "昨天天气怎么样？",
              "pinyin": "Zuótiān tiānqì zěnmeyàng?",
              "answer": "E",
              "explainVi": "“昨天天气怎么样？” (Hôm qua thời tiết thế nào?) → E: “下雪了。” (Tuyết rơi rồi.)."
            },
            {
              "num": 29,
              "type": "match",
              "text": "你和谁打电话呢？",
              "pinyin": "Nǐ hé shéi dǎ diànhuà ne?",
              "answer": "B",
              "explainVi": "“你和谁打电话呢？” (Bạn đang gọi điện cho ai thế?) → B: “我学生。” (Học sinh của tôi.)."
            },
            {
              "num": 30,
              "type": "match",
              "text": "你下班了吗？",
              "pinyin": "Nǐ xiàbān le ma?",
              "answer": "D",
              "explainVi": "“你下班了吗？” (Bạn tan làm chưa?) → D: “还没有。” (Vẫn chưa.)."
            }
          ]
        },
        {
          "id": "r3",
          "title": "第三部分 · Phần 3 (Câu 31–35)",
          "type": "match",
          "wordBank": [
            {
              "id": "A",
              "text": "认识",
              "pinyin": "rènshi"
            },
            {
              "id": "B",
              "text": "住",
              "pinyin": "zhù"
            },
            {
              "id": "C",
              "text": "晚饭",
              "pinyin": "wǎnfàn"
            },
            {
              "id": "D",
              "text": "叫",
              "pinyin": "jiào"
            },
            {
              "id": "E",
              "text": "汉字",
              "pinyin": "Hànzì"
            },
            {
              "id": "F",
              "text": "块",
              "pinyin": "kuài"
            }
          ],
          "poolOptions": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
          ],
          "instruction": "Chọn từ thích hợp (A–F) điền vào chỗ trống ( ).",
          "items": [
            {
              "num": 31,
              "type": "match",
              "text": "大家都没吃（ ）呢。",
              "pinyin": "Dàjiā dōu méi chī ( ) ne.",
              "answer": "C",
              "explainVi": "吃晚饭 (chī wǎnfàn): ăn cơm tối — “Mọi người đều chưa ăn cơm tối đâu.” → đáp án C."
            },
            {
              "num": 32,
              "type": "match",
              "text": "在今天的中文课上，我学了很多（ ）。",
              "pinyin": "Zài jīntiān de Zhōngwén kè shang, wǒ xuéle hěn duō ( ).",
              "answer": "E",
              "explainVi": "学了很多汉字 (học được rất nhiều chữ Hán) → đáp án E (汉字)."
            },
            {
              "num": 33,
              "type": "match",
              "text": "对不起，我不（ ）这个人。",
              "pinyin": "Duìbuqǐ, wǒ bú ( ) zhège rén.",
              "answer": "A",
              "explainVi": "不认识这个人 (không quen biết người này) → đáp án A (认识)."
            },
            {
              "num": 34,
              "type": "match",
              "text": "我和家人（ ）在北京。",
              "pinyin": "Wǒ hé jiārén ( ) zài Běijīng.",
              "answer": "B",
              "explainVi": "住在北京 (sống/ở tại Bắc Kinh) → đáp án B (住)."
            },
            {
              "num": 35,
              "type": "match",
              "text": "男：这些东西可以卖多少钱？\n女：80（ ）。",
              "pinyin": "Nán: Zhèxiē dōngxi kěyǐ mài duōshao qián?\nNǚ: Bāshí ( ).",
              "answer": "F",
              "explainVi": "Đơn vị tiền tệ: 80块 (80 tệ) → đáp án F (块)."
            }
          ]
        },
        {
          "id": "r4",
          "title": "第四部分 · Phần 4 (Câu 36–40)",
          "type": "mcq",
          "instruction": "Đọc đoạn văn ngắn và chọn đáp án đúng (A, B hoặc C).",
          "items": [
            {
              "num": 36,
              "type": "mcq",
              "passage": "下雨了，我们坐出租车回家吧。",
              "passagePinyin": "Xià yǔ le, wǒmen zuò chūzūchē huí jiā ba.",
              "question": "说话人想怎么回家？",
              "questionPinyin": "Shuōhuàrén xiǎng zěnme huí jiā?",
              "options": [
                {
                  "id": "A",
                  "text": "开车",
                  "pinyin": "kāichē"
                },
                {
                  "id": "B",
                  "text": "坐飞机",
                  "pinyin": "zuò fēijī"
                },
                {
                  "id": "C",
                  "text": "坐出租车",
                  "pinyin": "zuò chūzūchē"
                }
              ],
              "answer": "C",
              "explainVi": "Đoạn văn nói: “我们坐出租车回家吧” (Chúng ta đi taxi về nhà đi) → chọn C (坐出租车)."
            },
            {
              "num": 37,
              "type": "mcq",
              "passage": "我儿子今年16岁了，正在上中学。",
              "passagePinyin": "Wǒ érzi jīnnián shíliù suì le, zhèngzài shàng zhōngxué.",
              "question": "说话人的儿子是：",
              "questionPinyin": "Shuōhuàrén de érzi shì:",
              "options": [
                {
                  "id": "A",
                  "text": "小学生",
                  "pinyin": "xiǎoxuéshēng"
                },
                {
                  "id": "B",
                  "text": "中学生",
                  "pinyin": "zhōngxuéshēng"
                },
                {
                  "id": "C",
                  "text": "大学生",
                  "pinyin": "dàxuéshēng"
                }
              ],
              "answer": "B",
              "explainVi": "Con trai đang học trung học (正在上中学) → là học sinh trung học (B: 中学生)."
            },
            {
              "num": 38,
              "type": "mcq",
              "passage": "小猫和小狗都在房间外睡觉呢。",
              "passagePinyin": "Xiǎo māo hé xiǎo gǒu dōu zài fángjiān wài shuìjiào ne.",
              "question": "小狗在：",
              "questionPinyin": "Xiǎo gǒu zài:",
              "options": [
                {
                  "id": "A",
                  "text": "桌子下",
                  "pinyin": "zhuōzi xià"
                },
                {
                  "id": "B",
                  "text": "房间里",
                  "pinyin": "fángjiān li"
                },
                {
                  "id": "C",
                  "text": "房间外",
                  "pinyin": "fángjiān wài"
                }
              ],
              "answer": "C",
              "explainVi": "Mèo con và chó con đều đang ngủ ngoài phòng (都在房间外睡觉呢) → chọn C (房间外)."
            },
            {
              "num": 39,
              "type": "mcq",
              "passage": "我同学在这个学校工作很多年了，你有问题可以问他。",
              "passagePinyin": "Wǒ tóngxué zài zhège xuéxiào gōngzuò hěn duō nián le, nǐ yǒu wèntí kěyǐ wèn tā.",
              "question": "说话人的同学在哪儿上班？",
              "questionPinyin": "Shuōhuàrén de tóngxué zài nǎr shàngbān?",
              "options": [
                {
                  "id": "A",
                  "text": "饭店",
                  "pinyin": "fàndiàn"
                },
                {
                  "id": "B",
                  "text": "医院",
                  "pinyin": "yīyuàn"
                },
                {
                  "id": "C",
                  "text": "学校",
                  "pinyin": "xuéxiào"
                }
              ],
              "answer": "C",
              "explainVi": "Bạn học làm việc ở trường học này nhiều năm rồi (在这个学校工作) → chọn C (学校)."
            },
            {
              "num": 40,
              "type": "mcq",
              "passage": "这个小朋友写字真好看。",
              "passagePinyin": "Zhège xiǎopéngyou xiě zì zhēn hǎokàn.",
              "question": "那个小朋友：",
              "questionPinyin": "Nàge xiǎopéngyou:",
              "options": [
                {
                  "id": "A",
                  "text": "名字好听",
                  "pinyin": "míngzi hǎotīng"
                },
                {
                  "id": "B",
                  "text": "写字好看",
                  "pinyin": "xiě zì hǎokàn"
                },
                {
                  "id": "C",
                  "text": "正在读书",
                  "pinyin": "zhèngzài dúshū"
                }
              ],
              "answer": "B",
              "explainVi": "Câu văn khen em nhỏ này viết chữ rất đẹp (写字真好看) → chọn B (写字好看)."
            }
          ]
        }
      ]
    }
  ]
};
