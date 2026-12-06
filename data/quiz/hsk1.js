// Đề nhỏ 10 câu — HSK 1 (phiếu 034). Định dạng: tasks/034-de-luyen-tung-bai.md. Kiểm tra: node scripts/check_lesson_quiz.mjs
// Claude 06/12/2026: Bài 1–3. Antigravity soạn tiếp Bài 4–15 (thêm khóa 4: [...], 5: [...] vào object dưới).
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
  ]
});
