// Tiếng Trung Dễ Hiểu · Truyện tranh ngữ pháp HSK 4 Hạ (phiếu 035) — nạp lười khi mở tab Ngữ pháp.
// Antigravity 16/12/2026: trọn bộ Bài 01–10 nội bộ (Bài 11–20, 31 chương) & nối GRAMMAR_COMIC_BOOKS (js/core.js).
// Kiểm tra: `node scripts/check_grammar_comics.mjs hsk4b`.
window.GRAMMAR_COMICS = window.GRAMMAR_COMICS || {};
Object.assign(window.GRAMMAR_COMICS, {
  "hsk4b-1": [
    {
      "formula": "即使 / 就是 + [Điều kiện nhượng bộ]，(也) + [Kết quả không đổi]",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy bỏ mất 也",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "即使明天天气很冷，我还是要去跑步。",
              "wrong": true,
              "vi": "Cho dù ngày mai trời rất lạnh, tôi vẫn phải đi chạy bộ."
            },
            {
              "side": "right",
              "sayVi": "Sau **即使** / **就是** phải chốt bằng phó từ **也** ở vế sau (không dùng 还是 một mình thay cho 也)!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "sayVi": "Thêm **也** vào sau chủ ngữ vế hai (hoặc đặt ngay trước động từ) nhé."
            },
            {
              "side": "right",
              "zh": "即使大家都说很难，我也要试一试。",
              "py": "Jíshǐ dàjiā dōu shuō hěn nán, wǒ yě yào shì yí shì.",
              "speak": true,
              "fn": 2,
              "vi": "Cho dù mọi người đều bảo rất khó, tôi cũng muốn thử một lần."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "锻炼身体很重要，就是再忙，也要坚持运动。",
              "py": "Duànliàn shēntǐ hěn zhòngyào, jiùshì zài máng, yě yào jiānchí yùndòng.",
              "speak": true,
              "fn": 3,
              "vi": "Rèn luyện thân thể rất quan trọng, dù có bận mấy cũng phải kiên trì vận động."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "奶奶年纪大了，可是即使退休了，她也在社区学画画儿。",
              "py": "Nǎinai niánjì dà le, kěshì jíshǐ tuìxiū le, tā yě zài shèqū xué huàhuàr.",
              "speak": true,
              "vi": "Bà nội lớn tuổi rồi, nhưng dù đã nghỉ hưu, bà vẫn học vẽ tranh ở khu dân cư."
            },
            {
              "side": "right",
              "zh": "真是活到老，学到老！",
              "py": "Zhēn shì huó dào lǎo, xué dào lǎo!",
              "speak": true,
              "vi": "Đúng là sống đến già, học đến già!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**即使……，也……** nêu giả thiết nhượng bộ cực đoan (_cho dù… cũng…_); vế sau luôn cần **也** đặt trước động từ/tính từ (và sau chủ ngữ nếu vế hai có chủ ngữ)."
        },
        {
          "mark": "*2",
          "text": "**即使** mang sắc thái trang trọng vừa phải (hay gặp trong bài viết và hội thoại lịch sự); tình huống nêu ra có thể là giả định chưa xảy ra."
        },
        {
          "mark": "*3",
          "text": "**就是……，也……** là cách nói khẩu ngữ của **即使……，也……**, rất hay đi kèm **就是再 + Tính từ** (_dù có… mấy đi nữa cũng…_)."
        }
      ]
    },
    {
      "formula": "不是 + A，而是 + B  |  ……，就是说，……",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy trộn 可是",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我不是不想去，可是真的没有时间。",
              "wrong": true,
              "vi": "Tôi không phải không muốn đi, mà là thật sự không có thời gian."
            },
            {
              "side": "right",
              "sayVi": "Để phủ định A và đính chính thẳng bằng B, cặp chuẩn là **不是……，而是……** chứ không phải **可是**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "教育的目的不是让孩子考高分，而是帮助孩子养成好习惯。",
              "py": "Jiàoyù de mùdì bú shì ràng háizi kǎo gāofēn, érshì bāngzhù háizi yǎngchéng hǎo xíguàn.",
              "speak": true,
              "fn": 2,
              "vi": "Mục đích của giáo dục không phải bắt trẻ thi điểm cao, mà là giúp trẻ hình thành thói quen tốt."
            },
            {
              "side": "right",
              "zh": "原来老师平时这么严格，不是批评我们，而是为了我们好！",
              "py": "Yuánlái lǎoshī píngshí zhème yángé, bú shì pīpíng wǒmen, érshì wèile wǒmen hǎo!",
              "speak": true,
              "vi": "Hóa ra thầy bình thường nghiêm khắc vậy không phải chê trách tụi em, mà là vì tốt cho tụi em!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "别着急动笔，就是说，先想好内容再写作文。",
              "py": "Bié zháojí dòngbǐ, jiùshì shuō, xiān xiǎnghǎo nèiróng zài xiě zuòwén.",
              "speak": true,
              "fn": 3,
              "vi": "Đừng vội đặt bút viết, nghĩa là hãy nghĩ kỹ nội dung rồi mới viết bài văn."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "你的优秀作品明天才交，就是说今晚还可以再改一遍。",
              "py": "Nǐ de yōuxiù zuòpǐn míngtiān cái jiāo, jiùshì shuō jīnwǎn hái kěyǐ zài gǎi yíbiàn.",
              "speak": true,
              "vi": "Tác phẩm xuất sắc của cậu mai mới nộp, tức là tối nay vẫn có thể sửa lại một lượt nữa."
            },
            {
              "side": "right",
              "zh": "太好了！我再认真检查一遍。",
              "py": "Tài hǎo le! Wǒ zài rènzhēn jiǎnchá yíbiàn.",
              "speak": true,
              "vi": "Tuyệt quá! Em kiểm tra kỹ lại một lượt nữa đây."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**不是 A，而是 B** phủ định hoàn toàn lựa chọn A và khẳng định B là sự thật đúng (quan hệ lựa chọn loại trừ)."
        },
        {
          "mark": "*2",
          "text": "**A** và **B** phải đồng loại ngữ pháp với nhau (cùng là danh từ, cụm động từ hoặc mệnh đề; cũng có thể đặt **不是 / 而是** đứng trước chủ ngữ khác nhau)."
        },
        {
          "mark": "*3",
          "text": "**就是说** (_tức là, nói cách khác_) dùng để giải thích lại rõ hơn hoặc rút ra kết luận dễ hiểu từ câu vừa nói."
        }
      ]
    },
    {
      "formula": "要是 + [Giả thiết]，(就) + [Kết quả]，否则 + [Hậu quả ngược lại]",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đảo chiều 否则",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "要是怕堵车，就得坐地铁，否则能按时到。",
              "wrong": true,
              "vi": "Nếu sợ tắc đường thì phải đi tàu điện ngầm, nếu không sẽ đến đúng giờ."
            },
            {
              "side": "right",
              "sayVi": "Sau **否则** (_nếu không thì_) phải là **hậu quả trái ngược** khi không làm theo lời khuyên!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "sayVi": "Nếu không đi tàu điện ngầm thì sẽ bị muộn — sửa vế sau cho đúng logic nhé:"
            },
            {
              "side": "right",
              "zh": "要是怕堵车，就得坐地铁，否则上班会迟到。",
              "py": "Yàoshi pà dǔchē, jiù děi zuò dìtiě, fǒuzé shàngbān huì chídào.",
              "speak": true,
              "fn": 2,
              "vi": "Nếu sợ tắc đường thì phải đi tàu điện ngầm, nếu không đi làm sẽ bị muộn."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "报名课程之前要看清时间，否则容易错过开课。",
              "py": "Bàomíng kèchéng zhīqián yào kànqīng shíjiān, fǒuzé róngyì cuòguò kāikè.",
              "speak": true,
              "vi": "Trước khi đăng ký khóa học phải xem kỹ thời gian, nếu không dễ bị lỡ buổi khai giảng."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我们要把数字记录下来，否则以后查资料会很麻烦。",
              "py": "Wǒmen yào bǎ shùzì jìlù xiàlái, fǒuzé yǐhòu chá zīliào huì hěn máfan.",
              "speak": true,
              "fn": 3,
              "vi": "Chúng ta phải ghi chép các con số lại, nếu không sau này tra tài liệu sẽ rất phiền."
            },
            {
              "side": "right",
              "zh": "说得对！趁现在记住，赶紧写进本子里。",
              "py": "Shuō de duì! Chèn xiànzài jìzhù, gǎnjǐn xiě jìn běnzi lǐ.",
              "speak": true,
              "vi": "Nói đúng đấy! Nhân lúc giờ còn nhớ, viết ngay vào sổ đi."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**否则** có nghĩa là _nếu không thì / bằng không_, luôn dẫn ra hệ quả tiêu cực hoặc tình huống ngược lại nếu điều kiện trước đó không được đáp ứng."
        },
        {
          "mark": "*2",
          "text": "Mẫu **要是……就……，否则……** gồm 3 nhịp rất mạch lạc: (1) Giả thiết → (2) Giải pháp cần làm → (3) Cảnh báo hậu quả."
        },
        {
          "mark": "*3",
          "text": "Vế đầu cũng có thể là câu yêu cầu/nhắc nhở trực tiếp dùng **要 / 必须 / 得**, không nhất thiết lúc nào cũng có **要是**."
        }
      ]
    },
    {
      "formula": "[Số tròn] + 来 + Lượng từ (+ Danh từ)  |  在 + [Lĩnh vực] + 方面",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đặt 来 sau số lẻ",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "教室里坐着二十三个来学生。",
              "wrong": true,
              "vi": "Trong lớp học có khoảng hơn hai mươi ba học sinh."
            },
            {
              "side": "right",
              "sayVi": "Ước lượng **来** chỉ gắn sau **số tròn chục/trăm** (十, 二十, 一百) và đứng **trước** lượng từ, không đứng sau số lẻ như 二十三!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "他体重一百三十来斤，看起来很健康。",
              "py": "Tā tǐzhòng yìbǎi sānshí lái jīn, kànqǐlái hěn jiànkāng.",
              "speak": true,
              "fn": 2,
              "vi": "Anh ấy nặng khoảng hơn một trăm ba mươi cân (tức sáu lăm kg), trông rất khỏe mạnh."
            },
            {
              "side": "right",
              "zh": "这个班有二十来个同学，大家都很羡慕你。",
              "py": "Zhège bān yǒu èrshí lái gè tóngxué, dàjiā dōu hěn xiànmù nǐ.",
              "speak": true,
              "vi": "Lớp này có khoảng hai chục bạn học, mọi người đều rất ngưỡng mộ cậu."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "成功的语言学习者，在学习态度方面往往很积极。",
              "py": "Chénggōng de yǔyán xuéxízhě, zài xuéxí tàidù fāngmiàn wǎngwǎng hěn jījí.",
              "speak": true,
              "fn": 3,
              "vi": "Người học ngôn ngữ thành công thường rất tích cực về mặt thái độ học tập."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "你在获取信息方面有什么好方法吗？",
              "py": "Nǐ zài huòqǔ xìnxī fāngmiàn yǒu shénme hǎo fāngfǎ ma?",
              "speak": true,
              "vi": "Cậu có bí quyết hay nào về mặt thu thập thông tin không?"
            },
            {
              "side": "right",
              "zh": "我每天花三十来分钟读新闻，慢慢就积累多了。",
              "py": "Wǒ měitiān huā sānshí lái fēnzhōng dú xīnwén, mànmàn jiù jīlěi duō le.",
              "speak": true,
              "vi": "Mình mỗi ngày dành khoảng ba chục phút đọc tin tức, dần dần tích lũy được nhiều."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Chữ **来** đặt sau số tròn chục/trăm/nghìn (**十来个**, **五十来分钟**, **两百来块**) nghĩa là _khoảng chừng đó_ (thường xê dịch vài đơn vị). Số lẻ như 1–9 thì dùng **几** hoặc **左右**."
        },
        {
          "mark": "*2",
          "text": "Với số có hàng đơn vị là `1–9` (như 一斤多, 三天左右), không dùng **来** trước lượng từ; còn nếu muốn nói khoảng hơn mười thì viết **十来 + Lượng từ**."
        },
        {
          "mark": "*3",
          "text": "**在 + [Chủ đề / Lĩnh vực] + 方面** dùng để khoanh vùng khía cạnh đang đánh giá (_về phương diện…_)."
        }
      ]
    }
  ],
  "hsk4b-2": [
    {
      "formula": "不怎么 + V / Adj  |  不是不 / 不能不 / 不得不 + V",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy hiểu ngược phủ định kép",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "今天下大雨，爸爸不得不去机场接客人——就是不去接的意思吧？",
              "wrong": true,
              "vi": "Hôm nay mưa to, bố bất đắc dĩ phải ra sân bay đón khách — nghĩa là không đi đón đúng không?"
            },
            {
              "side": "right",
              "sayVi": "Ngược hoàn toàn rồi! Hai lần phủ định tạo nghĩa **khẳng định mạnh**: **不得不** = _bất đắc dĩ vẫn phải làm_!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "由于天气不好，爸爸不得不改变计划，明天再去上海。",
              "py": "Yóuyú tiānqì bù hǎo, bàba bùdébù gǎibiàn jìhuà, míngtiān zài qù Shànghǎi.",
              "speak": true,
              "fn": 2,
              "vi": "Do thời tiết xấu, bố buộc phải đổi kế hoạch ngày mai mới đi Thượng Hải."
            },
            {
              "side": "right",
              "zh": "明天有期末考试，今晚我们不能不复习了。",
              "py": "Míngtiān yǒu qīmò kǎoshì, jīnwǎn wǒmen bù néng bù fùxí le.",
              "speak": true,
              "vi": "Mai có kỳ thi cuối kỳ rồi, tối nay tụi mình không thể không ôn bài được."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "他总是在图书馆看书，不怎么出去玩。",
              "py": "Tā zǒngshì zài túshūguǎn kànshū, bù zěnme chūqù wán.",
              "speak": true,
              "fn": 3,
              "vi": "Cậu ấy luôn đọc sách ở thư viện, chẳng mấy khi ra ngoài chơi."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这家店的衣服虽然打折，可是质量好像不怎么好。",
              "py": "Zhè jiā diàn de yīfu suīrán dǎzhé, kěshì zhìliàng hǎoxiàng bù zěnme hǎo.",
              "speak": true,
              "vi": "Quần áo tiệm này tuy giảm giá nhưng chất lượng có vẻ không được tốt lắm."
            },
            {
              "side": "right",
              "zh": "那我们去另一家看看吧，买衣服不能只看价格。",
              "py": "Nà wǒmen qù lìng yì jiā kànkan ba, mǎi yīfu bù néng zhǐ kàn jiàgé.",
              "speak": true,
              "vi": "Vậy tụi mình sang tiệm khác xem đi, mua quần áo không thể chỉ nhìn giá được."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Phủ định kép (**不得不** _buộc phải_, **不能不** _không thể không_, **不是不** _không phải là không_) giúp câu khẳng định **mạnh mẽ và giàu lý lẽ** hơn hẳn một câu khẳng định thông thường."
        },
        {
          "mark": "*2",
          "text": "**不得不** nhấn mạnh bị hoàn cảnh khách quan ép buộc phải làm dù không muốn; khác với **不能不** nhấn mạnh trách nhiệm hoặc lẽ tất yếu."
        },
        {
          "mark": "*3",
          "text": "**不怎么 + Động từ / Tính từ** là cách phủ định **nhẹ nhàng, uyển chuyển** (_không mấy, không lắm, ít khi_), nghe lịch sự hơn nói thẳng 不."
        }
      ]
    },
    {
      "formula": "无论 + [Đại từ nghi vấn / A还是B]，都/也 + [Kết quả]  |  为了 + [Mục tiêu] + 而 + V",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy chỉ nêu 1 lựa chọn sau 无论",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "无论明天晴天，我都要去公园跑步。",
              "wrong": true,
              "vi": "Bất kể ngày mai nắng, tôi đều phải đi công viên chạy bộ."
            },
            {
              "side": "right",
              "sayVi": "Sau **无论** phải là **ít nhất 2 khả năng** (`A 还是 B`, `A 不 A`) hoặc **đại từ nghi vấn** (`怎么`, `多少`, `谁`), không đặt 1 tình huống đơn lẻ!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "无论刮风还是下雨，爷爷每天早上都坚持去公园锻炼。",
              "py": "Wúlùn guāfēng háishi xiàyǔ, yéye měitiān zǎoshang dōu jiānchí qù gōngyuán duànliàn.",
              "speak": true,
              "fn": 2,
              "vi": "Bất kể gió hay mưa, sáng nào ông nội cũng kiên trì ra công viên tập thể dục."
            },
            {
              "side": "right",
              "zh": "只要你努力了，无论考多少分，爸爸妈妈都不会责怪你。",
              "py": "Zhǐyào nǐ nǔlì le, wúlùn kǎo duōshao fēn, bàba māma dōu bú huì zéguài nǐ.",
              "speak": true,
              "vi": "Chỉ cần con đã nỗ lực, bất kể thi được bao nhiêu điểm, bố mẹ đều sẽ không trách con."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "父母总是担心她为了节约时间而不好好吃饭。",
              "py": "Fùmǔ zǒngshì dānxīn tā wèile jiéyuē shíjiān ér bù hǎohāo chīfàn.",
              "speak": true,
              "fn": 3,
              "vi": "Bố mẹ luôn lo cô ấy vì tiết kiệm thời gian mà không chịu ăn uống tử tế."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "为了家庭更加幸福，大家学会了冷静沟通和及时道歉。",
              "py": "Wèile jiātíng gèngjiā xìngfú, dàjiā xuéhuì le lěngjìng gōutōng hé jíshí dàoqiàn.",
              "speak": true,
              "vi": "Để gia đình ngày càng hạnh phúc hơn, mọi người đã học được cách giao tiếp bình tĩnh và xin lỗi kịp thời."
            },
            {
              "side": "right",
              "zh": "为了共同的目标而一起努力，这样的家真温暖！",
              "py": "Wèile gòngtóng de mùbiāo ér yìqǐ nǔlì, zhèyàng de jiā zhēn wēnnuǎn!",
              "speak": true,
              "vi": "Cùng nhau cố gắng vì mục tiêu chung, gia đình như vậy thật ấm áp!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**无论……，都/也……** (văn viết/trang trọng hơn **不管**) yêu cầu phần điều kiện phải bao trùm mọi khả năng (**A 还是 B**, **V 不 V**, **多么 + Adj**, **什么时候**)."
        },
        {
          "mark": "*2",
          "text": "Vế kết quả sau **无论** bắt buộc đi kèm **都** hoặc **也** để chốt ý không thay đổi."
        },
        {
          "mark": "*3",
          "text": "**为了 + [Mục đích] + 而 + [Hành động]**: chữ **而** nối mượt mục đích với hành động thực hiện (có thể bỏ **而** khi nói ngắn, giữ **而** khi muốn nhấn mạnh)."
        }
      ]
    },
    {
      "formula": "Số từ + 大 / 小 / 长 + Lượng từ (+ Danh từ)  |  X是X，Y是Y",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đặt 大/小 sau lượng từ",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "夏天运动完，我喝了一杯大冰水。",
              "wrong": true,
              "vi": "Mùa hè tập xong, tôi uống một cốc nước đá lớn."
            },
            {
              "side": "right",
              "sayVi": "Để nhấn mạnh kích cỡ theo kiểu khẩu ngữ sinh động, đặt **大 / 小 / 长** **trước lượng từ**: **一大杯冰水**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "他只吃了一小口蛋糕，尝一尝味道就够了。",
              "py": "Tā zhǐ chī le yì xiǎo kǒu dàngāo, cháng yì cháng wèidào jiù gòu le.",
              "speak": true,
              "fn": 2,
              "vi": "Cậu ấy chỉ ăn một miếng nhỏ bánh ngọt, nếm thử mùi vị là đủ rồi."
            },
            {
              "side": "right",
              "zh": "今天真热，回来先喝一大杯凉水吧！",
              "py": "Jīntiān zhēn rè, huílái xiān hē yí dà bēi liángshuǐ ba!",
              "speak": true,
              "vi": "Hôm nay nóng thật, về tới nhà uống trước một cốc to nước mát đi!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "朋友是朋友，生意是生意，还是把事情说明白。",
              "py": "Péngyou shì péngyou, shēngyi shì shēngyi, háishi bǎ shìqing shuō míngbai.",
              "speak": true,
              "fn": 3,
              "vi": "Bạn bè là bạn bè, làm ăn là làm ăn, vẫn nên nói rõ ràng mọi chuyện."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "工作是工作，生活是生活，回家后别老发脾气。",
              "py": "Gōngzuò shì gōngzuò, shēnghuó shì shēnghuó, huíjiā hòu bié lǎo fā píqi.",
              "speak": true,
              "vi": "Công việc là công việc, cuộc sống là cuộc sống, về nhà rồi đừng hay cáu giận."
            },
            {
              "side": "right",
              "zh": "有道理！分清这两件事，家里才会更和气。",
              "py": "Yǒu dàolǐ! Fēnqīng zhè liǎng jiàn shì, jiālǐ cái huì gèng héqi.",
              "speak": true,
              "vi": "Có lý! Phân biệt rạch ròi hai việc này thì trong nhà mới hòa thuận hơn được."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**Số từ + Tính từ đơn (大/小/长/厚…) + Lượng từ** nhấn mạnh trực tiếp cảm giác nhiều/ít/to/nhỏ của người nói (**一大碗面**, **一小段路**, **一整天**)."
        },
        {
          "mark": "*2",
          "text": "Chữ **一** biến điệu theo thanh của tính từ đứng liền sau: trước thanh 4 đọc **yí** (_yí dà bēi_), trước thanh 3 đọc **yì** (_yì xiǎo kǒu_)."
        },
        {
          "mark": "*3",
          "text": "**X 是 X，Y 是 Y** nhấn mạnh hai phạm trù độc lập, không để chuyện này làm rối chuyện kia (**一是一，二是二**, **工作是工作，休息是休息**)."
        }
      ]
    }
  ],
  "hsk4b-3": [
    {
      "formula": "怎么 + 都/也 + 不/没 + V  |  一 + Lượng từ + 比 + 一 + Lượng từ + Adj",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy bỏ quên 都/也",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我在动物园等了半天，那只熊猫怎么不出来。",
              "wrong": true,
              "vi": "Tôi đợi ở sở thú nửa ngày trời, con gấu trúc kia sao mãi chẳng ra."
            },
            {
              "side": "right",
              "sayVi": "Để nhấn mạnh _làm cách nào cũng không được_, giữa **怎么** và **不/没** cần có **都** hoặc **也**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "那只熊猫怎么都不出来，小朋友们只好先去看猴子了。",
              "py": "Nà zhī xióngmāo zěnme dōu bù chūlái, xiǎopéngyoumen zhǐhǎo xiān qù kàn hóuzi le.",
              "speak": true,
              "fn": 2,
              "vi": "Con gấu trúc kia thế nào cũng không chịu ra, các bạn nhỏ đành đi xem khỉ trước vậy."
            },
            {
              "side": "right",
              "zh": "说明书我看来看去，可是怎么也看不懂。",
              "py": "Shuōmíngshū wǒ kàn lái kàn qù, kěshì zěnme yě kàn bu dǒng.",
              "speak": true,
              "vi": "Tờ hướng dẫn sử dụng tôi xem đi xem lại mà làm sao cũng không hiểu nổi."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "这家店里的杯子一个比一个漂亮，我都不知道选哪个了。",
              "py": "Zhè jiā diàn lǐ de bēizi yígè bǐ yígè piàoliang, wǒ dōu bù zhīdào xuǎn nǎge le.",
              "speak": true,
              "fn": 3,
              "vi": "Cốc ở tiệm này chiếc sau lại đẹp hơn chiếc trước, tôi chẳng biết chọn cái nào nữa."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "过年的时候，街道上一年比一年热闹！",
              "py": "Guònián de shíhou, jiēdào shàng yì nián bǐ yì nián rènao!",
              "speak": true,
              "vi": "Dịp Tết, trên đường phố năm sau lại náo nhiệt hơn năm trước!"
            },
            {
              "side": "right",
              "zh": "全家人团圆的日子一天比一天近了，真让人期待。",
              "py": "Quán jiārén tuányuán de rìzi yì tiān bǐ yì tiān jìn le, zhēn ràng rén qīdài.",
              "speak": true,
              "vi": "Ngày cả nhà đoàn viên mỗi ngày một gần rồi, thật khiến người ta mong chờ."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**怎么 + 都/也 + 不/没 + Động từ** nhấn mạnh sự bất lực hoặc bất ngờ dù đã thử nhiều cách (_làm thế nào cũng chẳng…_)."
        },
        {
          "mark": "*2",
          "text": "Không dùng **不怎么** ở đây: **不怎么** là _không lắm_, còn **怎么都/也不** mới là _làm cách nào cũng không_."
        },
        {
          "mark": "*3",
          "text": "**一 + Lượng từ + 比 + 一 + Lượng từ + Tính từ** miêu tả cấp độ tăng dần qua từng đơn vị/thời gian (**一天比一天热**, **一次比一次好**)."
        }
      ]
    },
    {
      "formula": "大约 + [Số / Thời gian]  ≠  [Số / Thời gian] + 左右  |  作为 + [Vai trò]",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy chồng 大约 với 左右",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "火车大约七点半左右就到北京了。",
              "wrong": true,
              "vi": "Tàu hỏa khoảng chừng bảy giờ rưỡi sẽ tới Bắc Kinh."
            },
            {
              "side": "right",
              "sayVi": "Không kẹp **大约** và **左右** chung một con số! Chọn một trong hai: **大约** đứng trước, **左右** đứng sau.",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "早上五点左右他们就上了高铁，大约七点到了北京。",
              "py": "Zǎoshang wǔ diǎn zuǒyòu tāmen jiù shàng le gāotiě, dàyuē qī diǎn dào le Běijīng.",
              "speak": true,
              "fn": 2,
              "vi": "Khoảng năm giờ sáng họ đã lên tàu cao tốc, tầm bảy giờ tới Bắc Kinh."
            },
            {
              "side": "right",
              "zh": "记住位置就不会弄混了：大约在前面，左右在后面！",
              "py": "Jìzhù wèizhì jiù bú huì nònghùn le: dàyuē zài qiánmiàn, zuǒyòu zài hòumiàn!",
              "speak": true,
              "vi": "Nhớ vị trí thì sẽ không bị nhầm nữa: 大约 ở đằng trước, 左右 ở đằng sau!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "作为一部传统电视剧，它的故事非常打动人。",
              "py": "Zuòwéi yí bù chuántǒng diànshìjù, tā de gùshi fēicháng dǎdòng rén.",
              "speak": true,
              "fn": 3,
              "vi": "Là một bộ phim truyền hình mang nét truyền thống, câu chuyện của nó rất lay động lòng người."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "作为新产品，这个手机不仅样子好看，价格也不高。",
              "py": "Zuòwéi xīn chǎnpǐn, zhège shǒujī bùjǐn yàngzi hǎokàn, jiàgé yě bù gāo.",
              "speak": true,
              "vi": "Là sản phẩm mới, chiếc điện thoại này không chỉ đẹp mã mà giá cũng không cao."
            },
            {
              "side": "right",
              "zh": "难怪目前在街道这边的店里卖得那么火！",
              "py": "Nánguài mùqián zài jiēdào zhèbiān de diàn lǐ mài de nàme huǒ!",
              "speak": true,
              "vi": "Thảo nào hiện tại ở cửa hàng bên phố này bán chạy thế!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**大约** (phó từ) đứng **trước** số lượng hoặc mốc thời gian; **左右** (phương vị từ) đứng **sau**. Tuyệt đối không dùng cả hai cùng lúc."
        },
        {
          "mark": "*2",
          "text": "**左右** dùng cho số lượng, tuổi tác, giờ giấc (**三十岁左右**, **两点左右**); khi nói khoảng độ dài ngắn thời gian không tròn cũng dùng rất tự nhiên (**一个星期左右**)."
        },
        {
          "mark": "*3",
          "text": "**作为 + Danh từ (vai trò / thân phận / tính chất)** đứng đầu vế câu để nêu góc nhìn hay trách nhiệm của chủ thể."
        }
      ]
    },
    {
      "formula": "稍 / 稍微 + Adj / V (+ 一点儿 / 一下)  |  X也得X，不X也得X",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy gắn 一点儿 sau 稍",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "请稍等一点儿，剧院马上就开门了。",
              "wrong": true,
              "vi": "Xin đợi thêm một chút, nhà hát sắp mở cửa ngay đây."
            },
            {
              "side": "right",
              "sayVi": "**稍** đi gọn trước từ đơn (**稍等**, **稍慢**), không kéo thêm 一点儿! Muốn có 一点儿/一下 thì dùng **稍微**.",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "您可以说得稍微慢一点儿吗？我听得不太清楚。",
              "py": "Nín kěyǐ shuō de shāowēi màn yìdiǎnr ma? Wǒ tīng de bú tài qīngchu.",
              "speak": true,
              "fn": 2,
              "vi": "Ngài có thể nói chậm hơn một chút được không ạ? Tôi nghe chưa được rõ lắm."
            },
            {
              "side": "right",
              "zh": "请您稍等，我马上帮您查一下演出时间。",
              "py": "Qǐng nín shāo děng, wǒ mǎshàng bāng nín chá yíxià yǎnchū shíjiān.",
              "speak": true,
              "vi": "Xin ngài đợi một lát, tôi tra ngay giờ biểu diễn giúp ngài."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "公司有规定，这个任务干也得干，不干也得干。",
              "py": "Gōngsī yǒu guīdìng, zhège rènwu gàn yě děi gàn, bú gàn yě děi gàn.",
              "speak": true,
              "fn": 3,
              "vi": "Công ty có quy định, nhiệm vụ này làm cũng phải làm, không làm cũng phải làm."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "天气太冷了，今天不想穿毛衣也得穿！",
              "py": "Tiānqì tài lěng le, jīntiān bù xiǎng chuān máoyī yě děi chuān!",
              "speak": true,
              "vi": "Trời lạnh quá rồi, hôm nay không muốn mặc áo len cũng phải mặc!"
            },
            {
              "side": "right",
              "zh": "对呀，感冒的话，苦药喝也得喝，不喝也得喝。",
              "py": "Duì ya, gǎnmào dehuà, kǔ yào hē yě děi hē, bù hē yě děi hē.",
              "speak": true,
              "vi": "Đúng đấy, nếu bị cảm thì thuốc đắng uống cũng phải uống, không uống cũng phải uống."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**稍** thiên về văn viết gọn trước động/tính từ (**稍等**, **稍后**, **稍有变化**); còn **稍微** dùng thoải mái trong khẩu ngữ và thường kết hợp **一点儿 / 一下 / 有点儿** ở sau."
        },
        {
          "mark": "*2",
          "text": "**稍微 + Tính từ + 一点儿** giúp câu yêu cầu nghe lịch sự, mềm mại hơn rất nhiều so với nói cộc lốc."
        },
        {
          "mark": "*3",
          "text": "**X 也得 X，不 X 也得 X** nhấn mạnh tính bắt buộc không còn đường lui (chữ 得 đọc **děi** = _phải_)."
        }
      ]
    }
  ],
  "hsk4b-4": [
    {
      "formula": "究竟 (câu hỏi truy vấn)  |  首先……，然后 / 其次……",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy dùng 究竟 ở câu kể",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "店员的态度很好，所以究竟他买了一辆电动车。",
              "wrong": true,
              "vi": "Thái độ nhân viên rất tốt, nên rốt cuộc anh ấy đã mua một chiếc xe đạp điện."
            },
            {
              "side": "right",
              "sayVi": "**究竟** dùng để **truy vấn trong câu hỏi** (hoặc vế câu chứa nghi vấn), không dùng thay cho 最后/终于 ở câu kể bình thường!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我一直没找到他，他究竟去哪里了呢？",
              "py": "Wǒ yìzhí méi zhǎodào tā, tā jiūjìng qù nǎlǐ le ne?",
              "speak": true,
              "fn": 2,
              "vi": "Tôi tìm mãi không thấy anh ấy, rốt cuộc anh ấy đi đâu rồi nhỉ?"
            },
            {
              "side": "right",
              "zh": "你究竟喜欢哪一种颜色？仔细想想再决定。",
              "py": "Nǐ jiūjìng xǐhuan nǎ yì zhǒng yánsè? Zǐxì xiǎngxiang zài juédìng.",
              "speak": true,
              "vi": "Rốt cuộc cậu thích màu nào? Nghĩ kỹ rồi hãy quyết định."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "请大家首先读一遍课文，然后完成课后练习。",
              "py": "Qǐng dàjiā shǒuxiān dú yíbiàn kèwén, ránhòu wánchéng kèhòu liànxí.",
              "speak": true,
              "fn": 3,
              "vi": "Mời mọi người trước tiên đọc qua bài khóa một lượt, sau đó hoàn thành bài tập cuối bài."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "挑商品时，首先要看质量，其次再比较价格是否低于预算。",
              "py": "Tiāo shāngpǐn shí, shǒuxiān yào kàn zhìliàng, qícì zài bǐjiào jiàgé shìfǒu dīyú yùsuàn.",
              "speak": true,
              "vi": "Khi chọn hàng hóa, trước hết phải xem chất lượng, tiếp theo mới so sánh xem giá có thấp hơn ngân sách không."
            },
            {
              "side": "right",
              "zh": "对了！合适才买，不要因为降价就急着下单。",
              "py": "Duì le! Héshì cái mǎi, búyào yīnwèi jiàngjià jiù jízhe xiàdān.",
              "speak": true,
              "vi": "Đúng rồi! Hợp mới mua, đừng vì giảm giá mà vội đặt hàng."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Phó từ **究竟** chỉ xuất hiện trong câu nghi vấn có đại từ hỏi (**谁**, **哪儿**, **怎么**, **什么**) hoặc câu gián tiếp mang từ nghi vấn (như _我想知道他究竟去哪儿了_)."
        },
        {
          "mark": "*2",
          "text": "Khi đứng trước chủ ngữ, **究竟** nhấn toàn câu hỏi; đứng sau chủ ngữ (**他究竟去哪儿了**) nhấn trực tiếp phần hành động/địa điểm đang thắc mắc."
        },
        {
          "mark": "*3",
          "text": "**首先……，然后……** nêu trình tự thời gian các bước làm; **首先……，其次……** liệt kê các ý theo mức độ quan trọng từ chính đến phụ."
        }
      ]
    },
    {
      "formula": "[Lý do 1]，加上 + [Lý do 2]，[Kết quả]  |  对于 + [Đối tượng]，[Nhận xét]",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy bỏ chủ ngữ sau 对于",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "对于这件事，很同意你的做法。",
              "wrong": true,
              "vi": "Đối với chuyện này, rất đồng ý cách làm của bạn."
            },
            {
              "side": "right",
              "sayVi": "Cụm **对于……** chỉ là giới từ nêu đối tượng — vế sau vẫn cần **chủ ngữ** rõ ràng (**大家 / 我**) đứng trước động từ!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "对于他的态度，顾客们都觉得很满意。",
              "py": "Duìyú tā de tàidù, gùkèmen dōu juéde hěn mǎnyì.",
              "speak": true,
              "fn": 2,
              "vi": "Đối với thái độ của anh ấy, các khách hàng đều cảm thấy rất hài lòng."
            },
            {
              "side": "right",
              "zh": "我对网购也很关注，对于价格变化更是每天都看。",
              "py": "Wǒ duì wǎnggòu yě hěn guānzhù, duìyú jiàgé biànhuà gèng shì měitiān dōu kàn.",
              "speak": true,
              "vi": "Mình cũng rất quan tâm mua sắm online, đối với biến động giá cả lại càng xem mỗi ngày."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "这里交通很方便，加上房租便宜，很多年轻人都来租房。",
              "py": "Zhèlǐ jiāotōng hěn fāngbiàn, jiāshàng fángzū piányi, hěn duō niánqīngrén dōu lái zūfáng.",
              "speak": true,
              "fn": 3,
              "vi": "Ở đây giao thông rất tiện, cộng thêm tiền thuê nhà rẻ nên rất nhiều bạn trẻ tới thuê."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这辆电动车本来就省电，加上现在降价了，我马上就买！",
              "py": "Zhè liàng diàndòngchē běnlái jiù shěngdiàn, jiāshàng xiànzài jiàngjià le, wǒ mǎshàng jiù mǎi!",
              "speak": true,
              "vi": "Chiếc xe đạp điện này vốn dĩ đã tiết kiệm điện, cộng thêm giờ đang giảm giá nữa, tôi mua ngay đây!"
            },
            {
              "side": "right",
              "zh": "确实划算，暂时找不到比这更好的选择啦。",
              "py": "Quèshí huásuàn, zànshí zhǎo bu dào bǐ zhè gèng hǎo de xuǎnzé la.",
              "speak": true,
              "vi": "Đúng là hời thật, tạm thời không tìm được lựa chọn nào tốt hơn thế nữa đâu."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**对于 + Danh từ / Cụm từ** đưa đối tượng nhận xét lên đầu câu hoặc đặt sau chủ ngữ (**我对于这个问题…**), nhưng không bao giờ làm thay vai trò chủ ngữ cho động từ chính."
        },
        {
          "mark": "*2",
          "text": "**对于** dùng để đánh giá sự việc, thái độ, vấn đề; khi nói về người hướng hành động tới người khác thì dùng **对** (**对我很好**), không dùng **对于我很好**."
        },
        {
          "mark": "*3",
          "text": "**加上** nối thêm nguyên nhân hoặc điều kiện bổ sung cùng chiều với vế trước, đẩy tới kết quả tự nhiên ở vế cuối."
        }
      ]
    },
    {
      "formula": "Chủ ngữ + 表扬/批评 + Ai + Việc gì  |  [Cách làm đơn giản] + 就是了",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đặt nhầm 了 với 就是了",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我刚才把电脑关了就是。",
              "wrong": true,
              "vi": "Tôi vừa nãy đã tắt máy tính là xong thôi."
            },
            {
              "side": "right",
              "sayVi": "**……就是了** dùng để **khuyên / trấn an phương án đơn giản** (nên làm vậy là ổn), giữ trọn chữ **了** ở cuối và không dùng kể việc đã xong!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "如果想节约用电，夏天把空调温度调高两度就是了。",
              "py": "Rúguǒ xiǎng jiéyuē yòngdiàn, xiàtiān bǎ kōngtiáo wēndù tiáogāo liǎng dù jiùshì le.",
              "speak": true,
              "fn": 2,
              "vi": "Nếu muốn tiết kiệm điện, mùa hè chỉnh nhiệt độ điều hòa tăng thêm hai độ là được thôi."
            },
            {
              "side": "right",
              "zh": "车停在门外不放心的话，下楼看一眼就是了。",
              "py": "Chē tíng zài ménwài bú fàngxīn dehuà, xià lóu kàn yì yǎn jiùshì le.",
              "speak": true,
              "vi": "Để xe ngoài cửa không yên tâm thì xuống lầu ngó một cái là xong thôi."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "今天老师表扬王明主动打扫教室，大家都很高兴。",
              "py": "Jīntiān lǎoshī biǎoyáng Wáng Míng zhǔdòng dǎsǎo jiàoshì, dàjiā dōu hěn gāoxìng.",
              "speak": true,
              "fn": 3,
              "vi": "Hôm nay thầy giáo khen Vương Minh chủ động dọn lớp, mọi người đều rất vui."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "负责人批评他工作不够仔细，抱歉，他以后一定会改。",
              "py": "Fùzérén pīpíng tā gōngzuò bú gòu zǐxì, bàoqiàn, tā yǐhòu yídìng huì gǎi.",
              "speak": true,
              "vi": "Người phụ trách phê bình cậu ấy làm việc chưa đủ cẩn thận, xin lỗi, sau này cậu ấy nhất định sẽ sửa."
            },
            {
              "side": "right",
              "zh": "知错能改就好，下次按清单仔细核对一遍就是了！",
              "py": "Zhī cuò néng gǎi jiù hǎo, xià cì àn qīngdān zǐxì héduì yíbiàn jiùshì le!",
              "speak": true,
              "vi": "Biết lỗi sửa được là tốt rồi, lần sau cứ theo bảng kê đối chiếu kỹ một lượt là ổn thôi!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**[Cụm động từ] + 就是了** có nghĩa _cứ làm vậy là được / là xong thôi_, mang ngữ khí nhẹ nhàng, giải quyết vấn đề gọn lẹ."
        },
        {
          "mark": "*2",
          "text": "Không được tách rời hay bỏ **了** ở cuối **就是了** khi câu mang nghĩa khuyên nhủ/trấn an này."
        },
        {
          "mark": "*3",
          "text": "**表扬 / 批评 + Người + Động từ / Cụm hành động** là câu kiêm ngữ: người ở giữa vừa là đối tượng được khen/chê, vừa là chủ thể thực hiện hành động phía sau."
        }
      ]
    }
  ],
  "hsk4b-5": [
    {
      "formula": "再也不 / 再也没 + V  |  由 + [Người phụ trách] + V",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy trộn 再也不 với 再也没",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "从去年毕业以后，我再也不见过他。",
              "wrong": true,
              "vi": "Từ sau khi tốt nghiệp năm ngoái, tôi không bao giờ gặp lại anh ấy nữa."
            },
            {
              "side": "right",
              "sayVi": "Kể trải nghiệm chưa từng lặp lại **từ một mốc quá khứ tới giờ** phải dùng **再也没 + V + 过**, không dùng 再也不!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "对不起，我以后去面试再也不迟到了！",
              "py": "Duìbuqǐ, wǒ yǐhòu qù miànshì zài yě bù chídào le!",
              "speak": true,
              "fn": 2,
              "vi": "Xin lỗi, sau này đi phỏng vấn tôi không bao giờ đến muộn nữa!"
            },
            {
              "side": "right",
              "zh": "自从换了新工作，他再也没加过那么晚的班。",
              "py": "Zìcóng huàn le xīn gōngzuò, tā zài yě méi jiā guo nàme wǎn de bān.",
              "speak": true,
              "vi": "Kể từ khi đổi công việc mới, anh ấy chưa từng tăng ca muộn như vậy nữa."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "这次招聘笔试的安排，究竟由谁来负责呢？",
              "py": "Zhè cì zhāopìn bǐshì de ānpái, jiūjìng yóu shuí lái fùzé ne?",
              "speak": true,
              "fn": 3,
              "vi": "Việc sắp xếp bài thi viết tuyển dụng lần này rốt cuộc do ai phụ trách nhỉ?"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "实习期间的小组任务由负责人统一安排，大家别紧张。",
              "py": "Shíxí qījiān de xiǎozǔ rènwu yóu fùzérén tǒngyī ānpái, dàjiā bié jǐnzhāng.",
              "speak": true,
              "vi": "Nhiệm vụ nhóm trong thời gian thực tập do người phụ trách sắp xếp thống nhất, mọi người đừng căng thẳng."
            },
            {
              "side": "right",
              "zh": "收到这个好消息我特别激动，一定认真做好应聘准备！",
              "py": "Shōudào zhège hǎo xiāoxi wǒ tèbié jīdòng, yídìng rènzhēn zuòhǎo yìngpìn zhǔnbèi!",
              "speak": true,
              "vi": "Nhận được tin vui này em rất phấn khích, nhất định chuẩn bị ứng tuyển thật kỹ!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**再也不 + V (+ 了)** biểu thị quyết tâm từ nay về sau không lặp lại; **再也没 + V (+ 过)** kể thực tế từ mốc quá khứ đến hiện tại chưa xảy ra lần nữa."
        },
        {
          "mark": "*2",
          "text": "Không bao giờ dùng **再也不……过**; hễ câu có trợ từ trải nghiệm **过** hoặc kể chuyện đã qua thì đi với **再也没**."
        },
        {
          "mark": "*3",
          "text": "**由 + [Người / Cơ quan] + (来) + Động từ** chỉ rõ đối tượng đảm nhiệm, thực hiện việc gì (_do ai phụ trách / làm_)."
        }
      ]
    },
    {
      "formula": "Chủ ngữ + 把 + Tân ngữ + V(一/了)V  |  A + 不如 + B (+ Tính từ)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đặt 了 sai chỗ trong 把+V了V",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我去理发店把头发理理了。",
              "wrong": true,
              "vi": "Tôi ra tiệm cắt tóc tỉa lại đầu tóc rồi."
            },
            {
              "side": "right",
              "sayVi": "Động từ lặp lại đã hoàn thành kẹp **了** vào **giữa hai chữ V**: **把头发理了理**, không đặt 了 ra sau cùng!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "面试前，我把简历认真改了改，又把自我介绍练了一练。",
              "py": "Miànshì qián, wǒ bǎ jiǎnlì rènzhēn gǎi le gǎi, yòu bǎ zìwǒ jièshào liàn le yí liàn.",
              "speak": true,
              "fn": 2,
              "vi": "Trước khi phỏng vấn, tôi sửa qua hồ sơ cẩn thận một chút, lại tập giới thiệu bản thân một lượt."
            },
            {
              "side": "right",
              "zh": "把职业规划再想一想，面试时回答会更有条理！",
              "py": "Bǎ zhíyè guīhuà zài xiǎng yì xiǎng, miànshì shí huídá huì gèng yǒu tiáolǐ!",
              "speak": true,
              "vi": "Nghĩ lại kế hoạch nghề nghiệp một chút nữa, lúc phỏng vấn trả lời sẽ mạch lạc hơn!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "光看笔试成绩不如直接参加实习学得多。",
              "py": "Guāng kàn bǐshì chéngjì bùrú zhíjiē cānjiā shíxí xué de duō.",
              "speak": true,
              "fn": 3,
              "vi": "Chỉ nhìn điểm thi viết không học được nhiều bằng trực tiếp tham gia thực tập."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这家店的零花钱预算不如那家公司给的高，可是氛围更好。",
              "py": "Zhè jiā diàn de línghuāqián yùsuàn bùrú nà jiā gōngsī gěi de gāo, kěshì fēnwéi gèng hǎo.",
              "speak": true,
              "vi": "Mức trợ cấp tiệm này không cao bằng công ty kia trả, nhưng bầu không khí tốt hơn."
            },
            {
              "side": "right",
              "zh": "考虑清楚自己的需要最重要，适合自己的才是最好的。",
              "py": "Kǎolǜ qīngchu zìjǐ de xūyào zuì zhòngyào, shìhé zìjǐ de cái shì zuì hǎo de.",
              "speak": true,
              "vi": "Cân nhắc rõ nhu cầu bản thân mới quan trọng nhất, hợp với mình mới là tốt nhất."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Động từ lặp kiểu **V了V** (đã làm qua, nhẹ nhàng) và **V一V** (sắp/thử làm nhanh) đặt trực tiếp sau **把 + Tân ngữ** mà không thêm kết quả dài."
        },
        {
          "mark": "*2",
          "text": "Dạng **把 + O + V(一)V** chỉ dùng cho động tác đơn âm tiết hoặc ít phức tạp (như 理, 改, 练, 想, 擦), giúp giọng văn nhẹ nhàng, tự nhiên."
        },
        {
          "mark": "*3",
          "text": "**A 不如 B (+ Tính từ/Vị ngữ)** diễn tả _A không bằng B_ (tính từ sau B giữ nguyên dạng khẳng định bình thường, không thêm 不)."
        }
      ]
    },
    {
      "formula": "S + 让/叫 + Tác nhân + V + KQ  |  紧缩复句 (Không liên từ)  |  还 + × + 呢",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy động từ đứng trơ sau 让/叫",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我的笔记本让同学拿。",
              "wrong": true,
              "vi": "Quyển sổ của tôi bị bạn học cầm."
            },
            {
              "side": "right",
              "sayVi": "Câu bị động với **让 / 叫** phải có **tác nhân đứng sau 让/叫** và **động từ không được đứng trơ** (cần 了/bổ ngữ như 拿走了)!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我的笔记本让同桌不小心拿走了，暂时没法儿记笔记。",
              "py": "Wǒ de bǐjìběn ràng tóngzhuō bù xiǎoxīn názǒu le, zànshí méifǎr jì bǐjì.",
              "speak": true,
              "fn": 2,
              "vi": "Quyển vở của tôi bị bạn cùng bàn vô tình cầm nhầm mất rồi, tạm thời không ghi chép được."
            },
            {
              "side": "right",
              "zh": "工作上的事不懂就问，老同事都很愿意帮忙。",
              "py": "Gōngzuò shàng de shì bù dǒng jiù wèn, lǎo tóngshì dōu hěn yuànyì bāngmáng.",
              "speak": true,
              "vi": "Chuyện công việc không hiểu thì hỏi ngay, các đồng nghiệp cũ đều rất sẵn lòng giúp đỡ."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "还美食家呢，你上次介绍的那家店又贵又难吃！",
              "py": "Hái měishíjiā ne, nǐ shàng cì jièshào de nà jiā diàn yòu guì yòu nánchī!",
              "speak": true,
              "fn": 3,
              "vi": "Còn bày đặt sành ăn cơ đấy, quán lần trước cậu giới thiệu vừa đắt vừa dở!"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "还减肥呢，冰箱里的蛋糕都叫你吃光了！",
              "py": "Hái jiǎnféi ne, bīngxiāng lǐ de dàngāo dōu jiào nǐ chīguāng le!",
              "speak": true,
              "vi": "Còn giảm cân cơ đấy, bánh ngọt trong tủ lạnh bị cậu ăn sạch bách rồi kìa!"
            },
            {
              "side": "right",
              "zh": "哈哈，下周再减！想吃就吃，不想吃就不吃嘛。",
              "py": "Hāhā, xià zhōu zài jiǎn! Xiǎng chī jiù chī, bù xiǎng chī jiù bù chī ma.",
              "speak": true,
              "vi": "Haha, tuần sau giảm tiếp! Muốn ăn thì ăn, không muốn ăn thì thôi mà."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Khác với **被** có thể bỏ tác nhân (**被拿走了**), bị động khẩu ngữ với **让 / 叫** bắt buộc phải nêu rõ tác nhân (**让小李拿走了**, không nói _让拿走了_)."
        },
        {
          "mark": "*2",
          "text": "Câu rút gọn không liên từ (**紧缩复句**): hai vế nối trực tiếp bằng **就** hoặc đối ứng ngắn gọn như **不懂就问**, **你去我就去**, **你不怕我怕**."
        },
        {
          "mark": "*3",
          "text": "**还 + [Danh từ / Động từ] + 呢** là khẩu ngữ phản bác hài hước hoặc mỉa mai nhẹ (_còn bày đặt… cơ đấy_)."
        }
      ]
    }
  ],
  "hsk4b-6": [
    {
      "formula": "Chủ ngữ + 把 + Tân ngữ + V + 了  |  ……，并且……",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy dùng danh từ phiếm định sau 把",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "快出门了，我把一盏灯关了。",
              "wrong": true,
              "vi": "Sắp ra ngoài rồi, tôi tắt một cái đèn rồi."
            },
            {
              "side": "right",
              "sayVi": "Tân ngữ sau **把** phải **xác định** (cả hai người đều biết cái nào)! Dùng **把灯关了** hoặc **把那盏灯关了**, tránh 一 + Lượng từ vô định!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我把身份证办好了，把出国材料也准备齐了。",
              "py": "Wǒ bǎ shēnfènzhèng bànhǎo le, bǎ chūguó cáiliào yě zhǔnbèi qí le.",
              "speak": true,
              "fn": 2,
              "vi": "Tôi làm xong thẻ căn cước rồi, hồ sơ xuất cảnh cũng chuẩn bị đủ rồi."
            },
            {
              "side": "right",
              "zh": "太棒了！那你把房间里的灯也关了吧，我们出发！",
              "py": "Tài bàng le! Nà nǐ bǎ fángjiān lǐ de dēng yě guān le ba, wǒmen chūfā!",
              "speak": true,
              "vi": "Tuyệt lắm! Vậy cậu tắt luôn đèn trong phòng đi, tụi mình xuất phát!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "人们的生活水平提高了，并且生活方式也变化很大。",
              "py": "Rénmen de shēnghuó shuǐpíng tígāo le, bìngqiě shēnghuó fāngshì yě biànhuà hěn dà.",
              "speak": true,
              "fn": 3,
              "vi": "Mức sống của mọi người đã nâng cao, đồng thời lối sống cũng thay đổi rất lớn."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "公司调整了工作安排，并且提前通知了每个人。",
              "py": "Gōngsī tiáozhěng le gōngzuò ānpái, bìngqiě tíqián tōngzhī le měi gè rén.",
              "speak": true,
              "vi": "Công ty đã điều chỉnh lịch làm việc, đồng thời thông báo trước cho từng người."
            },
            {
              "side": "right",
              "zh": "关键时刻沟通清楚，大家才更容易接受变化。",
              "py": "Guānjiàn shíkè gōutōng qīngchu, dàjiā cái gèng róngyì jiēshòu biànhuà.",
              "speak": true,
              "vi": "Thời điểm then chốt trao đổi rõ ràng thì mọi người mới dễ chấp nhận thay đổi."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Mẫu **把 + O + V + 了** nhấn mạnh xử lý dứt điểm một đối tượng xác định (**把灯关了**, **把门锁了**, **把预约取消了**); tân ngữ sau **把** cần xác định cụ thể."
        },
        {
          "mark": "*2",
          "text": "Không phải động từ nào cũng dùng được với **把**: các động từ tri giác/tâm lý như **知道**, **喜欢**, **觉得**, **有** không đi trong câu chữ **把**."
        },
        {
          "mark": "*3",
          "text": "**并且** nối hai tính chất song song hoặc hai hành động bổ sung tiếp nối cùng chiều (sắc thái trang trọng hơn **而且** một chút)."
        }
      ]
    },
    {
      "formula": "说不定 + Mệnh đề  |  Chủ ngữ + 却 + V / Adj",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đặt 却 trước chủ ngữ",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "原本定好明天出发，却我们突然取消了计划。",
              "wrong": true,
              "vi": "Vốn đã định ngày mai xuất phát, thế nhưng chúng tôi đột nhiên hủy kế hoạch."
            },
            {
              "side": "right",
              "sayVi": "**却** là **phó từ**, bắt buộc đứng **SAU chủ ngữ** (**我们却……**), không đứng trước chủ ngữ như 但是!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "他通过了面试，却一点儿也不激动。",
              "py": "Tā tōngguò le miànshì, què yìdiǎnr yě bù jīdòng.",
              "speak": true,
              "fn": 2,
              "vi": "Cậu ấy đỗ phỏng vấn rồi, thế mà chẳng hề xúc động chút nào."
            },
            {
              "side": "right",
              "zh": "会议本来要推迟，后来却决定按原计划进行了。",
              "py": "Huìyì běnlái yào tuīchí, hòulái què juédìng àn yuán jìhuà jìnxíng le.",
              "speak": true,
              "vi": "Cuộc họp vốn định hoãn lại, sau đó thế mà lại quyết định tiến hành theo kế hoạch ban đầu."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "别灰心，你再试一次，说不定就成功了！",
              "py": "Bié huīxīn, nǐ zài shì yí cì, shuōbudìng jiù chénggōng le!",
              "speak": true,
              "fn": 3,
              "vi": "Đừng nản lòng, cậu thử lại một lần nữa xem, biết đâu lại thành công đấy!"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "计划赶不上变化，明天说不定还会下大雨呢。",
              "py": "Jìhuà gǎnbushàng biànhuà, míngtiān shuōbudìng hái huì xià dàyǔ ne.",
              "speak": true,
              "vi": "Kế hoạch không đuổi kịp thay đổi, ngày mai biết đâu còn mưa to đấy."
            },
            {
              "side": "right",
              "zh": "那我们提前准备两套方案，心里就踏实多了。",
              "py": "Nà wǒmen tíqián zhǔnbèi liǎng tào fāng'àn, xīnlǐ jiù tāshi duō le.",
              "speak": true,
              "vi": "Vậy tụi mình chuẩn bị trước hai phương án, trong lòng sẽ yên tâm hơn nhiều."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**却** là phó từ chuyển ngoặt (_nhưng lại, thế mà lại_), luôn đứng **sau chủ ngữ** và trước động từ/tính từ. Có thể đi kèm **虽然 / 但是** phía trước để tăng tương phản (**虽然……，但是……却……**)."
        },
        {
          "mark": "*2",
          "text": "Không dùng **却** đứng một mình đầu câu trước chủ ngữ; nếu muốn đặt đầu vế thì dùng **但是 / 可是 / 然而**."
        },
        {
          "mark": "*3",
          "text": "**说不定** (_biết đâu, có lẽ_) là phó từ phỏng đoán khả năng khá cao nhưng chưa chắc chắn hoàn toàn; có thể đứng trước hoặc sau chủ ngữ."
        }
      ]
    },
    {
      "formula": "跟/和/与 + B + 相比，A……  |  不 + V1 + 也 + V2  |  你 × 你的吧",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy sót chữ 相比",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "跟市区的热闹，我更喜欢郊区的安静。",
              "wrong": true,
              "vi": "So với sự náo nhiệt của nội thành, tôi thích sự yên tĩnh của ngoại ô hơn."
            },
            {
              "side": "right",
              "sayVi": "Khung đối chiếu chuẩn phải có **相比** ở cuối cụm mở đầu: **跟……相比，……**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "跟市区的热闹相比，我更喜欢郊区的安静。",
              "py": "Gēn shìqū de rènao xiāngbǐ, wǒ gèng xǐhuan jiāoqū de ānjìng.",
              "speak": true,
              "fn": 2,
              "vi": "So với sự náo nhiệt trong nội thành, tôi thích sự yên tĩnh của ngoại ô hơn."
            },
            {
              "side": "right",
              "zh": "与去年相比，今年来办理业务的人明显减少了。",
              "py": "Yǔ qùnián xiāngbǐ, jīnnián lái bànlǐ yèwù de rén míngxiǎn jiǎnshǎo le.",
              "speak": true,
              "vi": "So với năm ngoái, năm nay số người tới làm thủ tục giảm rõ rệt."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "今晚我不睡觉也要把这篇作文写完！",
              "py": "Jīnwǎn wǒ bú shuìjiào yě yào bǎ zhè piān zuòwén xiěwán!",
              "speak": true,
              "fn": 3,
              "vi": "Tối nay dù không ngủ tôi cũng phải viết xong bài văn này!"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_wave",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "你忙你的吧，不用陪我等结果。",
              "py": "Nǐ máng nǐ de ba, búyòng péi wǒ děng jiéguǒ.",
              "speak": true,
              "vi": "Cậu cứ làm việc của cậu đi, không cần ở lại chờ kết quả cùng mình đâu."
            },
            {
              "side": "right",
              "zh": "好，我哪怕不吃晚饭也得把方案改好，有消息随时叫我！",
              "py": "Hǎo, wǒ nǎpà bù chī wǎnfàn yě děi bǎ fāng'àn gǎihǎo, yǒu xiāoxi suíshí jiào wǒ!",
              "speak": true,
              "vi": "Ừ, mình có nhịn bữa tối cũng phải sửa xong phương án, có tin cứ gọi mình bất cứ lúc nào nhé!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**跟 / 和 / 与 + B + 相比** đưa đối tượng B ra làm mốc đối chiếu; **跟 / 和** dùng nhiều trong khẩu ngữ, **与** thiên về văn viết."
        },
        {
          "mark": "*2",
          "text": "**不 + V1 + 也 + V2** diễn đạt quyết tâm bất chấp điều kiện bất lợi (_dù không làm V1 cũng vẫn làm V2_), thực chất là dạng rút gọn của **即使不……，也……**."
        },
        {
          "mark": "*3",
          "text": "**你 + V/Adj + 你的吧** (như **你忙你的吧**, **您走您的吧**) dùng để từ chối khéo cho đối phương tự nhiên làm việc của họ, khỏi bận tâm mình."
        }
      ]
    }
  ],
  "hsk4b-7": [
    {
      "formula": "你 + × + 你的吧  |  一 + A + 一 + B (Đối xứng)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy dùng nhầm đại từ sở hữu",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "你们玩我的吧，我今天想在家休息。",
              "wrong": true,
              "vi": "Các bạn cứ chơi phần của các bạn đi, hôm nay tôi muốn nghỉ ở nhà."
            },
            {
              "side": "right",
              "sayVi": "Phía sau phải **lặp lại chính đại từ nhân xưng** đứng đầu (**你们……你们的吧**, **他……他的吧**) mới khớp ngôi!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "你们玩你们的吧，我还要去健身房练动作。",
              "py": "Nǐmen wán nǐmen de ba, wǒ hái yào qù jiànshēnfáng liàn dòngzuò.",
              "speak": true,
              "fn": 2,
              "vi": "Các bạn cứ chơi phần các bạn đi, mình còn phải tới phòng gym tập động tác."
            },
            {
              "side": "right",
              "zh": "教练，外面零下好几度，您坐您的吧，我走着去就行！",
              "py": "Jiàoliàn, wàimiàn língxià hǎojǐ dù, nín zuò nín de ba, wǒ zǒuzhe qù jiù xíng!",
              "speak": true,
              "vi": "Huấn luyện viên ơi, ngoài trời âm mấy độ lận, thầy cứ ngồi đi ạ, em đi bộ qua là được!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "这趟路一来一回得半个小时，不如加入附近的俱乐部。",
              "py": "Zhè tàng lù yì lái yì huí děi bàn gè xiǎoshí, bùrú jiārù fùjìn de jùlèbù.",
              "speak": true,
              "fn": 3,
              "vi": "Chuyến đường này cả đi lẫn về mất nửa tiếng đồng hồ, chi bằng tham gia câu lạc bộ gần nhà."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "健身不能急，科学训练一招一式都要做到位。",
              "py": "Jiànshēn bù néng jí, kēxué xùnliàn yì zhāo yí shì dōu yào zuò dàowèi.",
              "speak": true,
              "vi": "Tập gym không thể vội, tập luyện khoa học từng chiêu từng thức đều phải chuẩn xác."
            },
            {
              "side": "right",
              "zh": "没错，大家一问一答互相提醒，才不容易受伤！",
              "py": "Méicuò, dàjiā yí wèn yì dá hùxiāng tíxǐng, cái bù róngyì shòushāng!",
              "speak": true,
              "vi": "Chuẩn luôn, mọi người kẻ hỏi người đáp nhắc nhở lẫn nhau thì mới khó bị chấn thương!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Mẫu **Đại từ + Động từ + Đại từ + 的吧** giữ nguyên cùng một đại từ ở hai vế (**你忙你的吧**, **他睡他的吧**, **咱们聊咱们的吧**)."
        },
        {
          "mark": "*2",
          "text": "Khi người nói tự nhủ không bận tâm tới lời bàn tán bên ngoài, cũng dùng **说他的去吧** hoặc **我走我的路**."
        },
        {
          "mark": "*3",
          "text": "Kiểu đối xứng **一A一B** dùng hai từ trái nghĩa hoặc song hành (**一来一回** đi và về, **一问一答** hỏi và đáp, **一举一动** nhất cử nhất động)."
        }
      ]
    },
    {
      "formula": "S + 表扬/批评 + Ai + Hành động  |  连 + [Đối tượng cực đoan] + 也/都……",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy bỏ mất 也/都 sau 连",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这个动作太简单了，连刚来的会员会做。",
              "wrong": true,
              "vi": "Động tác này đơn giản quá, ngay cả hội viên mới đến cũng biết làm."
            },
            {
              "side": "right",
              "sayVi": "Cấu trúc tăng tiến cực đoan **连……** bắt buộc phải có **也** hoặc **都** đóng cặp phía sau!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我有时候连老师说的话也听不懂，得多多练习。",
              "py": "Wǒ yǒu shíhou lián lǎoshī shuō de huà yě tīngbudǒng, děi duōduō liànxí.",
              "speak": true,
              "fn": 2,
              "vi": "Thỉnh thoảng đến lời thầy nói mình còn nghe chẳng hiểu, phải luyện nhiều thêm."
            },
            {
              "side": "right",
              "zh": "坚持一下！就连平时最懒的小李现在也天天运动了。",
              "py": "Jiānchí yíxià! Jiù lián píngshí zuì lǎn de Xiǎo Lǐ xiànzài yě tiāntiān yùndòng le.",
              "speak": true,
              "vi": "Kiên trì chút đi! Ngay cả Tiểu Lý bình thường lười nhất giờ cũng tập thể dục mỗi ngày rồi."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "教练表扬王明坚持科学减体重，大家向他鼓掌。",
              "py": "Jiàoliàn biǎoyáng Wáng Míng jiānchí kēxué jiǎn tǐzhòng, dàjiā xiàng tā gǔzhǎng.",
              "speak": true,
              "fn": 3,
              "vi": "Huấn luyện viên khen Vương Minh kiên trì giảm cân khoa học, mọi người vỗ tay chúc mừng cậu ấy."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "上次他还批评我热身不够，连最基本的动作都做错了。",
              "py": "Shàng cì tā hái pīpíng wǒ rèshēn bú gòu, lián zuì jīběn de dòngzuò dōu zuòcuò le.",
              "speak": true,
              "vi": "Lần trước thầy còn phê bình em khởi động chưa đủ, đến động tác cơ bản nhất cũng làm sai."
            },
            {
              "side": "right",
              "zh": "多亏认真改过来，这次才能赢得冠军，我真为你骄傲！",
              "py": "Duōkuī rènzhēn gǎiguòlái, zhè cì cái néng yíngdé guànjūn, wǒ zhēn wèi nǐ jiāo'ào!",
              "speak": true,
              "vi": "Nhờ sửa nghiêm túc nên lần này mới giành được chức vô địch, thầy thật tự hào về em!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**连 + [Đối tượng cực đoan] + 也/都 + Vị ngữ** nhấn mạnh _ngay cả X mà còn (không)…_, có thể nhấn chủ ngữ hoặc tân ngữ đảo lên."
        },
        {
          "mark": "*2",
          "text": "Ở dạng phủ định, dùng **连 + 一 + Lượng từ + Danh từ + 也/都 + 不/没 + V** để đẩy sự phủ định lên mức tuyệt đối (_đến một xu cũng không có_)."
        },
        {
          "mark": "*3",
          "text": "**表扬 / 批评 + Người + Động từ / Nhận xét** không cần chèn thêm chữ 的 giữa người và hành động được khen/chê."
        }
      ]
    },
    {
      "formula": "V + 得/不 + 了 (liǎo)  |  选/收 + Ai + 做/当/为 + Vai trò  |  让/叫你 × 你就 ×",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đọc nhầm 了 trong 不了",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这些运动器材太重了，我拿不 le 吧？",
              "wrong": true,
              "vi": "Đống dụng cụ tập này nặng quá, tôi cầm không nổi nhỉ?"
            },
            {
              "side": "right",
              "sayVi": "Trong bổ ngữ khả năng **得/不了**, chữ **了** đọc là **liǎo** (hết/nổi), không đọc thanh nhẹ `le`!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "别人帮得了你一时，帮不了你一世，要学会自己锻炼。",
              "py": "Biérén bāng de liǎo nǐ yìshí, bāng bu liǎo nǐ yìshì, yào xuéhuì zìjǐ duànliàn.",
              "speak": true,
              "fn": 2,
              "vi": "Người khác giúp được bạn nhất thời chứ không giúp được cả đời, phải học cách tự rèn luyện."
            },
            {
              "side": "right",
              "zh": "没问题！这点儿重量我提得了，不用大家帮忙。",
              "py": "Méi wèntí! Zhè diǎnr zhòngliàng wǒ tí de liǎo, búyòng dàjiā bāngmáng.",
              "speak": true,
              "vi": "Không vấn đề gì! Chút trọng lượng này mình xách nổi, không cần mọi người giúp đâu."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "体育老师很有眼光，上学期收我为学生并选我当队长。",
              "py": "Tǐyù lǎoshī hěn yǒu yǎnguāng, shàng xuéqī shōu wǒ wéi xuésheng bìng xuǎn wǒ dāng duìzhǎng.",
              "speak": true,
              "fn": 3,
              "vi": "Thầy thể dục rất tinh mắt, học kỳ trước nhận tôi làm học trò và chọn tôi làm đội trưởng."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我怕当不好队长，有点儿犹豫……",
              "py": "Wǒ pà dāng bu hǎo duìzhǎng, yǒudiǎnr yóuyù……",
              "speak": true,
              "vi": "Em sợ làm không tốt vai trò đội trưởng, hơi do dự…"
            },
            {
              "side": "right",
              "zh": "大家信任你，选你当队长你就当吧，医生让你休息的时候再好好休息！",
              "py": "Dàjiā xìnrèn nǐ, xuǎn nǐ dāng duìzhǎng nǐ jiù dāng ba, yīshēng ràng nǐ xiūxi de shíhou zài hǎohǎo xiūxi!",
              "speak": true,
              "vi": "Mọi người tin tưởng em, bầu em làm đội trưởng thì em cứ nhận đi, lúc bác sĩ bảo nghỉ thì nghỉ ngơi cho tốt!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**V + 得/不了 (`liǎo`)** diễn đạt hai ý chính: (1) có thực hiện nổi/chịu nổi không (**吃不了**, **忘不了**); (2) khả năng tình huống có xảy ra hay không (**明天去不了了**)."
        },
        {
          "mark": "*2",
          "text": "Nếu phía sau có tân ngữ thì thường đặt tân ngữ sau **了** (**帮不了你**) hoặc đưa tân ngữ lên đầu câu (**这件事我管不了**)."
        },
        {
          "mark": "*3",
          "text": "**选 / 收 + Người + 做 / 当 / 为 + Chức danh** là câu kiêm ngữ chỉ sự bổ nhiệm hoặc tiếp nhận vai trò mới; còn **让/叫你 × 你就 ×** khuyên đối phương cứ thuận theo đề nghị tốt."
        }
      ]
    }
  ],
  "hsk4b-8": [
    {
      "formula": "一 + 大/小 + Lượng từ (+ N)  |  S + 让/叫 + Tác nhân + V + Thành phần khác",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy bỏ tác nhân sau 让/叫",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "共享单车的二维码让刮花了。",
              "wrong": true,
              "vi": "Mã QR của xe đạp công cộng bị cào xước rồi."
            },
            {
              "side": "right",
              "sayVi": "Khác với **被**, câu bị động dùng **让 / 叫** bắt buộc nêu **tác nhân gây ra** (ai đó / cái gì) ngay phía sau!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "后来那个搞笑视频让我同学发到了互联网上。",
              "py": "Hòulái nàge gǎoxiào shìpín ràng wǒ tóngxué fādào le hùliánwǎng shàng.",
              "speak": true,
              "fn": 2,
              "vi": "Sau đó đoạn video hài hước ấy được bạn cùng lớp tôi đăng lên mạng internet."
            },
            {
              "side": "right",
              "zh": "难怪这么多人点赞！你那辆单车是叫小王借走了吧？",
              "py": "Nánguài zhème duō rén diǎnzàn! Nǐ nà liàng dānchē shì jiào Xiǎo Wáng jièzǒu le ba?",
              "speak": true,
              "vi": "Thảo nào nhiều người bấm thích thế! Chiếc xe đạp kia của cậu bị Tiểu Vương mượn đi rồi nhỉ?"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "中午饿极了，我扫完码结账，吃了一大碗面条儿。",
              "py": "Zhōngwǔ è jíle, wǒ sǎowán mǎ jiézhàng, chī le yí dà wǎn miàntiáor.",
              "speak": true,
              "fn": 3,
              "vi": "Trưa đói quá chừng, tôi quét mã thanh toán xong ăn hẳn một tô mì thật to."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "前面修路，我只好推着共享单车走了一小段。",
              "py": "Qiánmiàn xiūlù, wǒ zhǐhǎo tuīzhe gòngxiǎng dānchē zǒu le yì xiǎo duàn.",
              "speak": true,
              "vi": "Phía trước sửa đường, tôi đành dắt xe đạp công cộng đi bộ một đoạn ngắn."
            },
            {
              "side": "right",
              "zh": "路上顺便买了一大包水果，够大家吃两天了。",
              "py": "Lùshang shùnbiàn mǎi le yí dà bāo shuǐguǒ, gòu dàjiā chī liǎng tiān le.",
              "speak": true,
              "vi": "Trên đường tiện thể mua một túi to hoa quả, đủ mọi người ăn hai ngày đấy."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Nếu không rõ hoặc không muốn nêu người làm ra sự việc, bắt buộc dùng **被** (hoặc **被人**), không dùng **让 / 叫** đứng trơ."
        },
        {
          "mark": "*2",
          "text": "Động từ trong câu bị động **让 / 叫** cũng cần có bổ ngữ hoặc **了 / 过** ở sau để thể hiện kết quả tác động."
        },
        {
          "mark": "*3",
          "text": "**一 + 大/小 + Lượng từ** nhấn mạnh lượng to/nhỏ giàu hình ảnh; khi lượng từ là **点儿** hay **些** thì không chèn 大/小 vào giữa."
        }
      ]
    },
    {
      "formula": "到底 (truy vấn trong câu hỏi)  |  ……，然而…… (chuyển ý trang trọng)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đặt 到底 ở câu trần thuật",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我试了三次，到底注册成功了。",
              "wrong": true,
              "vi": "Tôi thử ba lần, rốt cuộc đã đăng ký thành công rồi."
            },
            {
              "side": "right",
              "sayVi": "Để nói _cuối cùng cũng thành công_ ở câu kể phải dùng **终于**! **到底** chủ yếu dùng trong **câu hỏi truy vấn**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "你到底预约了没有？软件怎么还没回复啊？",
              "py": "Nǐ dàodǐ yùyuē le méiyǒu? Ruǎnjiàn zěnme hái méi huífù a?",
              "speak": true,
              "fn": 2,
              "vi": "Rốt cuộc cậu đã đặt lịch chưa thế? Phần mềm sao vẫn chưa phản hồi nhỉ?"
            },
            {
              "side": "right",
              "zh": "到底是扫码支付快，还是输入账号快？",
              "py": "Dàodǐ shì sǎomǎ zhīfù kuài, háishi shūrù zhànghào kuài?",
              "speak": true,
              "vi": "Rốt cuộc là quét mã thanh toán nhanh hơn hay nhập tài khoản nhanh hơn?"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "科技支付越来越流行，然而老年人有时觉得不太方便。",
              "py": "Kējì zhīfù yuèláiyuè liúxíng, rán'ér lǎoniánrén yǒushí juéde bú tài fāngbiàn.",
              "speak": true,
              "fn": 3,
              "vi": "Thanh toán công nghệ ngày càng phổ biến, tuy nhiên người lớn tuổi đôi khi thấy chưa tiện lắm."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "互联网拉近了距离，然而面对面交流仍然不可缺少。",
              "py": "Hùliánwǎng lājìn le jùlí, rán'ér miànduìmiàn jiāoliú réngrán bù kě quēshǎo.",
              "speak": true,
              "vi": "Internet rút ngắn khoảng cách, tuy nhiên giao tiếp trực tiếp vẫn không thể thiếu."
            },
            {
              "side": "right",
              "zh": "说得好！科技服务生活，让人有更多时间陪伴家人。",
              "py": "Shuō de hǎo! Kējì fúwù shēnghuó, ràng rén yǒu gèng duō shíjiān péibàn jiārén.",
              "speak": true,
              "vi": "Nói hay lắm! Công nghệ phục vụ cuộc sống, giúp con người có thêm thời gian bên gia đình."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**到底** trong câu hỏi (= **究竟**) truy tìm câu trả lời dứt khoát (_rốt cuộc thì…_); không dùng ở câu kể thay **终于** (trừ mẫu đặc biệt nhấn khẳng định **到底是……** = _quả đúng là…_)."
        },
        {
          "mark": "*2",
          "text": "**到底** có thể đứng trước chủ ngữ ở câu hỏi lựa chọn/phán đoán (**到底是你去还是我去？**), hoặc đứng sau chủ ngữ (**他到底去哪儿了？**)."
        },
        {
          "mark": "*3",
          "text": "**……，然而……** là liên từ chuyển ý văn viết (_tuy nhiên, thế nhưng_), đặt ở đầu vế hai để nêu điều ngược lại với kỳ vọng."
        }
      ]
    },
    {
      "formula": "将 (= 把) + O + V  |  将 / 将要 + V (sắp sửa)  |  说什么 / 怎么着也得 ×",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy nhầm 将 giới từ với 将 phó từ",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "请将您的意见写好——这里的“将”也是“快要”的意思吧？",
              "wrong": true,
              "vi": "Xin hãy viết rõ ý kiến của ngài — chữ 将 ở đây cũng mang nghĩa sắp sửa đúng không?"
            },
            {
              "side": "right",
              "sayVi": "Nhìn thành phần đứng sau! **将 + Danh từ + Động từ** là giới từ trang trọng bằng **把**; còn **将 / 将要 + Động từ** mới là _sắp / sẽ_!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "请将您的意见和建议写在这张纸上，方便我们改进。",
              "py": "Qǐng jiāng nín de yìjiàn hé jiànyì xiě zài zhè zhāng zhǐ shàng, fāngbiàn wǒmen gǎijìn.",
              "speak": true,
              "fn": 2,
              "vi": "Xin hãy viết ý kiến và góp ý của ngài lên tờ giấy này để tiện cho chúng tôi cải thiện."
            },
            {
              "side": "right",
              "zh": "高铁将于十分钟后进站，请大家提前准备好车票。",
              "py": "Gāotiě jiāng yú shí fēnzhōng hòu jìnzhàn, qǐng dàjiā tíqián zhǔnbèi hǎo chēpiào.",
              "speak": true,
              "vi": "Tàu cao tốc sẽ vào ga sau mười phút nữa, mời quý khách chuẩn bị sẵn vé tàu."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "这趟列车将要发车了，没上车的旅客请抓紧时间。",
              "py": "Zhè tàng lièchē jiāngyào fāchē le, méi shàngchē de lǚkè qǐng zhuājǐn shíjiān.",
              "speak": true,
              "vi": "Chuyến tàu này sắp sửa khởi hành rồi, hành khách chưa lên tàu xin khẩn trương."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "明天是孩子比赛的日子，我怎么着也得请假去加油！",
              "py": "Míngtiān shì háizi bǐsài de rìzi, wǒ zěnmezhe yě děi qǐngjià qù jiāyóu!",
              "speak": true,
              "fn": 3,
              "vi": "Ngày mai là ngày con thi đấu, kiểu gì tôi cũng phải xin nghỉ để đi cổ vũ!"
            },
            {
              "side": "right",
              "zh": "对呀，这么重要的比赛，说什么也得亲眼见证！",
              "py": "Duì ya, zhème zhòngyào de bǐsài, shuō shénme yě děi qīnyǎn jiànzhèng!",
              "speak": true,
              "vi": "Đúng vậy, trận đấu quan trọng thế này, nói gì thì nói cũng phải tận mắt chứng kiến!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**将** có 2 vai trò hay ra đề: (1) giới từ tương đương **把** trong văn bản, hướng dẫn, đề thi (**将文件发给我**); (2) phó từ thì tương lai gần (**将于**, **将要**, **即将**)."
        },
        {
          "mark": "*2",
          "text": "Không bao giờ nói _将 + Động từ_ khi muốn mang nghĩa 把; phải có **tân ngữ xác định** đứng ngay sau 将."
        },
        {
          "mark": "*3",
          "text": "**说什么也得…… / 怎么着也得……** là khẩu ngữ kiên quyết (_dù thế nào cũng nhất định phải…_); phủ định tương ứng là **说什么也不……** (_nói gì cũng không…_)."
        }
      ]
    }
  ],
  "hsk4b-9": [
    {
      "formula": "不是 + A，就是 + B  |  动词 + 一 + Lượng từ + 是 + 一 + Lượng từ",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy trộn 还是 với 就是",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "周末休息的时候，他不是看话剧，还是去排练。",
              "wrong": true,
              "vi": "Cuối tuần lúc nghỉ, cậu ấy không đi xem kịch nói thì cũng đi tập diễn."
            },
            {
              "side": "right",
              "sayVi": "Khung khẳng định lặp đi lặp lại **không A thì B** luôn dùng **不是……，就是……**, không thay bằng 还是!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "王明最近真忙，不是去外地演出，就是在剧场排练。",
              "py": "Wáng Míng zuìjìn zhēn máng, bú shì qù wàidì yǎnchū, jiùshì zài jùchǎng páiliàn.",
              "speak": true,
              "fn": 2,
              "vi": "Dạo này Vương Minh bận thật, không đi tỉnh ngoài biểu diễn thì cũng tập ở nhà hát."
            },
            {
              "side": "right",
              "zh": "演出获奖了，今晚咱们不是吃火锅，就是去庆祝一顿！",
              "py": "Yǎnchū huòjiǎng le, jīnwǎn zánmen bú shì chī huǒguō, jiùshì qù qìngzhù yí dùn!",
              "speak": true,
              "vi": "Buổi diễn đoạt giải rồi, tối nay tụi mình không ăn lẩu thì cũng đi liên hoan một bữa!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "虽然这本台词很厚，但我看一页是一页，总能背完。",
              "py": "Suīrán zhè běn táicí hěn hòu, dàn wǒ kàn yí yè shì yí yè, zǒng néng bèiwán.",
              "speak": true,
              "fn": 3,
              "vi": "Tuy quyển lời thoại này rất dày nhưng mình đọc được trang nào hay trang nấy, rồi cũng thuộc hết thôi."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "歌手和演员练功也一样，能练一句是一句，自信就来了。",
              "py": "Gēshǒu hé yǎnyuán liàngōng yě yíyàng, néng liàn yí jù shì yí jù, zìxìn jiù lái le.",
              "speak": true,
              "vi": "Ca sĩ và diễn viên tập luyện cũng vậy, luyện được câu nào chắc câu nấy, tự tin sẽ tự đến."
            },
            {
              "side": "right",
              "zh": "观众转发好评那么多，你们的努力真是学一点儿用一点儿！",
              "py": "Guānzhòng zhuǎnfā hǎopíng nàme duō, nǐmen de nǔlì zhēn shì xué yìdiǎnr yòng yìdiǎnr!",
              "speak": true,
              "vi": "Khán giả chia sẻ lời khen nhiều như thế, công sức các bạn đúng là học được chút nào dùng tốt chút nấy!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**不是 A，就是 B** diễn tả sự việc chỉ xoay quanh hai khả năng A hoặc B (khác với **不是 A，而是 B** là bác bỏ A để khẳng định B)."
        },
        {
          "mark": "*2",
          "text": "Khi hai vế có chủ ngữ khác nhau, đặt **不是** trước chủ ngữ 1 (**不是你去，就是我去**); cùng một chủ ngữ thì đặt sau chủ ngữ."
        },
        {
          "mark": "*3",
          "text": "**V + 一 + Lượng từ + 是 + 一 + Lượng từ** là triết lý làm chắc từng bước: làm được bao nhiêu quý bấy nhiêu (**看一页是一页**, **做一道是一道**)."
        }
      ]
    },
    {
      "formula": "Chủ ngữ + 把 + Tân ngữ + Động từ + Bổ ngữ động lượng / thời lượng",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đặt thời lượng trước 把",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我十分钟把这段文字改了。",
              "wrong": true,
              "vi": "Tôi sửa đoạn văn chữ này mất mười phút."
            },
            {
              "side": "right",
              "sayVi": "Thời lượng kéo dài hay số lần thực hiện phải đặt **làm bổ ngữ SAU động từ** (**把这段文字改了十分钟 / 改了两遍**)!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "他把这个动作练了好几次，最后终于走上了舞台。",
              "py": "Tā bǎ zhège dòngzuò liàn le hǎojǐ cì, zuìhòu zhōngyú zǒushàng le wǔtái.",
              "speak": true,
              "fn": 2,
              "vi": "Cậu ấy tập động tác này mấy lần rồi, cuối cùng cũng bước lên sân khấu."
            },
            {
              "side": "right",
              "zh": "我把这首新歌反复唱了一遍又一遍，便于记住旋律。",
              "py": "Wǒ bǎ zhè shǒu xīngē fǎnfù chàng le yíbiàn yòu yíbiàn, biànyú jìzhù xuánlǜ.",
              "speak": true,
              "vi": "Tôi hát đi hát lại bài hát mới này hết lượt này tới lượt khác để dễ nhớ giai điệu."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "李老师把这段话剧的重点又讲了十分钟，大家才明白。",
              "py": "Lǐ lǎoshī bǎ zhè duàn huàjù de zhòngdiǎn yòu jiǎng le shí fēnzhōng, dàjiā cái míngbai.",
              "speak": true,
              "fn": 3,
              "vi": "Thầy Lý giảng lại trọng điểm đoạn kịch nói này thêm mười phút nữa mọi người mới hiểu."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "为了准备比赛，我把全部歌词背了整整两个小时。",
              "py": "Wèile zhǔnbèi bǐsài, wǒ bǎ quánbù gēcí bèi le zhěngzhěng liǎng gè xiǎoshí.",
              "speak": true,
              "vi": "Để chuẩn bị thi đấu, em học thuộc toàn bộ lời bài hát suốt hai tiếng đồng hồ."
            },
            {
              "side": "right",
              "zh": "功课做到位了，上台怎么唱都能打动观众！",
              "py": "Gōngkè zuò dàowèi le, shàngtái zěnme chàng dōu néng dǎdòng guānzhòng!",
              "speak": true,
              "vi": "Chuẩn bị bài vở kỹ lưỡng rồi, lên sân khấu hát kiểu gì cũng lay động được khán giả!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Khi nhấn mạnh hành động tác động lên **đối tượng xác định trong bao lâu / bao nhiêu lần**, ta gộp câu chữ **把** với bổ ngữ động lượng (**一遍**, **几次**) hoặc thời lượng (**十分钟**, **两天**)."
        },
        {
          "mark": "*2",
          "text": "Nếu tân ngữ là đại từ nhân xưng và dùng bổ ngữ động lượng ngắn, thứ tự là: **把 + O + V + 了 + Số lần** (**把台词读了三遍**)."
        },
        {
          "mark": "*3",
          "text": "Trạng thái hoàn thành **了** gắn ngay sau động từ chính trước số lần hoặc khoảng thời gian (**讲了十分钟**, **改了两遍**)."
        }
      ]
    },
    {
      "formula": "× 是 ×，就是 / 不过……  |  [Mốc thời gian] + 前后  |  × 就 × (点儿) 吧",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy dùng 但是 sau ×是×",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这间房子位置好是好，可是就是房租太贵。",
              "wrong": true,
              "vi": "Căn nhà này vị trí đẹp thì đẹp thật, nhưng mỗi tội tiền thuê đắt quá."
            },
            {
              "side": "right",
              "sayVi": "Trong mẫu nhượng bộ **A 是 A，就是 / 不过……**, chỉ cần **một** liên từ chuyển ý **就是** hoặc **不过** (hoặc 可是), đừng xếp chồng cả hai!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这份工作工资高是高，就是经常要加班，太累了。",
              "py": "Zhè fèn gōngzuò gōngzī gāo shì gāo, jiùshì jīngcháng yào jiābān, tài lèi le.",
              "speak": true,
              "fn": 2,
              "vi": "Công việc này lương cao thì cao thật, mỗi tội hay phải tăng ca, mệt quá."
            },
            {
              "side": "right",
              "zh": "房子远是远点儿，不过环境清静，远就远点儿吧！",
              "py": "Fángzi yuǎn shì yuǎn diǎnr, búguò huánjìng qīngjìng, yuǎn jiù yuǎn diǎnr ba!",
              "speak": true,
              "vi": "Nhà xa hơn chút thật nhưng môi trường yên tĩnh, xa chút thì xa chút vậy!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "春节前后房租容易变化，五月份前后再看看更合适。",
              "py": "Chūnjié qiánhòu fángzū róngyì biànhuà, wǔ yuèfèn qiánhòu zài kànkan gèng héshì.",
              "speak": true,
              "fn": 3,
              "vi": "Khoảng trước sau Tết Nguyên đán tiền thuê nhà dễ biến động, tầm tháng Năm xem lại sẽ hợp hơn."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "如果只是等几天就能租到好房，等等就等等吧！",
              "py": "Rúguǒ zhǐshì děng jǐ tiān jiù néng zūdào hǎo fáng, děngdeng jiù děngdeng ba!",
              "speak": true,
              "vi": "Nếu chỉ cần đợi vài ngày là thuê được nhà tốt, đợi chút thì đợi chút vậy!"
            },
            {
              "side": "right",
              "zh": "心态这么好，你下个月前后一定能找到满意的住处。",
              "py": "Xīntài zhème hǎo, nǐ xià gè yuè qiánhòu yídìng néng zhǎodào mǎnyì de zhùchù.",
              "speak": true,
              "vi": "Tâm lý tốt thế này, tầm tháng sau cậu nhất định tìm được chỗ ở ưng ý thôi."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**A 是 A，就是 / 不过……** thừa nhận ưu điểm **A** trước để lời nhận xét khuyết điểm phía sau nghe khách quan, dễ tiếp nhận hơn."
        },
        {
          "mark": "*2",
          "text": "**× 就 × (点儿) 吧** lặp lại động từ hoặc tính từ ở giữa chữ **就** để chấp nhận tạm một nhược điểm nhỏ (**贵就贵点儿吧**, **累就累点儿吧**)."
        },
        {
          "mark": "*3",
          "text": "**[Mốc thời gian / Lễ tết / Tuổi] + 前后** chỉ khoảng thời gian xấp xỉ trước và sau mốc đó (**七点前后**, **毕业前后**, **下周前后**)."
        }
      ]
    }
  ],
  "hsk4b-10": [
    {
      "formula": "难道 + …… + 吗？  |  谁 / 哪儿 / 怎么 + ……？ (Tu từ)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đảo ngược ý 难道",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "难道你忘带护照了吗？——意思是“你真的没忘”对不对？",
              "wrong": true,
              "vi": "Chẳng lẽ cậu quên mang hộ chiếu rồi sao? — Ý là cậu thật sự không quên đúng không?"
            },
            {
              "side": "right",
              "sayVi": "Cẩn thận ngược chiều! **难道 + Khẳng định + 吗** hàm ý **phủ định** (_Lẽ nào cậu quên sao → Đừng quên chứ_); ngược lại **难道 + 不/没 + 吗** mới hàm ý **khẳng định mạnh**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "难道我们不应该好好保护自然环境吗？",
              "py": "Nándào wǒmen bù yīnggāi hǎohǎo bǎohù zìrán huánjìng ma?",
              "speak": true,
              "fn": 2,
              "vi": "Chẳng lẽ chúng ta lại không nên bảo vệ môi trường tự nhiên thật tốt sao? (Tất nhiên là phải bảo vệ!)"
            },
            {
              "side": "right",
              "zh": "安检门就在前面，难道你连身份证都没带吗？",
              "py": "Ānjiǎnmén jiù zài qiánmiàn, nándào nǐ lián shēnfènzhèng dōu méi dài ma?",
              "speak": true,
              "vi": "Cổng kiểm tra an ninh ngay phía trước rồi, lẽ nào đến thẻ căn cước cậu cũng không mang sao?"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "刚才堵车堵成那样，谁能猜到还能赶上登机呢？",
              "py": "Gāngcái dǔchē dǔ chéng nàyàng, shuí néng cāidào hái néng gǎnshàng dēngjī ne?",
              "speak": true,
              "fn": 3,
              "vi": "Vừa nãy tắc đường kinh khủng thế, ai mà đoán được vẫn kịp lên máy bay chứ?"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我连导游的电话都没有，怎么联系上接机的人啊？",
              "py": "Wǒ lián dǎoyóu de diànhuà dōu méiyǒu, zěnme liánxì shàng jiējī de rén a?",
              "speak": true,
              "vi": "Đến số điện thoại hướng dẫn viên mình còn không có, làm sao liên lạc được với người đón ở sân bay chứ?"
            },
            {
              "side": "right",
              "zh": "别慌！用机场无线网查订单，哪儿会联系不上呢！",
              "py": "Bié huāng! Yòng jīchǎng wúxiànwǎng chá dìngdān, nǎr huì liánxì bu shàng ne!",
              "speak": true,
              "vi": "Đừng hoảng! Dùng wifi sân bay tra đơn hàng, làm gì mà chẳng liên lạc được!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Quy tắc dấu ngược của **难道……吗？**: câu khẳng định → ý phủ định (**难道你不知道吗** = đáng ra phải biết); câu phủ định → ý khẳng định (**难道不该去吗** = rất nên đi)."
        },
        {
          "mark": "*2",
          "text": "Trong câu hỏi tu từ dùng **难道**, cuối câu bắt buộc có **吗** hoặc **不成**, không dùng thêm đại từ nghi vấn khác trừ khi dùng riêng mẫu tu từ bên dưới."
        },
        {
          "mark": "*3",
          "text": "**谁 / 哪儿 / 怎么 + Vị ngữ** không nhằm hỏi thông tin mà nhấn mạnh khẳng định/phủ định ngược lại (**谁不知道** = ai chẳng biết, **哪儿有时间** = làm gì có thời gian)."
        }
      ]
    },
    {
      "formula": "× 就 × (点儿) 吧  |  要是 + Giả thiết，……否则 + Hậu quả",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy bỏ chữ 就 trong ×就×吧",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "转机多等一会儿，多等也多等吧。",
              "wrong": true,
              "vi": "Quá cảnh đợi thêm một lát, đợi thêm thì đợi thêm vậy."
            },
            {
              "side": "right",
              "sayVi": "Khẩu ngữ nhượng bộ nhẹ phải nối hai vế giống nhau bằng **就** và chốt **吧**: **多等就多等一会儿吧**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "那家度假村离海边有点儿远，不过风景一流，远就远吧！",
              "py": "Nà jiā dùjiàcūn lí hǎibiān yǒudiǎnr yuǎn, búguò fēngjǐng yìliú, yuǎn jiù yuǎn ba!",
              "speak": true,
              "fn": 2,
              "vi": "Khu nghỉ dưỡng kia hơi xa bờ biển một chút nhưng cảnh sắc hạng nhất, xa thì xa vậy!"
            },
            {
              "side": "right",
              "zh": "要是想节省时间就坐直飞，否则转机要在机场等很久。",
              "py": "Yàoshi xiǎng jiéshěng shíjiān jiù zuò zhífēi, fǒuzé zhuǎnjī yào zài jīchǎng děng hěn jiǔ.",
              "speak": true,
              "fn": 3,
              "vi": "Nếu muốn tiết kiệm thời gian thì đi chuyến bay thẳng, nếu không quá cảnh sẽ phải đợi rất lâu ở sân bay."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "你们要是想真正了解中国，还要多出门旅行，否则只看得到课本里的故事。",
              "py": "Nǐmen yàoshi xiǎng zhēnzhèng liǎojiě Zhōngguó, hái yào duō chūmén lǚxíng, fǒuzé zhǐ kàn de dào kèběn lǐ de gùshi.",
              "speak": true,
              "vi": "Các em nếu muốn hiểu thật sự về Trung Quốc thì còn phải đi du lịch nhiều hơn, nếu không chỉ nhìn thấy những câu chuyện trong sách giáo khoa thôi."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "旅途中导游解释得很清楚，我用流利的汉语和当地人聊了一路。",
              "py": "Lǚtú zhōng dǎoyóu jiěshì de hěn qīngchu, wǒ yòng liúlì de Hànyǔ hé dāngdìrén liáo le yílù.",
              "speak": true,
              "vi": "Trong chuyến đi hướng dẫn viên giải thích rất rõ ràng, em dùng tiếng Trung trôi chảy trò chuyện với người bản địa suốt chặng đường."
            },
            {
              "side": "right",
              "zh": "真实生活就是最好的课堂，看不完也读不完！",
              "py": "Zhēnshí shēnghuó jiùshì zuì hǎo de kètáng, kàn bu wán yě dú bu wán!",
              "speak": true,
              "vi": "Cuộc sống thực tế chính là lớp học tuyệt vời nhất, xem chẳng hết mà đọc cũng chẳng xong!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**× 就 × (点儿) 吧** thể hiện sự chấp nhận nhẹ nhàng, coi phần bất tiện nhỏ không đáng kể so với mặt tích cực khác."
        },
        {
          "mark": "*2",
          "text": "Khớp cả với tính từ lẫn cụm động từ ngắn: **慢就慢点儿吧** (_chậm thì chậm chút vậy_), **排队就排队吧** (_xếp hàng thì xếp hàng vậy_)."
        },
        {
          "mark": "*3",
          "text": "**要是……，否则……** chốt lại bài học điều kiện: vế trước nêu giải pháp nên chọn, **否则** nhấn mạnh cái giá phải trả nếu bỏ qua."
        }
      ]
    },
    {
      "formula": "Lượng từ 打/袋/棵/台/幅  |  Số thập phân / Phân số / %  |  (没)有什么(好)×的",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đảo tử-mẫu phân số",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我们班二分之三的同学都去过长城。",
              "wrong": true,
              "vi": "Hai phần ba bạn học lớp chúng tôi đều từng đi Vạn Lý Trường Thành."
            },
            {
              "side": "right",
              "sayVi": "Phân số tiếng Trung đọc **MẪU SỐ trước rồi 分之 + TỬ SỐ**! Hai phần ba phải là **三分之二**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "三分之二的同学去过长城，百分之四十的人还想去第二次。",
              "py": "Sān fēn zhī èr de tóngxué qù guo Chángchéng, bǎi fēn zhī sìshí de rén hái xiǎng qù dì èr cì.",
              "speak": true,
              "fn": 2,
              "vi": "Hai phần ba bạn học đã từng đi Trường Thành, bốn mươi phần trăm mọi người vẫn muốn đi lần thứ hai."
            },
            {
              "side": "right",
              "zh": "记得了！圆周率也是三点一四，先整数点后再逐位读。",
              "py": "Jìde le! Yuánzhōulǜ yě shì sān diǎn yī sì, xiān zhěngshù diǎn hòu zài zhúwèi dú.",
              "speak": true,
              "vi": "Nhớ rồi ạ! Số pi cũng là ba phẩy một bốn, đọc phần nguyên trước dấu chấm rồi đọc từng chữ số sau."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "早上买了两袋饺子和一打鸡蛋，院子里的那棵树下挂着一幅画，屋里有三十台电脑。",
              "py": "Zǎoshang mǎi le liǎng dài jiǎozi hé yì dǎ jīdàn, yuànzi lǐ de nà kē shù xià guàzhe yì fú huà, wū lǐ yǒu sānshí tái diànnǎo.",
              "speak": true,
              "fn": 3,
              "vi": "Sáng mua hai túi sủi cảo và một tá trứng gà, dưới gốc cây trong sân treo một bức tranh, trong phòng có ba mươi chiếc máy tính."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "只是普通安检，有什么好担心的？",
              "py": "Zhǐshì pǔtōng ānjiǎn, yǒu shénme hǎo dānxīn de?",
              "speak": true,
              "fn": 4,
              "vi": "Chỉ là kiểm tra an ninh bình thường thôi, có gì đáng phải lo đâu?"
            },
            {
              "side": "right",
              "zh": "一路顺风！学好这四册内容，你已经能自信走进真实汉语世界啦！",
              "py": "Yílù shùnfēng! Xuéhǎo zhè sì cè nèiróng, nǐ yǐjīng néng zìxìn zǒujìn zhēnshí Hànyǔ shìjiè la!",
              "speak": true,
              "vi": "Thượng lộ bình an nhé! Học vững bốn quyển này là em đã tự tin bước vào thế giới tiếng Trung đời thực rồi đấy!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Phân số: **[Mẫu số] + 分之 + [Tử số]** (**三分之二** = 2/3). Phần trăm cũng dùng mẫu số `百`: **百分之 + [Số]** (**百分之四十** = 40%)."
        },
        {
          "mark": "*2",
          "text": "Số thập phân: đọc như số tự nhiên ở phần nguyên + **点** + đọc rời từng chữ số sau dấu phẩy (**三点一四** = 3,14)."
        },
        {
          "mark": "*3",
          "text": "Lượng từ trọng tâm: **打** (`dǎ`, một tá = 12 cái), **袋** (túi/bao), **棵** (cây cối), **台** (máy móc/thiết bị), **幅** (`fú`, bức tranh/bản đồ)."
        },
        {
          "mark": "*4",
          "text": "**有什么好 + V + 的？** (câu hỏi tu từ) = **没有什么好 + V + 的** (_chẳng có gì đáng phải… cả_), thường đi với động từ tâm lý như **担心**, **怕**, **急**, **笑**."
        }
      ]
    }
  ]
});
