// Truyện đọc theo cấp (phiếu 036) — window.TDH_STORIES, nạp lười khi mở Thư viện truyện trong Hộp Đọc (js/reader.js).
// Mỗi truyện: { id (không trùng, dạng s<cấp>-<tên>), level 1–4, title (tiếng Trung), titleVi, zh (chữ Giản thể, không chữ số/Latin), vi (dịch cả bài) }.
// Độ dài chữ Hán: HSK1 80–150 · HSK2 120–220 · HSK3 200–350 · HSK4 300–500. Kiểm tra: node scripts/check_stories.mjs (phải ĐẠT).
// Claude 06/12/2026: 8 truyện mẫu (2 mỗi cấp). Antigravity thêm truyện vào CUỐI mảng.
window.TDH_STORIES = [
  {
    id: "s1-day", level: 1, title: "我的一天", titleVi: "Một ngày của tôi",
    zh: "我叫小明，是一个大学生。我家在北京。每天早上七点我起床，喝一杯茶，吃一点儿米饭。八点我坐车去学校。上午我有四个小时的课，我很喜欢汉语课，我们的汉语老师很好。中午我和同学在学校吃饭。下午我去朋友家，我们一起学习。晚上我回家，和爸爸妈妈一起吃晚饭，看电视。十一点我睡觉。我的一天很忙，可是我很高兴。",
    vi: "Tôi tên là Tiểu Minh, là sinh viên đại học. Nhà tôi ở Bắc Kinh. Mỗi sáng bảy giờ tôi dậy, uống một cốc trà, ăn một chút cơm. Tám giờ tôi đi xe đến trường. Buổi sáng tôi có bốn tiếng học, tôi rất thích giờ tiếng Trung, cô giáo tiếng Trung của chúng tôi rất tốt. Buổi trưa tôi ăn cơm với bạn học ở trường. Buổi chiều tôi đến nhà bạn, chúng tôi cùng nhau học bài. Buổi tối tôi về nhà, ăn tối cùng bố mẹ, xem ti vi. Mười một giờ tôi đi ngủ. Một ngày của tôi rất bận, nhưng tôi rất vui."
  },
  {
    id: "s1-shop", level: 1, title: "去商店", titleVi: "Đi cửa hàng",
    zh: "星期六，天气很好，不冷也不热。我和朋友小王一起去商店买东西。商店里人很多。小王想买一件衣服，我想买一个杯子。小王问：“这件衣服多少钱？”商店的人说：“一百块。”小王说：“太贵了！”我们看了看别的，买了一件五十块的。我的杯子很便宜，十块钱。买了东西，我们去饭馆吃中国菜，喝了很多茶。我们都很高兴。",
    vi: "Thứ Bảy, thời tiết rất đẹp, không lạnh cũng không nóng. Tôi và bạn Tiểu Vương cùng đi cửa hàng mua đồ. Trong cửa hàng rất đông người. Tiểu Vương muốn mua một bộ quần áo, tôi muốn mua một cái cốc. Tiểu Vương hỏi: “Bộ quần áo này bao nhiêu tiền?” Người bán hàng nói: “Một trăm tệ.” Tiểu Vương nói: “Đắt quá!” Chúng tôi xem thêm mấy bộ khác, mua một bộ năm mươi tệ. Cái cốc của tôi rất rẻ, mười tệ. Mua đồ xong, chúng tôi đến nhà hàng ăn món Trung Quốc, uống rất nhiều trà. Chúng tôi đều rất vui."
  },
  {
    id: "s2-birthday", level: 2, title: "妹妹的生日", titleVi: "Sinh nhật em gái",
    zh: "今天是妹妹的生日，她十岁了。妈妈很早就起床了，准备给妹妹做一个大蛋糕。爸爸去商店买了很多水果，还给妹妹买了一件红色的新衣服。我没有钱，所以自己画了一个画儿送给她。下午，妹妹的同学们都来我们家了。大家一起唱歌、跳舞、吃水果，每个人都玩得很开心。晚上，我们一起吃蛋糕。妹妹说：“这是我最快乐的一天！谢谢爸爸妈妈，也谢谢哥哥！”我觉得送礼物比收礼物更快乐。",
    vi: "Hôm nay là sinh nhật em gái, em tròn mười tuổi. Mẹ dậy từ rất sớm, chuẩn bị làm cho em một chiếc bánh kem thật to. Bố đi cửa hàng mua rất nhiều hoa quả, còn mua cho em một bộ quần áo mới màu đỏ. Tôi không có tiền nên tự vẽ một bức tranh tặng em. Buổi chiều, các bạn học của em đều đến nhà tôi. Mọi người cùng hát, nhảy múa, ăn hoa quả, ai cũng chơi rất vui. Buổi tối, cả nhà cùng ăn bánh kem. Em gái nói: “Đây là ngày vui nhất của con! Cảm ơn bố mẹ, cũng cảm ơn anh!” Tôi thấy tặng quà còn vui hơn nhận quà."
  },
  {
    id: "s2-train", level: 2, title: "坐火车去旅游", titleVi: "Đi du lịch bằng tàu hỏa",
    zh: "上个月，我和朋友坐火车去上海旅游。火车站离我家不远，我们走了二十分钟就到了。火车上人不多。我们一边吃东西一边说话，有时候也看看外边的山和河。五个小时以后，我们到了上海。上海比我想的还要大，路上的车特别多。我们住在一个小饭店，房间不大，但是很好。第二天我们去了很多地方，还买了一些小东西送给家人。虽然有点儿累，但是我们玩得非常高兴。我希望明年还能再去。",
    vi: "Tháng trước, tôi và bạn đi tàu hỏa đến Thượng Hải du lịch. Ga tàu cách nhà tôi không xa, chúng tôi đi bộ hai mươi phút là đến. Trên tàu không đông người. Chúng tôi vừa ăn vừa nói chuyện, thỉnh thoảng nhìn núi và sông bên ngoài. Năm tiếng sau, chúng tôi đến Thượng Hải. Thượng Hải còn lớn hơn tôi nghĩ, xe trên đường đặc biệt nhiều. Chúng tôi ở một khách sạn nhỏ, phòng không to nhưng rất ổn. Ngày hôm sau chúng tôi đi rất nhiều nơi, còn mua ít đồ nhỏ tặng người nhà. Tuy hơi mệt nhưng chúng tôi chơi vô cùng vui. Tôi mong sang năm lại được đi nữa."
  },
  {
    id: "s3-late", level: 3, title: "为什么来晚了", titleVi: "Vì sao đến muộn",
    zh: "小李在一家银行工作，平时上班从来没有晚过。可是上个星期一，他晚了半个小时。经理有点儿生气，问他：“你今天为什么来晚了？”小李回答说：“对不起，经理。今天早上我起床以后，看见外面下着大雪，路上的车特别多，公共汽车开得非常慢。我本来想打车，可是一直没有出租车。最后我只好走路来公司。”经理听了，看了看外面，说：“原来是这样。路上注意安全最重要。下次天气不好的时候，你可以早点儿出门。”小李点点头说：“您说得对，我以后一定早点儿出发。”那天下班的时候，雪已经停了。小李觉得经理虽然要求很高，但是也很关心大家。",
    vi: "Tiểu Lý làm việc ở một ngân hàng, bình thường đi làm chưa bao giờ đến muộn. Nhưng thứ Hai tuần trước, anh ấy đến muộn nửa tiếng. Giám đốc hơi bực, hỏi anh: “Sao hôm nay cậu đến muộn?” Tiểu Lý trả lời: “Xin lỗi giám đốc. Sáng nay sau khi dậy, tôi thấy bên ngoài đang có tuyết rơi dày, xe trên đường rất đông, xe buýt chạy cực kỳ chậm. Lúc đầu tôi định gọi taxi, nhưng mãi không có chiếc nào. Cuối cùng tôi đành đi bộ đến công ty.” Giám đốc nghe xong, nhìn ra ngoài rồi nói: “Thì ra là vậy. Đi đường chú ý an toàn là quan trọng nhất. Lần sau thời tiết xấu thì cậu có thể ra khỏi nhà sớm hơn một chút.” Tiểu Lý gật đầu: “Anh nói đúng, sau này tôi nhất định sẽ xuất phát sớm hơn.” Lúc tan làm hôm đó, tuyết đã ngừng rơi. Tiểu Lý thấy giám đốc tuy yêu cầu cao nhưng cũng rất quan tâm mọi người."
  },
  {
    id: "s3-cook", level: 3, title: "学做中国菜", titleVi: "Học nấu món Trung Quốc",
    zh: "我来中国已经一年了，最喜欢的就是中国菜。上个周末，我的邻居张奶奶说要教我做鸡蛋面。她告诉我，这个菜很简单，差不多每个中国人都会做。首先，要把鸡蛋打在碗里，再把青菜洗干净。然后，先做鸡蛋，再放青菜和面条，最后加一点儿水。张奶奶一边做一边给我介绍，我认真地记在本子上。到我自己做的时候，我太紧张了，忘了关火，面条都变黑了，根本不能吃。张奶奶笑着说：“没关系，第一次都是这样，多练习几次就好了。”后来我又试了三次，终于做得很好吃了。现在，我经常做这个面请朋友们来吃，大家都说味道不错。我还打算跟她学做饺子呢。",
    vi: "Tôi đến Trung Quốc đã một năm, thích nhất là món ăn Trung Quốc. Cuối tuần trước, bà Trương hàng xóm nói sẽ dạy tôi nấu mì trứng. Bà bảo món này rất đơn giản, gần như người Trung Quốc nào cũng biết nấu. Trước tiên, đập trứng vào bát, rồi rửa sạch rau xanh. Sau đó, làm trứng trước, rồi cho rau và mì vào, cuối cùng thêm một ít nước. Bà Trương vừa làm vừa giới thiệu cho tôi, tôi chăm chú ghi vào vở. Đến lượt tôi tự làm, tôi căng thẳng quá, quên tắt bếp, mì cháy đen hết, hoàn toàn không ăn được. Bà Trương cười nói: “Không sao, lần đầu ai cũng vậy, luyện thêm vài lần là được.” Sau đó tôi thử thêm ba lần, cuối cùng cũng nấu ngon. Bây giờ tôi thường nấu món mì này mời bạn bè đến ăn, mọi người đều khen ngon. Tôi còn định học bà gói sủi cảo nữa."
  },
  {
    id: "s4-interview", level: 4, title: "一次面试", titleVi: "Một lần phỏng vấn",
    zh: "大学毕业以后，小张开始找工作。他投了很多份简历，终于收到一家公司的面试通知。面试前一天晚上，他紧张得睡不着觉，一直在想面试官会问什么问题。第二天，他提前半个小时到了公司。没想到，在电梯门口，他看见一位老人提着很重的箱子，看起来很吃力。小张虽然担心迟到，但还是走过去帮老人把箱子搬进了办公室。等他回到面试的房间，已经晚了五分钟。他心里很难过，觉得这次肯定没有希望了。面试开始以后，他发现坐在对面的竟然就是刚才那位老人。老人笑着说：“年轻人，专业知识可以慢慢学，但是愿意帮助别人的态度更重要。”一个星期以后，小张收到了公司的通知，他被录取了。回家的路上，他马上给妈妈打电话，把这个好消息告诉了她，妈妈听了非常高兴。这件事让他明白了一个道理：机会往往就在生活中的小事里，一个人的态度有时候比能力更重要。",
    vi: "Tốt nghiệp đại học xong, Tiểu Trương bắt đầu tìm việc. Anh gửi rất nhiều hồ sơ, cuối cùng nhận được thư mời phỏng vấn của một công ty. Tối hôm trước buổi phỏng vấn, anh căng thẳng đến mất ngủ, cứ nghĩ mãi người phỏng vấn sẽ hỏi gì. Hôm sau, anh đến công ty sớm nửa tiếng. Không ngờ ở cửa thang máy, anh thấy một ông cụ xách chiếc va-li rất nặng, trông rất vất vả. Tiểu Trương tuy lo bị muộn nhưng vẫn bước tới giúp ông mang va-li vào văn phòng. Khi anh quay lại phòng phỏng vấn thì đã muộn năm phút. Anh rất buồn, nghĩ lần này chắc chắn hết hy vọng. Buổi phỏng vấn bắt đầu, anh mới phát hiện người ngồi đối diện chính là ông cụ lúc nãy. Ông cười nói: “Chàng trai, kiến thức chuyên môn có thể học dần, nhưng thái độ sẵn lòng giúp người khác còn quan trọng hơn.” Một tuần sau, Tiểu Trương nhận được thông báo của công ty: anh đã trúng tuyển. Trên đường về, anh lập tức gọi điện báo tin vui cho mẹ, mẹ nghe xong vô cùng vui mừng. Chuyện này giúp anh hiểu ra một đạo lý: cơ hội thường nằm trong những việc nhỏ của cuộc sống, thái độ của một người đôi khi còn quan trọng hơn năng lực."
  },
  {
    id: "s4-online", level: 4, title: "网上购物的烦恼", titleVi: "Phiền toái khi mua sắm trên mạng",
    zh: "现在，越来越多的人习惯在网上购物。网上的东西种类多，价格也往往比商店便宜，而且送货上门，非常方便。我的室友小林就特别喜欢网上购物，几乎每天都有快递。不过，网上购物也有不少问题。上个月，小林在网上看中了一件大衣，照片上的颜色和样子都很漂亮，评价也不错，她马上就付了钱。可是收到以后，她发现大衣的颜色比照片上深多了，质量也很一般，穿上一点儿也不合适。她想退货，联系了好几次，对方总是让她耐心等待。最后，经过一个多星期的沟通，商家才同意退钱，但是运费得她自己出。这件事以后，小林改变了很多。她买东西之前，会仔细看其他顾客的评论，比较几家店的价格，有时候还会先去商店试一试。她常常对我说：“网上购物虽然方便，但是不能只看照片，买东西以前一定要多想一想。”我听了以后觉得很有道理，现在我在网上买东西时也会先想一想。",
    vi: "Bây giờ ngày càng nhiều người quen mua sắm trên mạng. Hàng trên mạng nhiều loại, giá cũng thường rẻ hơn cửa hàng, lại còn giao tận nhà, rất tiện. Bạn cùng phòng của tôi là Tiểu Lâm đặc biệt thích mua sắm trên mạng, gần như ngày nào cũng có hàng chuyển phát. Tuy vậy, mua sắm trên mạng cũng có không ít vấn đề. Tháng trước, Tiểu Lâm ưng một chiếc áo khoác trên mạng, màu sắc và kiểu dáng trong ảnh đều rất đẹp, đánh giá cũng tốt, cô liền trả tiền ngay. Nhưng khi nhận hàng, cô phát hiện màu áo đậm hơn trong ảnh nhiều, chất lượng cũng bình thường, mặc vào chẳng vừa chút nào. Cô muốn trả hàng, liên hệ mấy lần, bên kia lúc nào cũng bảo cô kiên nhẫn chờ. Cuối cùng, sau hơn một tuần trao đổi, người bán mới đồng ý hoàn tiền, nhưng phí vận chuyển thì cô phải tự trả. Sau chuyện này, Tiểu Lâm thay đổi rất nhiều. Trước khi mua, cô sẽ đọc kỹ nhận xét của khách khác, so sánh giá vài cửa hàng, đôi khi còn ra cửa hàng thử trước. Cô hay nói với tôi: “Mua trên mạng tuy tiện, nhưng không được chỉ nhìn ảnh, trước khi mua nhất định phải nghĩ kỹ.” Tôi nghe xong thấy rất có lý, giờ mua đồ trên mạng tôi cũng nghĩ kỹ trước."
  }
];
