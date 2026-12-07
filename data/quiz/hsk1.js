// Đề nhỏ 10 câu — HSK 1 (phiếu 034). Định dạng: tasks/034-de-luyen-tung-bai.md. Kiểm tra: node scripts/check_lesson_quiz.mjs
// Claude 06/12/2026: Bài 1–3. Antigravity 07/12/2026: Bài 4–8 (thêm khóa 9..15 cho các ngày sau).
window.TDH_LESSON_QUIZ = window.TDH_LESSON_QUIZ || {};
window.TDH_LESSON_QUIZ.hsk1 = Object.assign(window.TDH_LESSON_QUIZ.hsk1 || {}, {
  1: [
    { t: "mcq", q: "Chào thầy giáo một cách lễ phép, nên nói câu nào?", opts: ["老师，您好！", "老师，你们好！", "老师，再见！", "老师，谢谢！"], ans: 0, why: "您 là cách gọi kính trọng với người lớn, thầy cô; 您好 dùng để chào một người." },
    { t: "mcq", q: "Bạn nói 谢谢, người kia đáp lại thế nào?", opts: ["不客气", "再见", "你好", "大家好"], ans: 0, why: "不客气 = đừng khách sáo, không có gì; là câu đáp quen thuộc của 谢谢." },
    { t: "fill", zh: "大家好！", py: "Dàjiā hǎo!", vi: "Chào mọi người!", blank: "大家", opts: ["大家", "您", "谢谢", "再见"], ans: 0, why: "大家 = mọi người; 大家好 dùng để chào cả một nhóm." },
    { t: "tf", zh: "同学们，再见！", py: "Tóngxuémen, zàijiàn!", vi: "Câu này dùng để chào khi vừa gặp nhau.", ans: false, why: "再见 = tạm biệt, dùng khi chia tay; gặp nhau thì nói 你好 / 你们好." },
    { t: "mcq", q: "Chữ 不 trong 不客气 đọc thanh mấy?", zh: "不客气", py: "bú kèqi", opts: ["Thanh 2 (bú)", "Thanh 4 (bù)", "Thanh 1 (bū)", "Thanh nhẹ (bu)"], ans: 0, why: "不 đứng trước một âm thanh 4 (客 kè) thì đổi sang thanh 2: bú kèqi." },
    { t: "mcq", q: "你好 khi nói thật sự đọc như thế nào?", opts: ["ní hǎo", "nǐ hǎo (giữ nguyên cả hai thanh 3)", "nì hǎo", "nǐ hào"], ans: 0, why: "Hai thanh 3 đi liền nhau thì chữ đầu đọc thành thanh 2: nǐ hǎo → ní hǎo (viết vẫn là nǐ hǎo)." },
    { t: "order", zh: "老师，谢谢您！", py: "Lǎoshī, xièxie nín!", vi: "Thưa thầy, cảm ơn thầy!", parts: ["老师", "谢谢", "您"], why: "Lời gọi (老师) đứng đầu câu, sau đó là 谢谢 + người được cảm ơn." },
    { t: "tf", zh: "你们好！", py: "Nǐmen hǎo!", vi: "Câu này dùng để chào một người.", ans: false, why: "你们 = các bạn (số nhiều), nên 你们好 dùng để chào nhiều người." },
    { t: "fill", zh: "同学们好！", py: "Tóngxuémen hǎo!", vi: "Chào các bạn học!", blank: "同学", opts: ["同学", "谢谢", "再见", "客气"], ans: 0, why: "同学 = bạn học; thêm 们 để chỉ nhiều người: 同学们." },
    { t: "mcq", q: "Học sinh chào thầy cô khi ra về:", opts: ["老师再见！", "老师，不客气！", "老师，你们好！", "大家好！"], ans: 0, why: "Chia tay thì dùng 再见; 老师再见 là câu học sinh hay nói cuối giờ." }
  ],
  2: [
    { t: "mcq", q: "Hỏi tên người khác một cách lịch sự:", opts: ["请问，你叫什么名字？", "你是什么名字？", "请问，你是名字吗？", "你叫名字什么？"], ans: 0, why: "Mẫu đúng: 你叫什么名字？ (S + 叫 + 什么名字). 请问 đặt trước để hỏi lịch sự." },
    { t: "fill", zh: "我叫李文。", py: "Wǒ jiào Lǐ Wén.", vi: "Tôi tên là Lý Văn.", blank: "叫", opts: ["叫", "很", "不", "也"], ans: 0, why: "叫 + tên = tên là…; giới thiệu tên mình dùng 我叫…" },
    { t: "order", zh: "你叫什么名字？", py: "Nǐ jiào shénme míngzi?", vi: "Bạn tên là gì?", parts: ["你", "叫", "什么", "名字"], why: "Câu hỏi giữ trật tự S + V + O như câu kể; 什么名字 đứng ở chỗ tân ngữ, không đảo lên đầu." },
    { t: "tf", zh: "认识你很高兴。", py: "Rènshi nǐ hěn gāoxìng.", vi: "Câu này nghĩa là: Rất vui được làm quen với bạn.", ans: true, why: "认识 = quen biết, 高兴 = vui; câu dùng khi mới gặp nhau." },
    { t: "mcq", q: "Người khác nói 对不起 với bạn, bạn đáp:", opts: ["没关系", "不客气", "再见", "谢谢"], ans: 0, why: "对不起 (xin lỗi) đi cặp với 没关系 (không sao đâu). 不客气 là để đáp 谢谢." },
    { t: "fill", zh: "我很高兴。", py: "Wǒ hěn gāoxìng.", vi: "Tôi rất vui.", blank: "很", opts: ["很", "是", "叫", "不"], ans: 0, why: "Trước tính từ làm vị ngữ thường có 很; không dùng 是 trước tính từ." },
    { t: "mcq", q: "Câu nào SAI ngữ pháp?", opts: ["我是高兴。", "我很高兴。", "我叫李文。", "我不是老师。"], ans: 0, why: "高兴 là tính từ, làm vị ngữ trực tiếp (thường kèm 很); không chen 是 vào: 我是高兴 là sai." },
    { t: "tf", zh: "我不是老师，我是学生。", py: "Wǒ bú shì lǎoshī, wǒ shì xuésheng.", vi: "Người nói là giáo viên.", ans: false, why: "不是老师 = không phải giáo viên; người nói là 学生 (học sinh)." },
    { t: "order", zh: "我不是学生。", py: "Wǒ bú shì xuésheng.", vi: "Tôi không phải là học sinh.", parts: ["我", "不", "是", "学生"], why: "Phủ định câu chữ 是: đặt 不 ngay trước 是 → 不是 (đọc bú shì)." },
    { t: "mcq", q: "请问 dùng khi nào?", opts: ["Mở đầu khi muốn hỏi người khác một cách lịch sự", "Khi xin lỗi", "Khi cảm ơn", "Khi chào tạm biệt"], ans: 0, why: "请问 = xin hỏi, đặt đầu câu hỏi cho lịch sự: 请问，你叫什么名字？" }
  ],
  3: [
    { t: "fill", zh: "她是哪国人？", py: "Tā shì nǎ guó rén?", vi: "Cô ấy là người nước nào?", blank: "哪", opts: ["哪", "什么", "谁", "吗"], ans: 0, why: "哪 + 国 = nước nào; hỏi quốc tịch dùng 哪国人." },
    { t: "mcq", q: "Trả lời câu 你是哪国人？", opts: ["我是中国人。", "我叫中国人。", "我是中文。", "我很中国。"], ans: 0, why: "Trả lời giữ khung câu hỏi, thay 哪国 bằng tên nước: 我是中国人。 中文 là tiếng Trung, không phải người." },
    { t: "order", zh: "这是我的老师。", py: "Zhè shì wǒ de lǎoshī.", vi: "Đây là thầy giáo của tôi.", parts: ["这", "是", "我的", "老师"], why: "A 的 B: người sở hữu (我) đứng trước 的, người/vật thuộc về (老师) đứng sau." },
    { t: "tf", zh: "她也是中国人。", py: "Tā yě shì Zhōngguó rén.", vi: "Câu này nghĩa là: Cô ấy cũng là người Trung Quốc.", ans: true, why: "也 = cũng, đứng sau chủ ngữ và trước động từ 是." },
    { t: "mcq", q: "Câu nào đúng?", opts: ["我也是学生。", "我是也学生。", "也我是学生。", "我是学生也。"], ans: 0, why: "也 luôn đứng sau chủ ngữ, trước động từ: 我也是…, khác tiếng Việt có thể nói “… cũng vậy” ở cuối câu." },
    { t: "fill", zh: "你是老师吗？", py: "Nǐ shì lǎoshī ma?", vi: "Bạn là giáo viên à?", blank: "吗", opts: ["吗", "哪", "谁", "的"], ans: 0, why: "Thêm 吗 vào cuối câu kể để thành câu hỏi có/không." },
    { t: "mcq", q: "Câu này hỏi về điều gì?", zh: "她是谁？", py: "Tā shì shéi?", opts: ["Cô ấy là ai", "Cô ấy ở đâu", "Cô ấy tên gì", "Cô ấy là người nước nào"], ans: 0, why: "谁 = ai; 她是谁？ = Cô ấy là ai? Câu đã có 谁 thì không thêm 吗." },
    { t: "tf", zh: "我很忙。", py: "Wǒ hěn máng.", vi: "Câu này nghĩa là: Tôi không bận.", ans: false, why: "忙 = bận; 我很忙 = Tôi rất bận. Không bận phải nói 我不忙." },
    { t: "order", zh: "你是哪国人？", py: "Nǐ shì nǎ guó rén?", vi: "Bạn là người nước nào?", parts: ["你", "是", "哪", "国", "人"], why: "哪国人 đứng ở chỗ tân ngữ sau 是, giống câu trả lời 我是中国人; không đưa từ để hỏi lên đầu câu." },
    { t: "mcq", q: "我的中文老师 nghĩa là gì?", zh: "我的中文老师", py: "wǒ de Zhōngwén lǎoshī", opts: ["Giáo viên tiếng Trung của tôi", "Tôi là giáo viên tiếng Trung", "Tiếng Trung của giáo viên tôi", "Giáo viên của tôi là người Trung Quốc"], ans: 0, why: "Cụm danh từ tiếng Trung: bổ ngữ đứng trước, từ chính đứng cuối (老师). Đọc ngược từ cuối lên để dịch." }
  ],
  4: [
    { t: "mcq", q: "Muốn nói 'Tôi không có anh trai', câu nào ĐÚNG?", opts: ["我不有哥哥。", "我没有哥哥。", "我不是哥哥。", "我没哥哥有。"], ans: 1, why: "Phủ định của 有 luôn là 没有, tuyệt đối không dùng 不有." },
    { t: "fill", zh: "我有两个孩子。", py: "Wǒ yǒu liǎng ge háizi.", vi: "Tôi có hai người con.", blank: "两", opts: ["二", "几", "两", "多"], ans: 2, why: "Đứng trước lượng từ (个, 口...) để chỉ số 2 phải dùng 两 (两个孩子), không dùng 二." },
    { t: "fill", zh: "你家有几口人？", py: "Nǐ jiā yǒu jǐ kǒu rén?", vi: "Nhà bạn có mấy người?", blank: "口", opts: ["口", "岁", "国", "名"], ans: 0, why: "Lượng từ 口 chuyên dùng để đếm số nhân khẩu trong gia đình (几口人, 四口人)." },
    { t: "tf", zh: "我今年二十岁。", py: "Wǒ jīnnián èrshí suì.", vi: "Câu này thiếu chữ 是 nên sai ngữ pháp.", ans: false, why: "Khi nói tuổi trong tiếng Trung nói thẳng Chủ ngữ + Số + 岁, KHÔNG thêm 是 hay 有." },
    { t: "order", zh: "我家有四口人。", py: "Wǒ jiā yǒu sì kǒu rén.", vi: "Nhà tôi có bốn người.", parts: ["我家", "有", "四口", "人"], why: "Mẫu câu sở hữu: Nơi/Người (我家) + 有 + Số lượng (四口) + Danh từ (人)." },
    { t: "mcq", q: "Câu nào hỏi tuổi lịch sự với bạn bè hoặc người lớn hơn?", opts: ["你几口人？", "你多少名字？", "你是几岁？", "你今年多大？"], ans: 3, why: "几岁 thường dùng hỏi trẻ nhỏ (< 10 tuổi); hỏi bạn bè hoặc người lớn hơn dùng 你今年多大？" },
    { t: "mcq", q: "Đoán trường có rất nhiều học sinh (hơn 10 người), nên hỏi câu nào?", opts: ["你们学校有几学生？", "你们学校几口学生？", "你们学校有多少学生？", "你们学校有多大学生？"], ans: 2, why: "多少 dùng hỏi số lượng lớn (> 10) và có thể bỏ lượng từ; còn 几 dùng cho số nhỏ và bắt buộc có lượng từ." },
    { t: "tf", zh: "我没有妹妹，我有一个弟弟。", py: "Wǒ méiyǒu mèimei, wǒ yǒu yí ge dìdi.", vi: "Người nói có một em trai và không có em gái.", ans: true, why: "没有妹妹 = không có em gái; 有一个弟弟 = có một em trai." },
    { t: "order", zh: "她有二十个学生。", py: "Tā yǒu èrshí ge xuésheng.", vi: "Cô ấy có hai mươi học sinh.", parts: ["她", "有", "二十", "个", "学生"], why: "Khẳng định với 有: Chủ ngữ (她) + 有 + Số từ (二十) + Lượng từ (个) + Danh từ (学生)." },
    { t: "mcq", q: "Câu nào SAI ngữ pháp?", opts: ["我爸爸是五十岁。", "我爸爸今年五十岁。", "我家有爸爸、妈妈和我。", "他有一个儿子，一个女儿。"], ans: 0, why: "Nói tuổi không dùng động từ 是; phải nói 我爸爸今年五十岁。" }
  ],
  5: [
    { t: "mcq", q: "Cách nói 'Ngày 8 tháng 9' chuẩn tiếng Trung là gì?", opts: ["八号九月", "九日八月", "九月八号", "八月九号"], ans: 2, why: "Tiếng Trung xếp thời gian từ Lớn → Nhỏ: Tháng (九月) đứng trước, Ngày (八号) đứng sau." },
    { t: "mcq", q: "'Chủ nhật' trong tiếng Trung nói thế nào?", opts: ["星期七", "星期日 / 星期天", "星期零", "星期一"], ans: 1, why: "Thứ Hai đến Thứ Bảy là 星期一 đến 星期六; riêng Chủ nhật dùng 星期日 hoặc 星期天, không nói 星期七." },
    { t: "fill", zh: "我会做饺子。", py: "Wǒ huì zuò jiǎozi.", vi: "Tôi biết làm bánh sủi cảo.", blank: "会", opts: ["是", "有", "忙", "会"], ans: 3, why: "Động từ năng nguyện 会 + Động từ diễn tả kỹ năng biết làm nhờ học tập (会做饺子 = biết làm sủi cảo)." },
    { t: "tf", zh: "今天九月十号，星期六。", py: "Jīntiān jiǔ yuè shí hào, xīngqīliù.", vi: "Câu này thông báo ngày thứ mà không cần dùng chữ 是 vẫn đúng ngữ pháp.", ans: true, why: "Câu vị ngữ danh từ báo thứ, ngày tháng, tuổi trong tiếng Trung có thể lược bỏ động từ 是." },
    { t: "order", zh: "你会做饭吗？", py: "Nǐ huì zuò fàn ma?", vi: "Bạn có biết nấu cơm không?", parts: ["你", "会", "做饭", "吗"], why: "Câu hỏi có/không với 会: Chủ ngữ (你) + 会 + Động từ (做饭) + 吗 ở cuối câu." },
    { t: "fill", zh: "今天星期日，我休息。", py: "Jīntiān xīngqīrì, wǒ xiūxi.", vi: "Hôm nay là Chủ nhật, tôi nghỉ ngơi.", blank: "休息", opts: ["饺子", "休息", "名字", "同学"], ans: 1, why: "休息 = nghỉ ngơi; Chủ nhật không đi làm hay đi học thì dùng 我休息." },
    { t: "mcq", q: "Muốn nói 'Tôi không biết nấu món Trung Quốc', dùng cụm nào trước 做?", opts: ["不会", "不认识", "没有", "不叫"], ans: 0, why: "Phủ định khả năng/kỹ năng biết làm gì dùng 不会 + Động từ: 我不会做中国菜。" },
    { t: "tf", zh: "我喜欢吃饺子，不喜欢吃面条儿。", py: "Wǒ xǐhuan chī jiǎozi, bù xǐhuan chī miàntiáor.", vi: "Người nói thích ăn cả bánh sủi cảo lẫn mì sợi.", ans: false, why: "不喜欢吃面条儿 = không thích ăn mì sợi; người nói chỉ thích ăn 饺子 (sủi cảo)." },
    { t: "order", zh: "我很喜欢中国菜。", py: "Wǒ hěn xǐhuan Zhōngguó cài.", vi: "Tôi rất thích món ăn Trung Quốc.", parts: ["我", "很", "喜欢", "中国菜"], why: "Động từ chỉ tâm lý 喜欢 có thể đi sau phó từ mức độ 很: Chủ ngữ + 很 + 喜欢 + Tân ngữ." },
    { t: "mcq", q: "Trong câu sau, người nói đang khen điều gì?", zh: "你的新电脑真好看！", py: "Nǐ de xīn diànnǎo zhēn hǎokàn!", opts: ["Món ăn rất ngon", "Bài học rất dễ", "Gia đình rất vui", "Chiếc máy tính mới rất đẹp"], ans: 3, why: "新 = mới, 电脑 = máy tính, 真好看 = thật đẹp / rất bắt mắt." }
  ],
  6: [
    { t: "mcq", q: "Hỏi số điện thoại di động của bạn, câu nào ĐÚNG?", opts: ["你的手机号是几？", "你的手机号是多少？", "你的手机号怎么？", "你的手机号哪儿？"], ans: 1, why: "Số điện thoại là dãy số dài nên bắt buộc hỏi bằng 多少, không dùng 几." },
    { t: "fill", zh: "我想去超市买东西。", py: "Wǒ xiǎng qù chāoshì mǎi dōngxi.", vi: "Tôi muốn đi siêu thị mua đồ.", blank: "买", opts: ["坐", "叫", "买", "看"], ans: 2, why: "Câu liên động 去 + Nơi chốn + Làm gì: 去超市买东西 = đi siêu thị mua đồ." },
    { t: "mcq", q: "Muốn nói 'Chúng ta đi siêu thị bằng taxi', trật tự nào ĐÚNG?", opts: ["我们坐出租车去超市。", "我们去超市坐出租车。", "我们坐去超市出租车。", "我们出租车坐去超市。"], ans: 0, why: "Phương tiện (坐出租车) phải đứng TRƯỚC động từ 去 + địa điểm, không đặt ở cuối câu như tiếng Việt." },
    { t: "fill", zh: "我们怎么去饭店？", py: "Wǒmen zěnme qù fàndiàn?", vi: "Chúng ta đến nhà hàng bằng cách nào?", blank: "怎么", opts: ["什么", "多少", "哪儿", "怎么"], ans: 3, why: "怎么 + Động từ dùng để hỏi cách thức hoặc phương tiện đi lại (怎么去 = đi bằng cách nào)." },
    { t: "tf", zh: "我想吃米饭，不想吃包子。", py: "Wǒ xiǎng chī mǐfàn, bù xiǎng chī bāozi.", vi: "Người nói muốn ăn bánh bao, không muốn ăn cơm.", ans: false, why: "米饭 = cơm trắng, 包子 = bánh bao; người nói muốn ăn cơm (想吃米饭), không muốn ăn bánh bao." },
    { t: "order", zh: "我想去超市买牛奶。", py: "Wǒ xiǎng qù chāoshì mǎi niúnǎi.", vi: "Tôi muốn đi siêu thị mua sữa bò.", parts: ["我", "想", "去超市", "买牛奶"], why: "Mẫu câu liên động: Chủ ngữ (我) + 想 + 去 + Địa điểm (超市) + Động từ mục đích (买牛奶)." },
    { t: "mcq", q: "Câu hỏi này dùng để hỏi điều gì?", zh: "你去哪儿？", py: "Nǐ qù nǎr?", opts: ["Bạn mua cái gì?", "Bạn đi bằng xe gì?", "Bạn đi đâu?", "Bạn tên là gì?"], ans: 2, why: "哪儿 = đâu, ở đâu; 你去哪儿？ = Bạn đi đâu thế?" },
    { t: "tf", zh: "那儿的包子非常好吃。", py: "Nàr de bāozi fēicháng hǎochī.", vi: "Câu này khen bánh bao ở chỗ đó cực kỳ ngon.", ans: true, why: "那儿 = chỗ đó, 包子 = bánh bao, 非常 = vô cùng/cực kỳ, 好吃 = ngon miệng." },
    { t: "order", zh: "我们坐出租车去。", py: "Wǒmen zuò chūzūchē qù.", vi: "Chúng tôi đi bằng taxi.", parts: ["我们", "坐", "出租车", "去"], why: "Diễn tả đi bằng phương tiện: Chủ ngữ (我们) + 坐 + Phương tiện (出租车) + 去." },
    { t: "mcq", q: "Từ 电话 và 手机 khác nhau thế nào?", opts: ["电话 là siêu thị, 手机 là taxi", "电话 là điện thoại nói chung, 手机 là điện thoại di động", "电话 là số nhà, 手机 là tên người", "Hai từ hoàn toàn trái nghĩa"], ans: 1, why: "电话 chỉ điện thoại nói chung (cả điện thoại bàn và di động); 手机 chỉ riêng điện thoại di động cầm tay." }
  ],
  7: [
    { t: "mcq", q: "Cách nói '2 giờ chiều' đúng chuẩn tiếng Trung là gì?", opts: ["二点下午", "下午二点", "下午两点", "两点下午"], ans: 2, why: "Buổi trong ngày (下午) đứng trước giờ, và 2 giờ phải dùng 两 (两点), không dùng 二点." },
    { t: "mcq", q: "Muốn nói 'Tôi tan làm lúc 6 giờ rưỡi tối', câu nào ĐÚNG?", opts: ["我晚上六点半下班。", "我下班晚上六点半。", "我六点半晚上下班。", "我下班六点半晚上。"], ans: 0, why: "Trạng ngữ thời gian (晚上六点半) phải đứng trước động từ (下班), tuyệt đối không đặt cuối câu như tiếng Việt." },
    { t: "fill", zh: "现在早上七点半。", py: "Xiànzài zǎoshang qī diǎn bàn.", vi: "Bây giờ là bảy giờ rưỡi sáng.", blank: "半", opts: ["分", "半", "两", "几"], ans: 1, why: "半 = rưỡi (30 phút), đặt ngay sau 点: 七点半 = 7 giờ 30 phút." },
    { t: "fill", zh: "你几点上班？", py: "Nǐ jǐ diǎn shàngbān?", vi: "Mấy giờ bạn đi làm?", blank: "点", opts: ["号", "岁", "口", "点"], ans: 3, why: "点 dùng để chỉ giờ (thời điểm); hỏi mấy giờ luôn dùng 几点." },
    { t: "tf", zh: "我上午十点十分有课。", py: "Wǒ shàngwǔ shí diǎn shí fēn yǒu kè.", vi: "Người nói có tiết học lúc 10 giờ 10 phút sáng.", ans: true, why: "上午 = buổi sáng (trước trưa), 十点十分 = 10 giờ 10 phút, 有课 = có tiết học." },
    { t: "order", zh: "现在早上八点半。", py: "Xiànzài zǎoshang bā diǎn bàn.", vi: "Bây giờ là tám giờ rưỡi sáng.", parts: ["现在", "早上", "八点", "半"], why: "Thứ tự báo giờ từ lớn đến nhỏ: 现在 (bây giờ) → 早上 (buổi) → 八点 (giờ) → 半 (rưỡi)." },
    { t: "mcq", q: "Cặp từ 上班 và 下班 có nghĩa là gì?", opts: ["Lên lớp và tan học", "Mở cửa và đóng cửa", "Buổi sáng và buổi tối", "Đi làm và tan làm"], ans: 3, why: "上班 = đi làm (vào ca), 下班 = tan làm; còn lên lớp / tan học là 上课 / 下课." },
    { t: "tf", zh: "下午我不想去电影院，我有事。", py: "Xiàwǔ wǒ bù xiǎng qù diànyǐngyuàn, wǒ yǒu shì.", vi: "Buổi chiều người nói rất muốn đi rạp chiếu phim.", ans: false, why: "不想去 = không muốn đi; người nói có việc (有事) nên không đi rạp chiếu phim." },
    { t: "order", zh: "我想去电影院看电影。", py: "Wǒ xiǎng qù diànyǐngyuàn kàn diànyǐng.", vi: "Tôi muốn đi rạp chiếu phim xem phim.", parts: ["我", "想", "去", "电影院", "看电影"], why: "Câu liên động: Chủ ngữ (我) + 想 + 去 + Nơi chốn (电影院) + Mục đích (看电影)." },
    { t: "mcq", q: "Trong câu sau, hai người hẹn gặp nhau lúc nào?", zh: "我们下午四点半见吧。", py: "Wǒmen xiàwǔ sì diǎn bàn jiàn ba.", opts: ["4 giờ 30 sáng", "4 giờ 30 chiều", "4 giờ 15 chiều", "6 giờ 30 tối"], ans: 1, why: "下午 = buổi chiều, 四点半 = 4 giờ rưỡi (4 giờ 30), 见吧 = gặp nhau nhé." }
  ],
  8: [
    { t: "mcq", q: "Muốn nói 'Bố tôi làm việc ở bệnh viện', câu nào ĐÚNG?", opts: ["我爸爸工作在医院。", "我爸爸在医院工作。", "我爸爸在工作医院。", "我爸爸医院在工作。"], ans: 1, why: "Cụm 在 + Địa điểm (在医院) luôn đứng TRƯỚC động từ (工作), không đặt cuối câu như tiếng Việt." },
    { t: "mcq", q: "Thêm từ 也 (cũng) vào câu 'Mẹ tôi làm việc ở trường', vị trí nào ĐÚNG?", opts: ["我妈妈在也学校工作。", "我妈妈在学校也工作。", "我妈妈在学校工作也。", "我妈妈也在学校工作。"], ans: 3, why: "Phó từ 也 luôn đứng ngay sau chủ ngữ và TRƯỚC cụm giới từ 在 + địa điểm: S + 也 + 在 + Nơi + V." },
    { t: "fill", zh: "小猫在桌子下。", py: "Xiǎo māo zài zhuōzi xià.", vi: "Con mèo nhỏ ở dưới bàn.", blank: "在", opts: ["在", "是", "叫", "去"], ans: 0, why: "Chỉ vị trí tồn tại dùng động từ 在 (Chủ ngữ + 在 + Vị trí), không dùng 是." },
    { t: "fill", zh: "下午两点你能到吗？", py: "Xiàwǔ liǎng diǎn nǐ néng dào ma?", vi: "Hai giờ chiều bạn có thể đến được không?", blank: "能", opts: ["很", "太", "能", "也"], ans: 2, why: "Động từ năng nguyện 能 chỉ khả năng hoặc điều kiện cho phép (能到 = có thể đến được)." },
    { t: "tf", zh: "我没看见小猫，小猫在哪儿呢？", py: "Wǒ méi kànjiàn xiǎo māo, xiǎo māo zài nǎr ne?", vi: "Người nói chưa nhìn thấy con mèo nhỏ nên đang hỏi nó ở đâu.", ans: true, why: "看见 = nhìn thấy, 没看见 = không/chưa nhìn thấy; 在哪儿呢 = đang ở đâu thế." },
    { t: "order", zh: "我在学校吃午饭。", py: "Wǒ zài xuéxiào chī wǔfàn.", vi: "Tôi ăn trưa ở trường học.", parts: ["我", "在学校", "吃", "午饭"], why: "Làm gì ở đâu: Chủ ngữ (我) + 在 + Địa điểm (学校) + Động từ (吃) + Tân ngữ (午饭)." },
    { t: "mcq", q: "Hai người trong câu sau hẹn gặp ở đâu?", zh: "我们在学校书店前见吧。", py: "Wǒmen zài xuéxiào shūdiàn qián jiàn ba.", opts: ["Trước hiệu sách của trường", "Trong bệnh viện", "Ở siêu thị", "Ở rạp chiếu phim"], ans: 0, why: "学校 = trường học, 书店 = hiệu sách, 前 = phía trước; 在学校书店前见 = gặp trước hiệu sách của trường." },
    { t: "tf", zh: "大医院病人多，医生非常忙。", py: "Dà yīyuàn bìngrén duō, yīshēng fēicháng máng.", vi: "Ở bệnh viện lớn, bác sĩ rất rảnh vì ít bệnh nhân.", ans: false, why: "病人多 = bệnh nhân đông; 医生非常忙 = bác sĩ vô cùng bận rộn." },
    { t: "order", zh: "我爸爸也在医院工作。", py: "Wǒ bàba yě zài yīyuàn gōngzuò.", vi: "Bố tôi cũng làm việc ở bệnh viện.", parts: ["我爸爸", "也", "在医院", "工作"], why: "Mẫu câu trọng tâm Bài 8: Chủ ngữ (我爸爸) + 也 + 在 + Địa điểm (医院) + Động từ (工作)." },
    { t: "mcq", q: "Bạn muốn hỏi một người làm việc ở đâu, nên nói câu nào?", opts: ["你工作哪儿？", "你在工作哪儿？", "你在哪儿工作？", "哪儿你工作在？"], ans: 2, why: "Cụm 在哪儿 (ở đâu) phải đặt TRƯỚC động từ 工作: 你在哪儿工作？" }
  ]
});
