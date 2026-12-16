// Tiếng Trung Dễ Hiểu · Truyện tranh ngữ pháp HSK 4 Thượng (phiếu 035) — nạp lười khi mở tab Ngữ pháp.
// Antigravity 16/12/2026: trọn bộ Bài 01–10 (31 chương) & nối GRAMMAR_COMIC_BOOKS (js/core.js).
// Kiểm tra: `node scripts/check_grammar_comics.mjs hsk4a`.
window.GRAMMAR_COMICS = window.GRAMMAR_COMICS || {};
Object.assign(window.GRAMMAR_COMICS, {
  "hsk4a-1": [
    {
      "formula": "随着 + [Cụm danh từ chỉ biến đổi / thời gian]，+ Vế kết quả tương ứng",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy mệnh đề sau 随着",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "随着我来中国学习，我的汉语进步了。",
              "wrong": true,
              "vi": "Cùng với việc tôi đến Trung Quốc học, tiếng Trung của tôi tiến bộ rồi."
            },
            {
              "side": "right",
              "sayVi": "Sau **随着** phải là **cụm danh từ chỉ sự biến đổi liên tục**, không ghép trực tiếp mệnh đề sự việc!",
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
              "sayVi": "Thay bằng cụm danh từ biến đổi như **时间的推移** hoặc **年龄的增长** nhé."
            },
            {
              "side": "right",
              "zh": "随着时间的推移，我的汉语越来越好了。",
              "py": "Suízhe shíjiān de tuīyí, wǒ de Hànyǔ yuèláiyuè hǎo le.",
              "speak": true,
              "vi": "Theo thời gian trôi qua, tiếng Trung của tôi ngày càng tốt hơn."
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
              "zh": "随着年龄的增长，我越来越理解父母的辛苦了。",
              "py": "Suízhe niánlíng de zēngzhǎng, wǒ yuèláiyuè lǐjiě fùmǔ de xīnkǔ le.",
              "speak": true,
              "fn": 2,
              "vi": "Cùng với tuổi tác tăng lên, tôi ngày càng hiểu sự vất vả của bố mẹ hơn."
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
              "zh": "作为留学生，一开始我还不太适应这里的生活。",
              "py": "Zuòwéi liúxuéshēng, yì kāishǐ wǒ hái bú tài shìyìng zhèlǐ de shēnghuó.",
              "speak": true,
              "vi": "Là du học sinh, ban đầu tôi vẫn chưa quen lắm với cuộc sống ở đây."
            },
            {
              "side": "right",
              "zh": "随着生活体验的增加，你很快就会适应的！",
              "py": "Suízhe shēnghuó tǐyàn de zēngjiā, nǐ hěn kuài jiù huì shìyìng de!",
              "speak": true,
              "fn": 3,
              "vi": "Cùng với trải nghiệm cuộc sống tăng lên, bạn sẽ rất nhanh thích nghi thôi!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**随着** dùng với **cụm danh từ** diễn tả một quá trình thay đổi theo thời gian (_随着时间的推移_, _随着生活体验的增加_), không đứng trước mệnh đề chỉ hành động đơn lẻ."
        },
        {
          "mark": "*2",
          "text": "Các cụm rất hay gặp trong đề HSK 4: **随着年龄的增长** (cùng với tuổi tác tăng lên), **随着经济的发展** (cùng với sự phát triển kinh tế)."
        },
        {
          "mark": "*3",
          "text": "Vế kết quả phía sau **随着** thường dùng kèm **越来越……** hoặc **渐渐** để nhấn mạnh sự chuyển biến tương ứng."
        }
      ]
    },
    {
      "formula": "(Chủ ngữ +) 一方面 + Mặt 1，另一方面 + (也/又) + Mặt 2",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy ghép lệch cặp",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "选择这个专业，一方面是因为兴趣，而且也是为了工作。",
              "wrong": true,
              "vi": "Chọn chuyên ngành này, một mặt vì sở thích, hơn nữa cũng vì công việc."
            },
            {
              "side": "right",
              "sayVi": "Đừng ghép lệch cặp! Đã mở bằng **一方面** thì vế sau phải đóng bằng **另一方面**.",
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
              "sayVi": "Phân tích hai mặt song song của cùng một sự việc:"
            },
            {
              "side": "right",
              "zh": "选择这个专业，一方面是因为兴趣，另一方面也是为了以后的工作。",
              "py": "Xuǎnzé zhège zhuānyè, yìfāngmiàn shì yīnwèi xìngqù, lìng yìfāngmiàn yě shì wèile yǐhòu de gōngzuò.",
              "speak": true,
              "fn": 2,
              "vi": "Chọn chuyên ngành này một mặt vì sở thích, mặt khác cũng vì công việc sau này."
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
              "zh": "当留学生一方面能学好语言，另一方面也能体验不同的文化。",
              "py": "Dāng liúxuéshēng yìfāngmiàn néng xuéhǎo yǔyán, lìng yìfāngmiàn yě néng tǐyàn bùtóng de wénhuà.",
              "speak": true,
              "vi": "Làm du học sinh một mặt học tốt được ngôn ngữ, mặt khác cũng trải nghiệm được các nền văn hóa khác nhau."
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
              "zh": "老是看手机，一方面影响学习，另一方面也让人很累。",
              "py": "Lǎoshi kàn shǒujī, yìfāngmiàn yǐngxiǎng xuéxí, lìng yìfāngmiàn yě ràng rén hěn lèi.",
              "speak": true,
              "fn": 3,
              "vi": "Suốt ngày xem điện thoại, một mặt ảnh hưởng việc học, mặt khác cũng khiến người ta rất mệt."
            },
            {
              "side": "right",
              "zh": "那上课的时候就把手机收起来吧，这样才能专心！",
              "py": "Nà shàngkè de shíhou jiù bǎ shǒujī shōuqǐlái ba, zhèyàng cái néng zhuānxīn!",
              "speak": true,
              "vi": "Vậy lúc lên lớp thì cất điện thoại đi nhé, như thế mới tập trung được!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**一方面……另一方面……** là cặp liên từ cố định để trình bày hai khía cạnh song song; tránh trộn sang **而且** hay bỏ mất chữ **另**."
        },
        {
          "mark": "*2",
          "text": "Vế thứ hai sau **另一方面** thường thêm **也 / 还 / 又** để câu liền mạch hơn."
        },
        {
          "mark": "*3",
          "text": "Hai vế có thể cùng nêu 2 lý do, 2 lợi ích, 2 tác hại hoặc đặt 2 mặt đối chiếu cạnh nhau (với chủ ngữ chung đặt ở đầu câu)."
        }
      ]
    },
    {
      "formula": "一 + 脸/手/盒/屋子/桌子 + Danh từ / Tính từ",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy thêm 个",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "爸爸能写得一个手好字！",
              "wrong": true,
              "vi": "Bố có thể viết được nét chữ rất đẹp!"
            },
            {
              "side": "right",
              "sayVi": "Danh từ dùng làm lượng từ thì **bỏ 个** đi! Phải nói là **一手好字**.",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_present",
            "mao_happy"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我爷爷的字写得特别好，爸爸也写得一手好字。",
              "py": "Wǒ yéye de zì xiě de tèbié hǎo, bàba yě xiě de yì shǒu hǎo zì.",
              "speak": true,
              "fn": 2,
              "vi": "Chữ ông nội tôi viết rất đẹp, bố tôi cũng viết được nét chữ rất đẹp."
            },
            {
              "side": "right",
              "zh": "真厉害！我妈妈也能做一手好菜呢！",
              "py": "Zhēn lìhai! Wǒ māma yě néng zuò yì shǒu hǎo cài ne!",
              "speak": true,
              "vi": "Giỏi quá! Mẹ mình cũng nấu được tay nghề món ngon lắm đấy!"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_aha",
            "alex_listen"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "你跑了一身汗，怎么还一脸高兴的样子？",
              "py": "Nǐ pǎo le yì shēn hàn, zěnme hái yì liǎn gāoxìng de yàngzi?",
              "speak": true,
              "fn": 3,
              "vi": "Cậu chạy mồ hôi nhễ nhại, sao trông vẻ mặt vẫn hớn hở thế?"
            },
            {
              "side": "right",
              "zh": "因为朋友送了我一盒很香的茶叶！",
              "py": "Yīnwèi péngyou sòng le wǒ yì hé hěn xiāng de cháyè!",
              "speak": true,
              "vi": "Vì bạn mình tặng cho mình một hộp trà lá rất thơm!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "mao_wave"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "快进来吧！他做了一桌子好菜，还买了一屋子鲜花！",
              "py": "Kuài jìnlái ba! Tā zuò le yì zhuōzi hǎo cài, hái mǎi le yì wūzi xiānhuā!",
              "speak": true,
              "vi": "Mau vào đi! Anh ấy nấu đầy cả một bàn món ngon, lại còn mua đầy cả phòng hoa tươi!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "一屋子朋友聚在一起，桌面摆满一桌子美食，真幸福！",
              "py": "Yì wūzi péngyou jù zài yìqǐ, zhuōmiàn bǎimǎn yì zhuōzi měishí, zhēn xìngfú!",
              "speak": true,
              "fn": 4,
              "vi": "Đầy một phòng bạn bè tụ họp bên nhau, mặt bàn bày kín cả bàn đồ ngon, thật hạnh phúc!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Các danh từ **脸, 手, 盒, 屋子, 桌子** khi mượn làm lượng từ đi thẳng sau số từ **一** (_一脸_, _一手_, _一盒_), tuyệt đối không chèn **个**."
        },
        {
          "mark": "*2",
          "text": "**一手 + Danh từ** khen tài nghệ khéo léo: **写得一手好字** (viết chữ đẹp), **做一手好菜** (nấu ăn khéo)."
        },
        {
          "mark": "*3",
          "text": "**一脸 + Danh từ/Tính từ** tả biểu cảm hoặc thứ phủ đầy mặt (**一脸汗**, **一脸幸福**, **一脸严肃**); **一盒** chỉ một hộp đồ."
        },
        {
          "mark": "*4",
          "text": "**一屋子** và **一桌子** nhấn mạnh số lượng nhiều đến mức **đầy ắp cả căn phòng / kín cả mặt bàn**."
        }
      ]
    },
    {
      "formula": "Chủ ngữ + 老(是) + Động từ (cứ mãi...) · Cụm cố định 一A一B",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy hiểu nhầm 老",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "他老迟到，说明他年纪很大了。",
              "wrong": true,
              "vi": "Anh ấy hay đi muộn, chứng tỏ anh ấy lớn tuổi rồi."
            },
            {
              "side": "right",
              "sayVi": "**老** đứng trước động từ là phó từ **cứ mãi / suốt ngày**, không liên quan tới tuổi tác!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_sigh",
            "mao_peek"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "你怎么老是迟到啊？闹钟又没响吗？",
              "py": "Nǐ zěnme lǎoshi chídào a? Nàozhōng yòu méi xiǎng ma?",
              "speak": true,
              "fn": 2,
              "vi": "Sao cậu cứ đi muộn suốt thế? Đồng hồ báo thức lại không kêu à?"
            },
            {
              "side": "right",
              "zh": "不好意思！我最近老忘带钥匙，真好笑。",
              "py": "Bù hǎoyìsi! Wǒ zuìjìn lǎo wàng dài yàoshi, zhēn hǎoxiào.",
              "speak": true,
              "vi": "Ngại quá! Gần đây mình cứ quên mang chìa khóa mãi, buồn cười thật."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_teach"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "请把今天发生的事情一五一十地告诉老师。",
              "py": "Qǐng bǎ jīntiān fāshēng de shìqing yìwǔyīshí de gàosu lǎoshī.",
              "speak": true,
              "fn": 3,
              "vi": "Hãy kể lại đầu đuôi ngọn ngành sự việc hôm nay cho thầy giáo."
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
              "zh": "学习的时候要一心一意，不要一边看书一边玩手机。",
              "py": "Xuéxí de shíhou yào yìxīnyíyì, búyào yìbiān kànshū yìbiān wán shǒujī.",
              "speak": true,
              "vi": "Lúc học phải chuyên tâm nhất ý, đừng vừa đọc sách vừa nghịch điện thoại."
            },
            {
              "side": "right",
              "zh": "说得对！我们的一言一行都要认真负责。",
              "py": "Shuō de duì! Wǒmen de yìyányìxíng dōu yào rènzhēn fùzé.",
              "speak": true,
              "fn": 4,
              "vi": "Nói đúng lắm! Từng lời nói việc làm của chúng ta đều phải nghiêm túc có trách nhiệm."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "mao_happy"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "愿大家一生一世都快快乐乐，永远保持初心！",
              "py": "Yuàn dàjiā yìshēngyíshì dōu kuàikuàilèlè, yǒngyuǎn bǎochí chūxīn!",
              "speak": true,
              "vi": "Chúc mọi người trọn đời trọn kiếp đều vui vẻ, mãi giữ vững tâm nguyện ban đầu!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Phó từ **老 / 老是** đứng trước động từ biểu thị tần suất lặp đi lặp lại (_suốt ngày, cứ mãi_), hoàn toàn khác tính từ **老** (_già, cũ_)."
        },
        {
          "mark": "*2",
          "text": "**老(是)** thường mang sắc thái phàn nàn nhẹ về một thói quen không hay như **老是迟到**, **老发脾气**."
        },
        {
          "mark": "*3",
          "text": "Cụm **一五一十** nghĩa là _kể rành mạch đầu đuôi ngọn ngành_, hay làm trạng ngữ nối với **地 + động từ**."
        },
        {
          "mark": "*4",
          "text": "Bộ cụm **一A一B** thường gặp: **一心一意** (toàn tâm toàn ý), **一言一行** (lời nói việc làm), **一生一世** (trọn đời trọn kiếp)."
        }
      ]
    }
  ],
  "hsk4a-2": [
    {
      "formula": "Chủ ngữ + 并 + 不/没 + V/Adj · 由于 + [Nguyên nhân]，[Kết quả]",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy dùng 并 khẳng định",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这套房子的房租并很便宜！",
              "wrong": true,
              "vi": "Tiền thuê căn nhà này thực ra rất rẻ!"
            },
            {
              "side": "right",
              "sayVi": "Phó từ **并** (kỳ thực) **bắt buộc** đi với phủ định **不 / 没**, không dùng trong câu khẳng định!",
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
              "zh": "很多人以为房东很严肃，其实他并不可怕。",
              "py": "Hěn duō rén yǐwéi fángdōng hěn yánsù, qíshí tā bìng bù kěpà.",
              "speak": true,
              "fn": 2,
              "vi": "Nhiều người tưởng chủ nhà nghiêm khắc lắm, thực ra ông ấy chẳng đáng sợ chút nào."
            },
            {
              "side": "right",
              "zh": "我也以为这套房子很贵，其实房租并不高！",
              "py": "Wǒ yě yǐwéi zhè tào fángzi hěn guì, qíshí fángzū bìng bù gāo!",
              "speak": true,
              "vi": "Mình cũng tưởng căn nhà này đắt lắm, kỳ thực tiền thuê đâu có cao!"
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
              "zh": "由于房租比较合适，我很快就答应租下来了。",
              "py": "Yóuyú fángzū bǐjiào héshì, wǒ hěn kuài jiù dāying zū xiàlái le.",
              "speak": true,
              "fn": 3,
              "vi": "Do tiền thuê khá hợp lý, tôi rất nhanh đã đồng ý thuê lại."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_listen"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "由于今天下大雨，我们没去看看那套房子。",
              "py": "Yóuyú jīntiān xià dàyǔ, wǒmen méi qù kànkan nà tào fángzi.",
              "speak": true,
              "vi": "Do hôm nay mưa to, chúng tôi chưa đi xem qua căn nhà đó."
            },
            {
              "side": "right",
              "zh": "没关系，由于路上堵车，房东也还没到呢。",
              "py": "Méi guānxi, yóuyú lùshang dǔchē, fángdōng yě hái méi dào ne.",
              "speak": true,
              "fn": 4,
              "vi": "Không sao đâu, do trên đường tắc xe, chủ nhà cũng vẫn chưa đến mà."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "mao_happy"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "太巧了！我其实并没有等太久，咱们现在上去吧。",
              "py": "Tài qiǎo le! Wǒ qíshí bìng méiyǒu děng tài jiǔ, zánmen xiànzài shàngqù ba.",
              "speak": true,
              "vi": "Khéo quá! Thực ra tôi chẳng hề đợi quá lâu đâu, chúng ta lên bây giờ thôi."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**并** dùng để bác bỏ hiểu lầm nên luôn kết hợp với **不 / 没 / 没有** (_并不难_, _并没有答应_), không đứng trước _很 / 非常_."
        },
        {
          "mark": "*2",
          "text": "Mẫu **其实 + S + 并 + 不/没……** là cấu trúc phản bác nhẹ nhàng cực phổ biến trong giao tiếp HSK 4."
        },
        {
          "mark": "*3",
          "text": "**由于** mang sắc thái trang trọng, chặt chẽ, thường đặt ở đầu câu (trước cả chủ ngữ) để nêu nguyên nhân khách quan."
        },
        {
          "mark": "*4",
          "text": "Phân biệt: khẩu ngữ thân mật hay dùng **因为……所以……**, còn văn viết/giải thích lý do rõ ràng hay dùng **由于……** (thường không cần **所以**)."
        }
      ]
    },
    {
      "formula": "[Phương án đơn giản] + 就是了 · Vế 1，不过 + Vế chuyển ý nhẹ",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy ngữ khí gắt",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "房租有点儿贵，但是你马上搬走就是了！",
              "wrong": true,
              "vi": "Tiền thuê hơi đắt, nhưng bạn lập tức dọn đi là xong!"
            },
            {
              "side": "right",
              "sayVi": "**……就是了** dùng để trấn an nhẹ nhàng; đừng ghép với **但是** mang giọng ép buộc!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_present",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这件裙子有点儿长，不过改短一点儿就是了。",
              "py": "Zhè jiàn qúnzi yǒudiǎnr cháng, búguò gǎi duǎn yìdiǎnr jiùshì le.",
              "speak": true,
              "fn": 2,
              "vi": "Chiếc váy này hơi dài chút, nhưng mà sửa ngắn đi một tí là ổn thôi."
            },
            {
              "side": "right",
              "zh": "原来这么简单！那我也不用再挑新的了。",
              "py": "Yuánlái zhème jiǎndān! Nà wǒ yě búyòng zài tiāo xīn de le.",
              "speak": true,
              "vi": "Hóa ra đơn giản vậy! Thế mình cũng không cần chọn cái mới nữa."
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
              "zh": "这个房间挺干净，不过离地铁站稍微远了一点儿。",
              "py": "Zhège fángjiān tǐng gānjìng, búguò lí dìtiězhàn shāowēi yuǎn le yìdiǎnr.",
              "speak": true,
              "fn": 3,
              "vi": "Căn phòng này khá sạch sẽ, nhưng mà cách ga tàu điện ngầm hơi xa một chút."
            },
            {
              "side": "right",
              "zh": "没问题，每天早上骑车过去就是了！",
              "py": "Méi wèntí, měitiān zǎoshang qíchē guòqù jiùshì le!",
              "speak": true,
              "vi": "Không vấn đề gì, mỗi sáng đạp xe qua đó là được thôi!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_teach"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "日常用品还没买齐，不过下楼去超市买就是了。",
              "py": "Rìcháng yòngpǐn hái méi mǎiqí, búguò xià lóu qù chāoshì mǎi jiùshì le.",
              "speak": true,
              "vi": "Đồ dùng hằng ngày vẫn chưa mua đủ, nhưng xuống lầu ra siêu thị mua là xong thôi."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**不过** chuyển ý mềm mỏng hơn **但是**, thường chỉ bổ sung một hạn chế nhỏ hoặc phương án giải quyết nhẹ nhàng."
        },
        {
          "mark": "*2",
          "text": "**……就是了** đặt ở cuối câu mang nghĩa _cứ làm thế là xong, chẳng có gì to tát đâu_, dùng để khuyên nhủ hoặc trấn an."
        },
        {
          "mark": "*3",
          "text": "Khuôn quen thuộc trong đời sống: **[Điểm tốt]，不过 + [Hạn chế nhỏ]，[Cách xử lý] + 就是了**."
        }
      ]
    },
    {
      "formula": "Động từ + (了) + Số + 场/顿/趟 · Cụm cố định 无A无B",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy lộn lượng từ",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我昨天去了一顿超市，又吃了一场火锅。",
              "wrong": true,
              "vi": "Hôm qua tôi đi một bữa siêu thị, lại ăn một trận lẩu."
            },
            {
              "side": "right",
              "sayVi": "Lộn hết rồi! Đi về dùng **趟**, ăn uống dùng **顿**, mưa gió mới dùng **场**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_happy"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "昨天我的中国朋友请我吃了一顿特别好吃的中餐。",
              "py": "Zuótiān wǒ de Zhōngguó péngyou qǐng wǒ chī le yí dùn tèbié hǎochī de Zhōngcān.",
              "speak": true,
              "fn": 2,
              "vi": "Hôm qua bạn Trung Quốc mời tôi ăn một bữa món Trung cực ngon."
            },
            {
              "side": "right",
              "zh": "明天我也要去一趟超市，买点儿水果回家。",
              "py": "Míngtiān wǒ yě yào qù yí tàng chāoshì, mǎi diǎnr shuǐguǒ huíjiā.",
              "speak": true,
              "vi": "Ngày mai mình cũng phải đi một chuyến siêu thị, mua ít hoa quả về nhà."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_sigh",
            "mao_peek"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "刚刚下了一场大雨，还好我提前回宿舍了！",
              "py": "Gānggāng xià le yì chǎng dàyǔ, hái hǎo wǒ tíqián huí sùshè le!",
              "speak": true,
              "fn": 3,
              "vi": "Vừa mới đổ một cơn mưa to, may mà tôi về ký túc xá trước rồi!"
            },
            {
              "side": "right",
              "zh": "小猫无声无息地走进房间，没有发出一点儿声音。",
              "py": "Xiǎomāo wúshēngwúxī de zǒujìn fángjiān, méiyǒu fāchū yìdiǎnr shēngyīn.",
              "speak": true,
              "fn": 4,
              "vi": "Chú mèo con lặng lẽ bước vào phòng, không phát ra chút tiếng động nào."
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
              "zh": "他在这座城市无亲无故，朋友们却无时无刻不关心他。",
              "py": "Tā zài zhè zuò chéngshì wúqīnwúgù, péngyoumen què wúshíwúkè bù guānxīn tā.",
              "speak": true,
              "vi": "Anh ấy không thân thích ở thành phố này, nhưng bạn bè lúc nào cũng quan tâm anh ấy."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "mao_wave"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "站在海边看着无边无际的大海，烦心事都忘了！",
              "py": "Zhàn zài hǎibiān kànzhe wúbiānwújì de dàhǎi, fánxīnshì dōu wàng le!",
              "speak": true,
              "vi": "Đứng bên bờ biển ngắm đại dương mênh mông không bến bờ, chuyện phiền muộn quên sạch!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Phân biệt 3 động lượng từ: **趟** = chuyến đi rồi quay về (_去一趟_); **顿** = bữa ăn hoặc trận mắng (_吃一顿_); **场** = cơn/trận có đầu có cuối (_一场大雨_)."
        },
        {
          "mark": "*2",
          "text": "Gặp chữ **顿**: nhớ ngay **吃一顿火锅** (ăn một bữa lẩu), **一日三顿** (ngày ba bữa)."
        },
        {
          "mark": "*3",
          "text": "Gặp chữ **场**: **一场大雨** (một trận mưa to), **一场大病** (một trận ốm nặng), **看一场电影** (xem một bộ phim)."
        },
        {
          "mark": "*4",
          "text": "Cụm **无A无B** mang nghĩa _không có cả A lẫn B_: **无声无息** (im hơi lặng tiếng), **无亲无故** (không thân thích), **无边无际** (mênh mông), **无时无刻不** (mọi lúc đều)."
        }
      ]
    },
    {
      "formula": "(Chủ ngữ +) 不是 + A，就是 + B (chỉ rơi vào 1 trong 2 khả năng)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy trộn 还是",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "周末他不是在图书馆，还是在家睡觉。",
              "wrong": true,
              "vi": "Cuối tuần anh ấy không ở thư viện, hay là ở nhà ngủ."
            },
            {
              "side": "right",
              "sayVi": "Câu trần thuật chỉ 2 khả năng cố định phải dùng **不是……就是……**, không dùng **还是**!",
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
              "zh": "在北京租房子真不容易，不是离公司太远，就是价格太贵。",
              "py": "Zài Běijīng zū fángzi zhēn bù róngyì, bú shì lí gōngsī tài yuǎn, jiùshì jiàgé tài guì.",
              "speak": true,
              "fn": 2,
              "vi": "Thuê nhà ở Bắc Kinh thật không dễ, không xa công ty quá thì giá cũng đắt quá."
            },
            {
              "side": "right",
              "zh": "难怪他周末不是去看房，就是在看房的路上！",
              "py": "Nánguài tā zhōumò bú shì qù kànfáng, jiùshì zài kànfáng de lùshang!",
              "speak": true,
              "vi": "Thảo nào cuối tuần anh ấy không đi xem nhà thì cũng đang trên đường đi xem nhà!"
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
              "zh": "这几天天气真奇怪，不是刮大风，就是下大雨。",
              "py": "Zhè jǐ tiān tiānqì zhēn qíguài, bú shì guā dàfēng, jiùshì xià dàyǔ.",
              "speak": true,
              "fn": 3,
              "vi": "Mấy hôm nay thời tiết thật kỳ lạ, không thổi gió to thì cũng đổ mưa lớn."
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
              "zh": "新房子基本上很舒服，房东不是来修门窗，就是送水果过来。",
              "py": "Xīn fángzi jīběnshang hěn shūfu, fángdōng bú shì lái xiū ménchuāng, jiùshì sòng shuǐguǒ guòlái.",
              "speak": true,
              "vi": "Nhà mới về cơ bản rất thoải mái, chủ nhà không sang sửa cửa nẻo thì cũng mang hoa quả sang."
            },
            {
              "side": "right",
              "zh": "能租到这么合适的房子，真是太幸运了！",
              "py": "Néng zūdào zhème héshì de fángzi, zhēn shì tài xìngyùn le!",
              "speak": true,
              "vi": "Thuê được căn nhà hợp lý như vậy, đúng là may mắn quá!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**不是……，就是……** khẳng định sự việc quanh quẩn giữa hai lựa chọn A và B; còn **不是……还是……** chỉ dùng khi hỏi hoặc phỏng đoán."
        },
        {
          "mark": "*2",
          "text": "Khi hai vế có cùng chủ ngữ, đặt **chủ ngữ trước 不是** (_他不是……就是……_); nếu khác chủ ngữ, đặt **不是** đứng đầu mỗi vế."
        },
        {
          "mark": "*3",
          "text": "Mẫu câu này hay dùng để miêu tả thói quen lặp lại hoặc hoàn cảnh éo le chỉ có đúng 2 khả năng."
        }
      ]
    }
  ],
  "hsk4a-3": [
    {
      "formula": "不仅 / 不光 + Vế 1，而且 / 还 + Vế 2 (，甚至 + Cao trào)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy vị trí chủ ngữ",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "不仅他会说汉语，而且他还会写汉字。",
              "wrong": true,
              "vi": "Không chỉ anh ấy biết nói tiếng Trung, mà anh ấy còn biết viết chữ Hán."
            },
            {
              "side": "right",
              "sayVi": "Hai vế **cùng chủ ngữ 他** thì **不仅** phải đứng **sau chủ ngữ**!",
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
              "zh": "他不仅会说汉语，而且汉字也写得特别好看！",
              "py": "Tā bùjǐn huì shuō Hànyǔ, érqiě Hànzì yě xiě de tèbié hǎokàn!",
              "speak": true,
              "fn": 2,
              "vi": "Anh ấy không chỉ biết nói tiếng Trung, mà chữ Hán cũng viết cực đẹp!"
            },
            {
              "side": "right",
              "zh": "这款手机不仅拍照清楚，而且电池耐用，甚至连防水功能都有！",
              "py": "Zhè kuǎn shǒujī bùjǐn pāizhào qīngchu, érqiě diànchí nàiyòng, shènzhì lián fángshuǐ gōngnéng dōu yǒu!",
              "speak": true,
              "fn": 3,
              "vi": "Chiếc điện thoại này không chỉ chụp nét mà pin còn bền, thậm chí có cả chống nước!"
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
              "zh": "现在手机不光能发文件，而且能扫一下付款，甚至不用带钱包！",
              "py": "Xiànzài shǒujī bùguāng néng fā wénjiàn, érqiě néng sǎo yíxià fùkuǎn, shènzhì búyòng dài qiánbāo!",
              "speak": true,
              "vi": "Bây giờ điện thoại chẳng những gửi được tài liệu, mà còn quét mã thanh toán được, thậm chí không cần mang ví!"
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
              "zh": "不仅我们部门用这个软件，其他小组也都在用！",
              "py": "Bùjǐn wǒmen bùmén yòng zhège ruǎnjiàn, qítā xiǎozǔ yě dōu zài yòng!",
              "speak": true,
              "vi": "Không chỉ phòng ban chúng tôi dùng phần mềm này, các tổ khác cũng đều đang dùng!"
            },
            {
              "side": "right",
              "zh": "真方便，大家的工作效率一下子提高了很多！",
              "py": "Zhēn fāngbiàn, dàjiā de gōngzuò xiàolǜ yíxiàzi tígāo le hěn duō!",
              "speak": true,
              "vi": "Tiện thật đấy, hiệu suất công việc của mọi người tăng lên rõ rệt!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Quy tắc vàng phòng thi: **1 chủ ngữ** thì **Chủ ngữ + 不仅……，而且……** (_他不仅……_); **2 chủ ngữ khác nhau** thì **不仅 + S1……，而且 + S2……** (_不仅我们部门……，其他小组也……_)."
        },
        {
          "mark": "*2",
          "text": "**不光** nghĩa tương đương **不仅** (hay dùng trong văn nói), vế sau thường phối với **还 / 而且 / 也**."
        },
        {
          "mark": "*3",
          "text": "Khi muốn đẩy ý lên mức cao nhất ngoài mong đợi, thêm **甚至** (thậm chí) và hay ghép cùng **连……都……**."
        }
      ]
    },
    {
      "formula": "[Hoàn cảnh trước]，于是 + [Quyết định / Hành động nối tiếp]",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy ghép 因为…于是",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "因为我忘了带现金，于是用手机扫了一下。",
              "wrong": true,
              "vi": "Vì tôi quên mang tiền mặt, thế là dùng điện thoại quét một cái."
            },
            {
              "side": "right",
              "sayVi": "Đã dùng **因为** thì kết bằng **所以**, không mở bằng **因为** rồi nối với **于是**!",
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
              "zh": "我忘了带现金，于是用手机扫了一下二维码。",
              "py": "Wǒ wàng le dài xiànjīn, yúshì yòng shǒujī sǎo le yíxià èrwéimǎ.",
              "speak": true,
              "fn": 2,
              "vi": "Tôi quên mang tiền mặt, thế là dùng điện thoại quét mã một cái."
            },
            {
              "side": "right",
              "zh": "部门群里发来新文件，于是我马上下载来看。",
              "py": "Bùmén qún lǐ fālái xīn wénjiàn, yúshì wǒ mǎshàng xiàzǎi lái kàn.",
              "speak": true,
              "vi": "Trong nhóm phòng ban gửi tới tệp mới, thế là mình tải về xem ngay."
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
              "zh": "大家觉得这个办法不错，于是决定再次开会讨论。",
              "py": "Dàjiā juéde zhège bànfǎ búcuò, yúshì juédìng zàicì kāihuì tǎolùn.",
              "speak": true,
              "fn": 3,
              "vi": "Mọi người thấy cách này rất ổn, thế là quyết định họp thảo luận lại một lần nữa."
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
              "zh": "手机支付这么方便，从此我出门很少带现金了。",
              "py": "Shǒujī zhīfù zhème fāngbiàn, cóngcǐ wǒ chūmén hěn shǎo dài xiànjīn le.",
              "speak": true,
              "vi": "Thanh toán điện thoại tiện thế này, từ đó về sau mình ra ngoài rất ít mang tiền mặt."
            },
            {
              "side": "right",
              "zh": "我也是，遇到不懂的词，于是立刻查词典！",
              "py": "Wǒ yě shì, yùdào bù dǒng de cí, yúshì lìkè chá cídiǎn!",
              "speak": true,
              "vi": "Tôi cũng thế, gặp từ chưa hiểu, thế là tra từ điển ngay lập tức!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**因为……所以……** nhấn mạnh quan hệ nhân quả; còn **于是** (_thế là_) nối tiếp hành động nảy sinh ngay sau tình huống trước đó, không bắt cặp với **因为**."
        },
        {
          "mark": "*2",
          "text": "**于是** đứng ở đầu vế sau; hai vế có thể dùng cùng một chủ ngữ hoặc hai chủ ngữ khác nhau."
        },
        {
          "mark": "*3",
          "text": "Vế sau **于是** thường nêu một quyết định hoặc hành động cụ thể diễn ra nối tiếp nhau trong mạch kể chuyện."
        }
      ]
    },
    {
      "formula": "首先 + Bước 1，然后 + Bước 2，(最后 + Bước kết) · Cụm 有A有B",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đảo trình tự",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我然后把文件发给大家，首先检查一遍。",
              "wrong": true,
              "vi": "Tôi sau đó gửi tệp cho mọi người, trước tiên kiểm tra một lượt."
            },
            {
              "side": "right",
              "sayVi": "Phải xếp đúng thứ tự thời gian: **首先** (trước tiên) rồi mới tới **然后** (sau đó)!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_present",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "寄快递时，我首先写好地址，然后交给快递员，最后付钱。",
              "py": "Jì kuàidì shí, wǒ shǒuxiān xiěhǎo dìzhǐ, ránhòu jiāogěi kuàidìyuán, zuìhòu fùqián.",
              "speak": true,
              "fn": 2,
              "vi": "Khi gửi chuyển phát, trước tiên tôi ghi rõ địa chỉ, rồi đưa cho nhân viên, cuối cùng trả tiền."
            },
            {
              "side": "right",
              "zh": "手机扫码也一样，首先打开软件，然后扫一下二维码！",
              "py": "Shǒujī sǎomǎ yě yíyàng, shǒuxiān dǎkāi ruǎnjiàn, ránhòu sǎo yíxià èrwéimǎ!",
              "speak": true,
              "vi": "Quét mã trên điện thoại cũng vậy, trước hết mở ứng dụng, sau đó quét mã một cái!"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_listen"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "刚才开会时，大家有问有答，讨论得有声有色！",
              "py": "Gāngcái kāihuì shí, dàjiā yǒuwènyǒudá, tǎolùn de yǒushēngyǒusè!",
              "speak": true,
              "fn": 3,
              "vi": "Lúc họp ban nãy, mọi người có hỏi có đáp, thảo luận thật sôi nổi sinh động!"
            },
            {
              "side": "right",
              "zh": "下班后大家还一起去吃饭，一路上有说有笑。",
              "py": "Xiàbān hòu dàjiā hái yìqǐ qù chīfàn, yílù shàng yǒushuōyǒuxiào.",
              "speak": true,
              "vi": "Tan làm mọi người còn đi ăn cùng nhau, dọc đường vừa nói vừa cười."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "他在小组里做事特别认真，每次都会有始有终地做完。",
              "py": "Tā zài xiǎozǔ lǐ zuòshì tèbié rènzhēn, měicì dōu huì yǒushǐyǒuzhōng de zuòwán.",
              "speak": true,
              "fn": 4,
              "vi": "Anh ấy làm việc trong tổ rất nghiêm túc, lần nào cũng làm trọn vẹn từ đầu đến cuối."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "mao_wave"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "好朋友之间有来有往，感情才会越来越深！",
              "py": "Hǎo péngyou zhījiān yǒuláiyǒuwǎng, gǎnqíng cái huì yuèláiyuè shēn!",
              "speak": true,
              "vi": "Giữa bạn thân với nhau có đi có lại, tình cảm mới ngày càng sâu đậm!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Chuỗi trình tự chuẩn mực: **首先……，然后……，最后……**; tuyệt đối không đặt **然后** lên trước **首先**."
        },
        {
          "mark": "*2",
          "text": "Khi hướng dẫn thao tác hay trình bày kế hoạch, dùng **首先……然后……最后……** giúp câu mạch lạc, dễ theo dõi."
        },
        {
          "mark": "*3",
          "text": "Cụm **有A有B** gợi bức tranh sinh động hai chiều: **有问有答** (có hỏi có đáp), **有声有色** (sống động), **有说有笑** (vừa nói vừa cười)."
        },
        {
          "mark": "*4",
          "text": "Ghi nhớ thêm: **有始有终** (làm có đầu có cuối) và **有来有往** (có qua có lại)."
        }
      ]
    }
  ],
  "hsk4a-4": [
    {
      "formula": "V + 得 / 不 + 了 (liǎo) · 来得及 / 来不及 (+ Động từ)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy vị trí 不",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "单位突然有事，我明天不去得了。",
              "wrong": true,
              "vi": "Cơ quan đột nhiên có việc, ngày mai em không đi được rồi."
            },
            {
              "side": "right",
              "sayVi": "Phải đặt **不** vào giữa động từ và **了** (liǎo): **去不了**, không nói _不去得了_!",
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
              "sayVi": "Nhớ âm đọc ở đây là **liǎo** (_nổi, hết_), không phải **le** đâu nhé!",
              "fn": 2
            },
            {
              "side": "right",
              "zh": "明白了！工厂这么忙，我明天去不了了。",
              "py": "Míngbai le! Gōngchǎng zhème máng, wǒ míngtiān qùbuliǎo le.",
              "speak": true,
              "vi": "Em hiểu rồi! Nhà máy bận thế này, ngày mai em không đi được rồi."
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
              "zh": "别担心，这么多工作，我们几个人一起干，今天一定做得了！",
              "py": "Bié dānxīn, zhème duō gōngzuò, wǒmen jǐ gè rén yìqǐ gàn, jīntiān yídìng zuòdeliǎo!",
              "speak": true,
              "vi": "Đừng lo, nhiều việc thế này mấy anh em cùng làm, hôm nay nhất định làm xuể!"
            }
          ]
        },
        {
          "stamp": "Bẫy vị trí 来不及",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "都八点了，我吃早饭来不及了。",
              "wrong": true,
              "vi": "Đã tám giờ rồi, em không kịp ăn sáng nữa rồi."
            },
            {
              "side": "right",
              "sayVi": "**来得及 / 来不及** đứng **trước** động từ nhé: **来不及吃早饭了**!",
              "fn": 3
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_listen"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "早晨起床晚了，现在去单位还来得及吗？",
              "py": "Zǎochen qǐchuáng wǎn le, xiànzài qù dānwèi hái láidejí ma?",
              "speak": true,
              "vi": "Sáng sớm dậy muộn rồi, bây giờ đến cơ quan còn kịp không ạ?"
            },
            {
              "side": "right",
              "zh": "坐地铁的话还来得及，不过来不及买早饭了。",
              "py": "Zuò dìtiě dehuà hái láidejí, búguò láibují mǎi zǎofàn le.",
              "speak": true,
              "vi": "Nếu đi tàu điện ngầm thì vẫn kịp, nhưng không kịp mua bữa sáng đâu."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "遇到困难别客气，很高兴能帮到你！",
              "py": "Yùdào kùnnan bié kèqi, hěn gāoxìng néng bāngdào nǐ!",
              "speak": true,
              "vi": "Gặp khó khăn đừng khách sáo, rất vui vì đã giúp được bạn!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Cấu trúc khả năng **V + 得 / 不 + 了 (liǎo)** luôn đặt **得** hoặc **不** ngay **sau động từ**, trước **了**: **去不了** (_không đi nổi_), **做得了** (_làm nổi_)."
        },
        {
          "mark": "*2",
          "text": "Ở đây **了** đọc là **liǎo** (_nổi, hết, xong_). Khi cuối câu có thêm **了 (le)** báo đổi tình huống sẽ thành **去不了了** (_qùbuliǎo le_)."
        },
        {
          "mark": "*3",
          "text": "**来得及** (_còn kịp_) và **来不及** (_không kịp_) có thể đứng một mình làm vị ngữ hoặc đứng **trước động từ**: **来不及吃早饭**, **来得及赶上火车**."
        }
      ]
    },
    {
      "formula": "既 + A + 又 / 也 + B · Vế 1，再说 + Vế 2 (thêm lý do)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy lệch sắc thái",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这家单位既离家近，又工资不高。",
              "wrong": true,
              "vi": "Đơn vị này vừa gần nhà, lại vừa lương không cao."
            },
            {
              "side": "right",
              "sayVi": "**既……又……** nối hai mặt **cùng chiều** (cùng khen hoặc cùng chê), không ghép khen với chê!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_teach"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "这家单位既离家近，又待遇好，非常适合去打工。",
              "py": "Zhè jiā dānwèi jì lí jiā jìn, yòu dàiyù hǎo, fēicháng shìhé qù dǎgōng.",
              "speak": true,
              "fn": 2,
              "vi": "Đơn vị này vừa gần nhà, lại vừa đãi ngộ tốt, cực kỳ hợp để đi làm thêm."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "早晨散步既能锻炼身体，也能让心情变好！",
              "py": "Zǎochen sànbù jì néng duànliàn shēntǐ, yě néng ràng xīnqíng biàn hǎo!",
              "speak": true,
              "vi": "Buổi sáng đi dạo vừa rèn luyện được sức khỏe, vừa giúp tâm trạng tốt lên!"
            },
            {
              "side": "right",
              "zh": "说得对，这个方法既省钱又有效。",
              "py": "Shuō de duì, zhège fāngfǎ jì shěngqián yòu yǒuxiào.",
              "speak": true,
              "vi": "Nói đúng lắm, cách này vừa tiết kiệm tiền vừa hiệu quả."
            }
          ]
        },
        {
          "stamp": "Bẫy vị trí 再说",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "太晚了，我再说今天也很累，不去了。",
              "wrong": true,
              "vi": "Muộn quá rồi, vả lại hôm nay em cũng rất mệt, không đi nữa."
            },
            {
              "side": "right",
              "sayVi": "**再说** đứng đầu vế lý do bổ sung, **trước** chủ ngữ **我** chứ!",
              "fn": 3
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_present",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这件衣服颜色太暗，再说价格也太贵了，别买了。",
              "py": "Zhè jiàn yīfu yánsè tài àn, zàishuō jiàgé yě tài guì le, bié mǎi le.",
              "speak": true,
              "vi": "Bộ quần áo này màu tối quá, vả lại giá cũng đắt quá rồi, đừng mua nữa."
            },
            {
              "side": "right",
              "zh": "好吧，反正我最近也没时间穿，再说柜子里已经很多了。",
              "py": "Hǎo ba, fǎnzhèng wǒ zuìjìn yě méi shíjiān chuān, zàishuō guìzi lǐ yǐjīng hěn duō le.",
              "speak": true,
              "vi": "Vâng, dù sao dạo này em cũng chẳng có thời gian mặc, vả lại trong tủ đã nhiều lắm rồi."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "周末在工厂打工既能积累经验，再说还能赚点儿零花钱。",
              "py": "Zhōumò zài gōngchǎng dǎgōng jì néng jīlěi jīngyàn, zàishuō hái néng zhuàn diǎnr línghuāqián.",
              "speak": true,
              "vi": "Cuối tuần làm thêm ở nhà máy vừa tích lũy được kinh nghiệm, vả lại còn kiếm thêm được chút tiền tiêu vặt."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**既……又 / 也……** song hành 2 đặc điểm **cùng sắc thái** (cùng tốt hoặc cùng xấu). Nếu hai vế trái ngược nhau, dùng **虽然……但是……**."
        },
        {
          "mark": "*2",
          "text": "So với **又……又……** (HSK 3), **既……又/也……** trang trọng hơn, nối được cả tính từ, cụm động từ lẫn mệnh đề dài."
        },
        {
          "mark": "*3",
          "text": "**再说** bổ sung thêm lý do quyết định cuối cùng, thường đứng **đầu vế câu** (trước chủ ngữ) và hay đi kèm **也 / 还** phía sau."
        }
      ]
    },
    {
      "formula": "A + 不如 + B (+ Tính từ) · 差(一)点儿 + V / 没 + V",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy 差点儿没",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "刚才路太滑，我差点儿没摔倒，还好没摔！",
              "wrong": true,
              "vi": "Nãy đường trơn quá, em suýt ngã, may mà chưa ngã!"
            },
            {
              "side": "right",
              "sayVi": "Việc **không mong muốn** chưa xảy ra chỉ nói **差点儿摔倒**! Thêm **没** vào dễ hiểu nhầm là ngã rồi đấy!",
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
              "sayVi": "Việc muốn làm mà suýt lỡ nhưng **cuối cùng làm được**: dùng **差点儿没 + V**.",
              "fn": 2
            },
            {
              "side": "right",
              "zh": "今天早高峰太堵了，我差点儿迟到，幸好最后赶上了！",
              "py": "Jīntiān zǎo gāofēng tài dǔ le, wǒ chàdiǎnr chídào, xìnghǎo zuìhòu gǎnshàng le!",
              "speak": true,
              "vi": "Giờ cao điểm sáng nay tắc quá, em suýt nữa bị muộn, may mà cuối cùng kịp rồi!"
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
              "zh": "这么多年没见，你的变化真大，我差点儿没认出你来！",
              "py": "Zhème duō nián méi jiàn, nǐ de biànhuà zhēn dà, wǒ chàdiǎnr méi rèn chū nǐ lái!",
              "speak": true,
              "vi": "Bao nhiêu năm không gặp, bạn thay đổi nhiều thật, suýt chút nữa tôi đã không nhận ra bạn!"
            }
          ]
        },
        {
          "stamp": "Bẫy thêm 更 sau 不如",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "在家自学不如去学校上课那么更好。",
              "wrong": true,
              "vi": "Tự học ở nhà không tốt bằng đến trường học."
            },
            {
              "side": "right",
              "sayVi": "Sau tính từ trong câu **不如** không dùng **更** hay **很**! Bỏ **更** đi nhé.",
              "fn": 3
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_glasses",
            "mao_happy"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "在家自己看书不如来单位跟前辈学习进步快。",
              "py": "Zài jiā zìjǐ kànshū bùrú lái dānwèi gēn qiánbèi xuéxí jìnbù kuài.",
              "speak": true,
              "vi": "Ở nhà tự đọc sách không tiến bộ nhanh bằng đến cơ quan học cùng tiền bối."
            },
            {
              "side": "right",
              "zh": "坐公交车太慢了，不如坐地铁方便。",
              "py": "Zuò gōngjiāochē tài màn le, bùrú zuò dìtiě fāngbiàn.",
              "speak": true,
              "vi": "Đi xe buýt chậm quá, chi bằng đi tàu điện ngầm cho tiện."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "与其天天熬夜，不如早晨早点儿起来学习效果好。",
              "py": "Yǔqí tiāntiān áoyè, bùrú zǎochen zǎo diǎnr qǐlái xuéxí xiàoguǒ hǎo.",
              "speak": true,
              "vi": "Thay vì ngày nào cũng thức khuya, chi bằng sáng sớm dậy sớm một chút học hiệu quả hơn."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Với sự việc **không mong muốn**, dùng **差点儿 + V** = _suýt nữa thì bị, nhưng may chưa xảy ra_ (**差点儿迟到** = chưa muộn)."
        },
        {
          "mark": "*2",
          "text": "**Bẫy kinh điển HSK 4:** Với việc **cần làm / mong muốn**, **差点儿没 + V** nghĩa là _suýt nữa không làm được, nhưng cuối cùng **ĐÃ làm được**_ (**差点儿没认出来** = đã nhận ra!)."
        },
        {
          "mark": "*3",
          "text": "**A 不如 B (+ Tính từ)**: _A không bằng B_, hoặc đề xuất _chi bằng làm B_. Tính từ đi sau **不如** ở dạng trần, không kèm **很 / 更 / 最**."
        }
      ]
    },
    {
      "formula": "Chủ ngữ + 有的是 + Danh từ · Danh từ + Chủ ngữ + 有的是",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy thêm 很 và số",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "图书馆里很有的是一百本中文书。",
              "wrong": true,
              "vi": "Trong thư viện có rất nhiều một trăm cuốn sách tiếng Trung."
            },
            {
              "side": "right",
              "sayVi": "**有的是** tự nó đã mang nghĩa _có cả kho, nhiều vô kể_, không thêm **很** và không kèm số đếm cụ thể!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_present",
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "别急，我们图书馆有的是中文书，一定能找到你需要的。",
              "py": "Bié jí, wǒmen túshūguǎn yǒudeshì Zhōngwénshū, yídìng néng zhǎodào nǐ xūyào de.",
              "speak": true,
              "fn": 2,
              "vi": "Đừng vội, thư viện chúng ta có cả kho sách tiếng Trung, nhất định tìm được cuốn bạn cần."
            },
            {
              "side": "right",
              "zh": "时间我有的是，今天可以慢慢选！",
              "py": "Shíjiān wǒ yǒudeshì, jīntiān kěyǐ mànmàn xuǎn!",
              "speak": true,
              "fn": 3,
              "vi": "Thời gian em có thừa, hôm nay có thể từ từ chọn!"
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
              "zh": "这家工厂经验丰富的技术人员有的是，不怕解决不了。",
              "py": "Zhè jiā gōngchǎng jīngyàn fēngfù de jìshù rényuán yǒudeshì, bú pà jiějuébuliǎo.",
              "speak": true,
              "vi": "Nhân viên kỹ thuật giàu kinh nghiệm ở nhà máy này nhiều vô kể, chẳng lo không giải quyết nổi."
            },
            {
              "side": "right",
              "zh": "机会有的是，只要你肯努力，肯定能帮到大家。",
              "py": "Jīhuì yǒudeshì, zhǐyào nǐ kěn nǔlì, kěndìng néng bāngdào dàjiā.",
              "speak": true,
              "vi": "Cơ hội có đầy ra đấy, chỉ cần em chịu cố gắng, chắc chắn sẽ giúp được mọi người."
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
              "zh": "只要有兴趣，网上的免费学习资料有的是。",
              "py": "Zhǐyào yǒu xìngqù, wǎngshàng de miǎnfèi xuéxí zīliào yǒudeshì.",
              "speak": true,
              "vi": "Chỉ cần có hứng thú, tài liệu học miễn phí trên mạng có cả kho."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**有的是** là cụm khẩu ngữ nhấn mạnh **số lượng cực nhiều, không thiếu**, nên **không** đi với **很 / 非常** và **không** gắn số đếm cụ thể phía sau."
        },
        {
          "mark": "*2",
          "text": "Trật tự thuận: **Nơi chốn / Người + 有的是 + Danh từ** (**他有的是钱** = _Anh ta có cả đống tiền_)."
        },
        {
          "mark": "*3",
          "text": "Có thể đảo danh từ lên đầu câu để nhấn mạnh chủ đề: **时间我有的是** (_Thời gian tôi không thiếu!_), **机会有的是**."
        }
      ]
    }
  ],
  "hsk4a-5": [
    {
      "formula": "至少 + Số lượng / Mệnh đề · Chủ ngữ (số nhiều) + 各 + V + 各的",
      "cols": 2,
      "panels": [
        {
          "stamp": "Nhầm 至少 / 至多",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这件毛衣最便宜，最多也要三百块，至少不超过五百。",
              "wrong": true,
              "vi": "Chiếc áo len này rẻ nhất, nhiều nhất cũng cần 300 tệ, ít nhất không quá 500."
            },
            {
              "side": "right",
              "sayVi": "Ngược rồi! **至少** là **ít nhất** (tối thiểu), còn **至多 / 最多** mới là **nhiều nhất** (tối đa)!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_teach"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "这件外套质量很好，至少要三百块钱，不过穿几年没问题。",
              "py": "Zhè jiàn wàitào zhìliàng hěn hǎo, zhìshǎo yào sānbǎi kuài qián, búguò chuān jǐ nián méi wèntí.",
              "speak": true,
              "vi": "Chiếc áo khoác này chất lượng rất tốt, ít nhất cũng phải 300 tệ, nhưng mặc mấy năm không vấn đề gì."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_aha",
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这次快递商品打折，我至少省了一半的钱！",
              "py": "Zhè cì kuàidì shāngpǐn dǎzhé, wǒ zhìshǎo shěng le yíbàn de qián!",
              "speak": true,
              "vi": "Đợt hàng giao nhanh này giảm giá, em tiết kiệm được ít nhất một nửa tiền!"
            },
            {
              "side": "right",
              "zh": "就算你不喜欢吃辣，也至少尝一口再决定吧。",
              "py": "Jiùsuàn nǐ bù xǐhuan chī là, yě zhìshǎo cháng yì kǒu zài juédìng ba.",
              "speak": true,
              "fn": 2,
              "vi": "Kể cả bạn không thích ăn cay, cũng ít nhất nếm thử một miếng rồi hãy quyết định nhé."
            }
          ]
        },
        {
          "stamp": "Bẫy chủ ngữ số ít",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "今天我自己各吃各的零食。",
              "wrong": true,
              "vi": "Hôm nay tự một mình em ăn đồ ăn vặt của em."
            },
            {
              "side": "right",
              "sayVi": "**各 + V + 各的** phải dùng cho **từ 2 người trở lên** (大家 / 我们), mỗi người một việc!",
              "fn": 3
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
              "zh": "大家口味不一样，点菜的时候咱们各点各的吧！",
              "py": "Dàjiā kǒuwèi bù yíyàng, diǎncài de shíhou zánmen gè diǎn gè de ba!",
              "speak": true,
              "vi": "Khẩu vị mọi người không giống nhau, lúc gọi món chúng mình ai gọi món người nấy nhé!"
            },
            {
              "side": "right",
              "zh": "好主意！吃完饭以后，大家各忙各的。",
              "py": "Hǎo zhǔyì! Chīwán fàn yǐhòu, dàjiā gè máng gè de.",
              "speak": true,
              "vi": "Ý hay đấy! Ăn cơm xong rồi, mọi người ai bận việc người nấy."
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
              "zh": "周末在家，爸妈看电视我买零食，一家人各干各的，都很自在。",
              "py": "Zhōumò zài jiā, bàmā kàn diànshì wǒ mǎi língshí, yì jiā rén gè gàn gè de, dōu hěn zìzài.",
              "speak": true,
              "vi": "Cuối tuần ở nhà, bố mẹ xem TV tôi mua đồ ăn vặt, cả nhà ai làm việc người nấy, đều rất thoải mái."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Phân biệt: **至少** = _ít nhất, tối thiểu_ (chặn dưới); **至多 / 最多** = _nhiều nhất, tối đa_ (chặn trên)."
        },
        {
          "mark": "*2",
          "text": "**至少** có thể đứng trước số lượng (**至少五十人**) hoặc đứng trước cụm động từ để nêu mức tối thiểu (**至少尝一口**)."
        },
        {
          "mark": "*3",
          "text": "**各 + Động từ + 各的** diễn tả _mỗi người tự làm phần việc của mình_ (**各做各的**, **各买各的**, **各付各的**), nên chủ ngữ bắt buộc phải là **số nhiều**."
        }
      ]
    },
    {
      "formula": "够 + (Người) + Động từ · 够 + Tính từ (+ 的)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy chèn 非常",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这批商品够我们非常吃了三天。",
              "wrong": true,
              "vi": "Lô hàng này đủ cho chúng em rất ăn ba ngày."
            },
            {
              "side": "right",
              "sayVi": "Sau **够** trước động từ không nhét **非常**! Nói gọn là **够我们吃三天**!",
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
              "zh": "今天的零食和水应该够大家爬山吃了。",
              "py": "Jīntiān de língshí hé shuǐ yīnggāi gòu dàjiā páshān chī le.",
              "speak": true,
              "fn": 2,
              "vi": "Đồ ăn vặt và nước hôm nay chắc đủ cho mọi người ăn khi leo núi rồi."
            },
            {
              "side": "right",
              "zh": "这件毛衣才八十块，我的零花钱完全够买！",
              "py": "Zhè jiàn máoyī cái bāshí kuài, wǒ de línghuāqián wánquán gòu mǎi!",
              "speak": true,
              "vi": "Chiếc áo len này có 80 tệ, tiền tiêu vặt của em hoàn toàn đủ mua!"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "快递员直接上门取件，服务真是够周到的！",
              "py": "Kuàidìyuán zhíjiē shàngmén qǔjiàn, fúwù zhēn shì gòu zhōudào de!",
              "speak": true,
              "fn": 3,
              "vi": "Nhân viên giao hàng đến tận nhà lấy hàng luôn, dịch vụ thật là chu đáo quá đi!"
            },
            {
              "side": "right",
              "zh": "你专门带了这么多特产回来，也真是够意思的！",
              "py": "Nǐ zhuānmén dài le zhème duō tèchǎn huílái, yě zhēn shì gòu yìsi de!",
              "speak": true,
              "vi": "Bạn cất công mang nhiều đặc sản về thế này, đúng là quá nhiệt tình!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "房间已经够安静了，大家开始复习吧。",
              "py": "Fángjiān yǐjīng gòu ānjìng le, dàjiā kāishǐ fùxí ba.",
              "speak": true,
              "vi": "Phòng đã đủ yên tĩnh rồi, mọi người bắt đầu ôn tập đi."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**够** bản thân đã chỉ số lượng đủ hoặc mức độ cao, nên không kết hợp cùng phó từ mức độ **很 / 非常** đứng chen trước động từ."
        },
        {
          "mark": "*2",
          "text": "Nghĩa _đủ dùng / đủ để làm gì_: **够 + (Ai) + V (+ Số lượng/Thời gian)** (ví dụ: **够喝了**, **够我们吃三天**)."
        },
        {
          "mark": "*3",
          "text": "Nghĩa khẩu ngữ _rất, khá là, đến mức..._: **够 + Tính từ (+ 的)** (ví dụ: **够安静**, **够辣的**, **够意思** = _tuyệt vời/chơi đẹp_)."
        }
      ]
    },
    {
      "formula": "A + 把 + B + V(一)V (sắp/thử làm) · A + 把 + B + V了V (đã làm qua)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy lặp + 了",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "快把新买的外套试一试了！",
              "wrong": true,
              "vi": "Mau thử chiếc áo khoác mới mua đi nào!"
            },
            {
              "side": "right",
              "sayVi": "Đã dùng **试一试** (sắp/thử làm) thì **không** gắn thêm **了** ở cuối! Đã làm xong mới nói **试了试**.",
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
              "zh": "你先别着急收，把毛衣试一试，看大小合适吗。",
              "py": "Nǐ xiān bié zháojí shōu, bǎ máoyī shì yí shì, kàn dàxiǎo héshì ma.",
              "speak": true,
              "fn": 2,
              "vi": "Em khoan vội cất, thử áo len một chút xem cỡ có vừa không."
            },
            {
              "side": "right",
              "zh": "我刚才把桌子擦了擦，现在把零食摆一摆！",
              "py": "Wǒ gāngcái bǎ zhuōzi cā le cā, xiànzài bǎ língshí bǎi yì bǎi!",
              "speak": true,
              "fn": 3,
              "vi": "Nãy em lau sơ bàn rồi, giờ em bày đồ ăn vặt ra một chút!"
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
              "zh": "周末有空的时候，我把房间打扫了打扫，心情好多了。",
              "py": "Zhōumò yǒukòng de shíhou, wǒ bǎ fángjiān dǎsǎo le dǎsǎo, xīnqíng hǎo duō le.",
              "speak": true,
              "vi": "Cuối tuần rảnh rỗi em dọn dẹp qua căn phòng, tâm trạng khá hơn nhiều."
            },
            {
              "side": "right",
              "zh": "等客人走了，记得把这些快递盒子整理整理。",
              "py": "Děng kèrén zǒu le, jìde bǎ zhèxiē kuàidì hézi zhěnglǐ zhěnglǐ.",
              "speak": true,
              "vi": "Đợi khách về rồi, nhớ sắp xếp lại mấy chiếc hộp giao hàng này nhé."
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
              "zh": "出门前别忘了把今天的商品清单再检查检查。",
              "py": "Chūmén qián bié wàng le bǎ jīntiān de shāngpǐn qīngdān zài jiǎnchá jiǎnchá.",
              "speak": true,
              "vi": "Trước khi ra ngoài đừng quên kiểm tra qua lại danh sách hàng hóa hôm nay một lượt nhé."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**把 + B + V(一)V** dùng cho hành động **sắp làm / thử làm** nhẹ nhàng (không thêm **了**). Còn **把 + B + V了V** dùng cho hành động **đã xử lý qua**."
        },
        {
          "mark": "*2",
          "text": "Động từ 1 âm tiết lặp kiểu **V一V / VV** (**试一试 / 试试**) hoặc **V了V** (**擦了擦**). Động từ 2 âm tiết chỉ lặp **ABAB** (**整理整理**, **检查检查**, không chèn **一** ở giữa)."
        },
        {
          "mark": "*3",
          "text": "Trong câu chữ **把**, động từ không thể đứng trơ trụi một mình; dùng động từ lặp lại là cách rất tự nhiên để câu mềm mại, thân mật."
        }
      ]
    },
    {
      "formula": "不光 + A，还 / 也 + B · 说不定 + Mệnh đề",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy cặp liên từ",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这家店不光服务好，价格但是有点儿贵。",
              "wrong": true,
              "vi": "Quán này không chỉ phục vụ tốt, nhưng giá hơi đắt."
            },
            {
              "side": "right",
              "sayVi": "**不光** là tăng tiến (_không những... mà còn..._), vế sau phải dùng **还 / 也 / 而且**, không dùng **但是**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_teach"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "这家店不光味道地道，还能免费上门送快递呢！",
              "py": "Zhè jiā diàn bùguāng wèidào dìdao, hái néng miǎnfèi shàngmén sòng kuàidì ne!",
              "speak": true,
              "fn": 2,
              "vi": "Quán này không chỉ hương vị chuẩn gốc, mà còn có thể giao hàng miễn phí tận nhà nữa đấy!"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_aha",
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "学习汉语不光要多听多说，还要多读多写。",
              "py": "Xuéxí Hànyǔ bùguāng yào duō tīng duō shuō, hái yào duō dú duō xiě.",
              "speak": true,
              "vi": "Học tiếng Trung không chỉ cần nghe nói nhiều, mà còn phải đọc viết nhiều."
            },
            {
              "side": "right",
              "zh": "不光我喜欢这种辣口味，连小李也爱吃得不得了。",
              "py": "Bùguāng wǒ xǐhuan zhè zhǒng là kǒuwèi, lián Xiǎo Lǐ yě ài chī de bùdéliǎo.",
              "speak": true,
              "vi": "Không chỉ tôi thích khẩu vị cay kiểu này, ngay cả Tiểu Lý cũng mê tít."
            }
          ]
        },
        {
          "stamp": "Bẫy chế từ 说不定",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "明天说一定不下雨，咱们去爬山吧。",
              "wrong": true,
              "vi": "Ngày mai có lẽ chắc không mưa đâu, chúng mình đi leo núi nhé."
            },
            {
              "side": "right",
              "sayVi": "Phỏng đoán không chắc chắn phải nói **说不定** (_biết đâu_), không có từ _说一定_!",
              "fn": 3
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "要不顺便逛逛超市吧，说不定今晚商品正好打折呢！",
              "py": "Yàobù shùnbiàn guàngguang chāoshì ba, shuōbudìng jīnwǎn shāngpǐn zhènghǎo dǎzhé ne!",
              "speak": true,
              "vi": "Hay tiện thể dạo siêu thị đi, biết đâu tối nay hàng hóa đúng dịp giảm giá đấy!"
            },
            {
              "side": "right",
              "zh": "再等等看，说不定快递员一会儿就到门口了。",
              "py": "Zài děngdeng kàn, shuōbudìng kuàidìyuán yíhuìr jiù dào ménkǒu le.",
              "speak": true,
              "vi": "Đợi thêm chút xem, biết đâu shipper lát nữa tới trước cửa rồi."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "mao_wave"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "说不定明年这个时候，我们都能顺利通过四级考试！",
              "py": "Shuōbudìng míngnián zhège shíhou, wǒmen dōu néng shùnlì tōngguò sì jí kǎoshì!",
              "speak": true,
              "vi": "Biết đâu năm sau vào lúc này, chúng ta đều có thể thuận lợi đỗ kỳ thi cấp bốn!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**不光……还 / 也 / 而且……** là mẫu câu tăng tiến đồng nghĩa với **不仅……还……** nhưng tự nhiên và giàu chất khẩu ngữ hơn."
        },
        {
          "mark": "*2",
          "text": "Cùng chủ ngữ thì đặt **不光** sau chủ ngữ (**我**不光喜欢…). Khác chủ ngữ thì đặt **不光** đầu câu (**不光我**喜欢，**连小李也**爱吃)."
        },
        {
          "mark": "*3",
          "text": "**说不定** (_biết đâu, có khi, có lẽ_) diễn tả phán đoán chưa chắc 100%, thường đứng trước chủ ngữ hoặc trước vị ngữ, hay kết hợp với **呢** ở cuối câu."
        }
      ]
    }
  ],
  "hsk4a-6": [
    {
      "formula": "Vế 1，好 + Vế 2 (để tiện...) · 偶尔 + V (thỉnh thoảng)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy phủ định sau 好",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我早点儿出发，好不迟到。",
              "wrong": true,
              "vi": "Em xuất phát sớm một chút, để không bị muộn."
            },
            {
              "side": "right",
              "sayVi": "Sau **好** (_để tiện_) thường đi kèm kết quả **tích cực / chủ động**, không nói _好不迟到_! Nói **好准时到** nhé.",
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
              "zh": "请把窗帘拉开吧，好让房间里亮堂一点儿。",
              "py": "Qǐng bǎ chuānglián lākāi ba, hǎo ràng fángjiān lǐ liàngtang yìdiǎnr.",
              "speak": true,
              "fn": 2,
              "vi": "Hãy kéo rèm ra để cho trong phòng sáng sủa lên chút nhé."
            },
            {
              "side": "right",
              "zh": "我把地址和图片发给你，好让你明天顺利找到医院！",
              "py": "Wǒ bǎ dìzhǐ hé túpiàn fāgěi nǐ, hǎo ràng nǐ míngtiān shùnlì zhǎodào yīyuàn!",
              "speak": true,
              "vi": "Em gửi địa chỉ và hình ảnh cho anh, để ngày mai anh tìm được bệnh viện thuận lợi!"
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
              "zh": "你先喝点儿热水休息一下，好快点儿恢复精神。",
              "py": "Nǐ xiān hē diǎnr rèshuǐ xiūxi yíxià, hǎo kuài diǎnr huīfù jīngshén.",
              "speak": true,
              "vi": "Em uống chút nước nóng nghỉ ngơi lát đi, để mau chóng hồi phục tinh thần."
            }
          ]
        },
        {
          "stamp": "Bẫy tần suất 偶尔",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我每天偶尔都去公园跑步。",
              "wrong": true,
              "vi": "Hằng ngày em thỉnh thoảng đều đi công viên chạy bộ."
            },
            {
              "side": "right",
              "sayVi": "**偶尔** là _thỉnh thoảng_ (rất ít khi), đối lập với **每天** và **总是**, không ghép chung!",
              "fn": 3
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_glasses"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我平时注意健康食物，只是节假日偶尔吃点儿零食。",
              "py": "Wǒ píngshí zhùyì jiànkāng shíwù, zhǐshì jiéjiàrì ǒu'ěr chī diǎnr língshí.",
              "speak": true,
              "vi": "Ngày thường em chú ý đồ ăn lành mạnh, chỉ là ngày lễ kỳ nghỉ thỉnh thoảng ăn chút đồ ăn vặt."
            },
            {
              "side": "right",
              "zh": "工作再忙，也要偶尔看看搞笑视频放松一下。",
              "py": "Gōngzuò zài máng, yě yào ǒu'ěr kànkan gǎoxiào shìpín fàngsōng yíxià.",
              "speak": true,
              "vi": "Công việc bận mấy, cũng phải thỉnh thoảng xem video hài thư giãn một chút."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "虽然大家各自很忙，但偶尔还是应该约出来聚一聚。",
              "py": "Suīrán dàjiā gèzì hěn máng, dàn ǒu'ěr háishì yīnggāi yuē chūlái jù yí jù.",
              "speak": true,
              "vi": "Tuy mọi người ai cũng bận, nhưng thỉnh thoảng vẫn nên hẹn nhau ra ngoài tụ họp một chút."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**V1 + 好 + V2** chỉ hành động 1 tạo điều kiện thuận lợi cho hành động 2 (_để, để tiện_). Tránh đặt câu phủ định kiểu _好不…_ ngay sau **好**."
        },
        {
          "mark": "*2",
          "text": "Trong văn nói rất hay dùng **好让 + Ai + V** hoặc **好方便 + Ai + V** để nối mục đích rõ ràng."
        },
        {
          "mark": "*3",
          "text": "**偶尔** (_thỉnh thoảng, đôi khi_, tần suất thấp hơn **有时候**) là phó từ, đứng **trước động từ** (hoặc đầu câu). Không đi chung với **每天 / 经常 / 总是**."
        }
      ]
    },
    {
      "formula": "(没) + 有什么 + (好) + V + 的",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy thêm tân ngữ",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这道菜有什么好吃饭的，别吃了。",
              "wrong": true,
              "vi": "Món này có gì đáng ăn cơm chứ, đừng ăn nữa."
            },
            {
              "side": "right",
              "sayVi": "Sau **有什么好** là **động từ không kèm tân ngữ** (hoặc động từ tâm lý như **担心, 客气**): nói **有什么好吃的**!",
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
              "zh": "大家都是一家人，陪你去医院有什么好客气的！",
              "py": "Dàjiā dōu shì yì jiā rén, péi nǐ qù yīyuàn yǒu shénme hǎo kèqi de!",
              "speak": true,
              "fn": 2,
              "vi": "Mọi người đều là người một nhà cả, đi bệnh viện cùng em có gì đâu mà khách sáo!"
            },
            {
              "side": "right",
              "zh": "医生说只是小感冒，没什么好担心的。",
              "py": "Yīshēng shuō zhǐshì xiǎo gǎnmào, méi shénme hǎo dānxīn de.",
              "speak": true,
              "fn": 3,
              "vi": "Bác sĩ nói chỉ là cảm nhẹ thôi, chẳng có gì đáng lo lắng đâu."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "不过是买错一个牌子，有什么好生气的呀？",
              "py": "Búguò shì mǎicuò yí gè páizi, yǒu shénme hǎo shēngqì de ya?",
              "speak": true,
              "vi": "Chỉ là mua nhầm một nhãn hiệu thôi mà, có gì mà phải tức giận chứ?"
            },
            {
              "side": "right",
              "zh": "就是啊，这种小事没什么好难过的，笑一笑吧！",
              "py": "Jiùshì a, zhè zhǒng xiǎoshì méi shénme hǎo nánguò de, xiào yí xiào ba!",
              "speak": true,
              "vi": "Đúng đấy, chuyện nhỏ thế này chẳng có gì đáng buồn đâu, cười lên một cái nào!"
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "每个人都有不懂的地方，多问老师有什么不好意思的？",
              "py": "Měi gè rén dōu yǒu bù dǒng de dìfang, duō wèn lǎoshī yǒu shénme bù hǎoyìsi de?",
              "speak": true,
              "vi": "Ai cũng có chỗ chưa hiểu cả, hỏi thầy cô nhiều một chút có gì mà phải ngại ngùng chứ?"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Động từ sau **有什么(好)** thường là động từ tâm lý (**担心, 难过, 生气, 客气, 笑, 怕**) hoặc ngoại động từ **không mang tân ngữ** (**有什么好看的**, **有什么好买的**)."
        },
        {
          "mark": "*2",
          "text": "**有什么好 + V + 的？** là câu hỏi tu từ nhấn mạnh _có gì đâu mà đáng…_ (hàm ý khuyên đừng làm vậy)."
        },
        {
          "mark": "*3",
          "text": "Muốn nói thẳng không vòng vo, đổi sang dạng phủ định: **没什么好 + V + 的** (_chẳng có gì đáng để…_)."
        }
      ]
    },
    {
      "formula": "A + 把 + B + Trạng ngữ + V + Thành phần khác · S + 不怎么 + V / Adj",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy đặt trạng ngữ",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我把这些文件检查了一遍认真地。",
              "wrong": true,
              "vi": "Em đã kiểm tra lại một lượt mấy tài liệu này cẩn thận."
            },
            {
              "side": "right",
              "sayVi": "Trạng ngữ (**认真地 / 提前 / 都**) phải đứng **trước động từ**, không quăng ra cuối câu!",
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
              "zh": "节假日旅游前，要把计划都提前想好，玩起来才轻松。",
              "py": "Jiéjiàrì lǚyóu qián, yào bǎ jìhuà dōu tíqián xiǎnghǎo, wán qǐlái cái qīngsōng.",
              "speak": true,
              "fn": 2,
              "vi": "Trước khi đi du lịch ngày lễ, phải nghĩ kỹ trước hết kế hoạch, đi chơi mới thoải mái."
            },
            {
              "side": "right",
              "zh": "我把药按时吃了，又把重要图片仔细保存好了！",
              "py": "Wǒ bǎ yào ànshí chī le, yòu bǎ zhòngyào túpiàn zǐxì bǎocún hǎo le!",
              "speak": true,
              "vi": "Em uống thuốc đúng giờ rồi, lại lưu cẩn thận xong mấy bức ảnh quan trọng rồi!"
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
              "zh": "出发前请把食物和水整齐地放进背包里。",
              "py": "Chūfā qián qǐng bǎ shíwù hé shuǐ zhěngqí de fàngjìn bēibāo lǐ.",
              "speak": true,
              "vi": "Trước khi xuất phát hãy xếp gọn gàng đồ ăn và nước vào trong ba lô nhé."
            }
          ]
        },
        {
          "stamp": "Bẫy thêm 很 sau 不怎么",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "今天我病得不怎么很厉害。",
              "wrong": true,
              "vi": "Hôm nay em ốm không mấy nặng lắm."
            },
            {
              "side": "right",
              "sayVi": "**不怎么** đã có nghĩa _không mấy / không... lắm_, **cấm** ghép cùng **很 / 非常**!",
              "fn": 3
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_listen"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "喝完药休息了一会儿，现在头也不怎么疼了。",
              "py": "Hēwán yào xiūxi le yíhuìr, xiànzài tóu yě bù zěnme téng le.",
              "speak": true,
              "vi": "Uống thuốc xong nghỉ một lát, giờ đầu cũng không còn đau lắm nữa rồi."
            },
            {
              "side": "right",
              "zh": "刚搬来这儿，我对周围的新牌子还不怎么熟悉。",
              "py": "Gāng bānlái zhèr, wǒ duì zhōuwéi de xīn páizi hái bù zěnme shúxi.",
              "speak": true,
              "vi": "Mới chuyển tới đây, tôi vẫn chưa quen thuộc mấy với các thương hiệu mới quanh đây."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "我平时不怎么看短视频，有空更喜欢陪家人散步。",
              "py": "Wǒ píngshí bù zěnme kàn duǎn shìpín, yǒukòng gèng xǐhuan péi jiārén sànbù.",
              "speak": true,
              "vi": "Ngày thường tôi không mấy khi xem video ngắn, rảnh rỗi thích đi dạo cùng người nhà hơn."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Trong câu chữ **把**, trạng ngữ chỉ cách thức/thời điểm/phạm vi (**提前**, **按时**, **仔细地**, **都**) đặt **giữa tân ngữ và động từ** (hoặc trước **把**), tuyệt đối không đặt sau động từ."
        },
        {
          "mark": "*2",
          "text": "Sau động từ trong câu chữ **把** vẫn phải có thành phần kết quả/bổ ngữ đi kèm (**想好**, **保存好**, **放进…里**)."
        },
        {
          "mark": "*3",
          "text": "**不怎么 + V / Tính từ** diễn tả mức độ nhẹ (_không mấy..., không... lắm_), lịch sự uyển chuyển hơn **不 + V/Adj** và không kết hợp với **很 / 非常**."
        }
      ]
    },
    {
      "formula": "Vế 1，加上 + Vế 2 / Danh từ (cộng thêm...)，Kết quả",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy thiếu kết quả",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "今天外面刮大风，加上下大雨。",
              "wrong": true,
              "vi": "Hôm nay ngoài trời gió lớn, cộng thêm mưa to."
            },
            {
              "side": "right",
              "sayVi": "**加上** nối các lý do để dẫn tới **kết quả/lựa chọn phía sau**! Nói rõ kết quả ra chứ!",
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
              "zh": "这家店的食物很新鲜，加上价格便宜，大家都爱来。",
              "py": "Zhè jiā diàn de shíwù hěn xīnxiān, jiāshàng jiàgé piányi, dàjiā dōu ài lái.",
              "speak": true,
              "fn": 2,
              "vi": "Thức ăn quán này rất tươi ngon, cộng thêm giá rẻ, mọi người đều thích tới."
            },
            {
              "side": "right",
              "zh": "最近冷得厉害，加上工作忙，难怪你感冒了！",
              "py": "Zuìjìn lěng de lìhai, jiāshàng gōngzuò máng, nánguài nǐ gǎnmào le!",
              "speak": true,
              "vi": "Dạo này lạnh dữ dội, cộng thêm công việc bận rộn, thảo nào anh bị cảm rồi!"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_happy",
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "他们新推出的产品图片好看，加上拍的视频也很有趣，卖得特别火。",
              "py": "Tāmen xīn tuīchū de chǎnpǐn túpiàn hǎokàn, jiāshàng pāi de shìpín yě hěn yǒuqù, mài de tèbié huǒ.",
              "speak": true,
              "fn": 3,
              "vi": "Sản phẩm mới tung ra của họ hình ảnh đẹp, cộng thêm video quay cũng rất thú vị, bán cực kỳ chạy."
            },
            {
              "side": "right",
              "zh": "这个牌子质量一直不错，加上节假日打折，买的人特别多。",
              "py": "Zhège páizi zhìliàng yìzhí búcuò, jiāshàng jiéjiàrì dǎzhé, mǎi de rén tèbié duō.",
              "speak": true,
              "vi": "Thương hiệu này chất lượng vẫn luôn ổn, cộng thêm ngày lễ giảm giá, người mua đông lắm."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "她汉语本来就很好，加上每天坚持练习，现在说得更地道了。",
              "py": "Tā Hànyǔ běnlái jiù hěn hǎo, jiāshàng měitiān jiānchí liànxí, xiànzài shuō de gèng dìdao le.",
              "speak": true,
              "vi": "Tiếng Trung của cô ấy vốn đã rất giỏi, cộng thêm mỗi ngày kiên trì luyện tập, giờ nói càng chuẩn bản xứ hơn."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**加上** (liên từ _cộng thêm, thêm vào đó_) thường dùng để **gộp thêm nguyên nhân / điều kiện** nhằm dẫn đến **kết quả hoặc quyết định** ở vế cuối, không dừng cụt lủn."
        },
        {
          "mark": "*2",
          "text": "Sau **加上** có thể là **một cụm danh từ** (**加上大雨**) hoặc **một mệnh đề đầy đủ** (**加上价格便宜**)."
        },
        {
          "mark": "*3",
          "text": "Khác với **而且 / 再说** (chỉ bổ sung ý), **加上** nhấn mạnh sự **cộng dồn nhiều yếu tố** cùng tạo ra kết quả."
        }
      ]
    }
  ],
  "hsk4a-7": [
    {
      "formula": "[Nguyên nhân / Sự việc] + 使 + [Đối tượng] + [Cảm xúc / Thay đổi] · 在 + [Lĩnh vực] + 方面",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy nhầm 使 và 让",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "老师使我今天去操场跑步。",
              "wrong": true,
              "vi": "Thầy bảo em hôm nay ra sân tập chạy bộ."
            },
            {
              "side": "right",
              "sayVi": "Không dùng **使** để sai khiến hành động cụ thể! Việc bảo ai làm gì dùng **让 / 叫**.",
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
              "sayVi": "Nói về **kết quả, nhận thức hoặc cảm xúc** mới dùng **使**:"
            },
            {
              "side": "right",
              "zh": "这次负责新项目，使我学到了很多东西。",
              "py": "Zhè cì fùzé xīn xiàngmù, shǐ wǒ xuédào le hěn duō dōngxi.",
              "speak": true,
              "fn": 2,
              "vi": "Lần này phụ trách dự án mới khiến em học được rất nhiều điều."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "老师，我在口语方面还不太好，怎么提高？",
              "py": "Lǎoshī, wǒ zài kǒuyǔ fāngmiàn hái bú tài hǎo, zěnme tígāo?",
              "speak": true,
              "fn": 3,
              "vi": "Thầy ơi, em về mặt khẩu ngữ vẫn chưa tốt lắm, làm sao nâng cao ạ?"
            },
            {
              "side": "right",
              "zh": "多跟中国朋友聊天，这能使你快速进步。",
              "py": "Duō gēn Zhōngguó péngyou liáotiān, zhè néng shǐ nǐ kuàisù jìnbù.",
              "speak": true,
              "vi": "Nói chuyện nhiều với bạn Trung Quốc, điều này có thể giúp em tiến bộ nhanh đấy."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "这份工作经历使他在解决问题方面成长得很快。",
              "py": "Zhè fèn gōngzuò jīnglì shǐ tā zài jiějué wèntí fāngmiàn chéngzhǎng de hěn kuài.",
              "speak": true,
              "vi": "Trải nghiệm công việc này khiến cậu ấy trưởng thành rất nhanh về mặt giải quyết vấn đề."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**使** mang sắc thái trang trọng, thường dùng trong văn viết hoặc nhận xét; chủ ngữ là **sự việc / nguyên nhân**. Muốn nhờ hay sai ai làm hành động cụ thể phải dùng **让** hoặc **叫**."
        },
        {
          "mark": "*2",
          "text": "Sau **使 + đối tượng** thường là tính từ, động từ tâm lý (**感动**, **明白**, **担心**) hoặc kết quả biến đổi (**进步**, **成长**, **提高**)."
        },
        {
          "mark": "*3",
          "text": "**在 + [Lĩnh vực] + 方面** khoanh vùng chủ đề nhận xét (_về mặt…_); có thể ghép chung với **使** trong một câu (**使他在……方面……**)."
        }
      ]
    },
    {
      "formula": "不是 A，而是 B (không phải A, mà là B) · Tính từ / Động từ tâm lý + 死了 / 得厉害",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy liên từ",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我不是不想去，但是今天实在太忙了。",
              "wrong": true,
              "vi": "Không phải em không muốn đi, mà là hôm nay thực sự bận quá."
            },
            {
              "side": "right",
              "sayVi": "Cặp đính chính đi với **不是** phải là **而是**, không dùng **但是**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "我不是不想去，而是今天必须对工作负责。",
              "py": "Wǒ bú shì bù xiǎng qù, érshì jīntiān bìxū duì gōngzuò fùzé.",
              "speak": true,
              "fn": 2,
              "vi": "Không phải em không muốn đi, mà là hôm nay phải có trách nhiệm với công việc."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_present",
            "mao_happy"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "最重要的不是价格便宜，而是自己真的需要。",
              "py": "Zuì zhòngyào de bú shì jiàgé piányi, érshì zìjǐ zhēnde xūyào.",
              "speak": true,
              "vi": "Điều quan trọng nhất không phải giá rẻ, mà là bản thân thực sự cần."
            },
            {
              "side": "right",
              "zh": "对！既然需要，那就早点儿决定吧。",
              "py": "Duì! Jìrán xūyào, nà jiù zǎodiǎnr juédìng ba.",
              "speak": true,
              "vi": "Đúng rồi! Đã cần thì quyết định sớm chút đi."
            }
          ]
        },
        {
          "stamp": "Thiếu 得",
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "老师，我今天肚子痛厉害，能休息一下吗？",
              "wrong": true,
              "vi": "Thầy ơi, hôm nay em đau bụng dữ dội, nghỉ một lát được không ạ?"
            },
            {
              "side": "right",
              "sayVi": "Phải có **得** mới nối được **厉害**: **痛得厉害**! Mau đi đo nhiệt độ đi.",
              "fn": 3
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_teach"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "刚才量了体温，现在肚子痛得厉害，难受死了！",
              "py": "Gāngcái liáng le tǐwēn, xiànzài dùzi tòng de lìhai, nánshòu sǐ le!",
              "speak": true,
              "vi": "Vừa nãy đo thân nhiệt rồi, giờ bụng đau dữ dội, khó chịu chết đi được!"
            },
            {
              "side": "right",
              "zh": "别急，先拿纸巾擦擦汗，喝口热水吧。",
              "py": "Bié jí, xiān ná zhǐjīn cāca hàn, hē kǒu rèshuǐ ba.",
              "speak": true,
              "vi": "Đừng vội, lấy khăn giấy lau mồ hôi trước rồi uống ngụm nước ấm đi."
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
              "zh": "外面热死了，咱们还是在家吹空调吧！",
              "py": "Wàimiàn rè sǐ le, zánmen háishi zài jiā chuī kōngtiáo ba!",
              "speak": true,
              "vi": "Ngoài trời nóng chết đi được, chúng ta vẫn nên ở nhà bật điều hòa thôi!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**不是 A，而是 B** phủ định A và đính chính khẳng định B; hai vế không ghép thành _不是……，但是……_."
        },
        {
          "mark": "*2",
          "text": "A và B trong **不是 A，而是 B** có thể là danh từ, tính từ hoặc cả mệnh đề tương đương nhau về cấu trúc."
        },
        {
          "mark": "*3",
          "text": "Khẩu ngữ nhấn mạnh mức độ cực điểm: dùng **Adj/V tâm lý + 死了** (**热死了**, **急死了**) hoặc **……得厉害** (**痛得厉害**, **忙得厉害**), lưu ý **không** bỏ chữ **得**."
        }
      ]
    }
  ],
  "hsk4a-8": [
    {
      "formula": "不管 + [A 还是 B / Từ nghi vấn] + 都/也 + [Kết quả] · [Đề xuất]，否则 + [Hậu quả]",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy dùng 很 sau 不管",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "不管工作很忙，我每天也坚持运动。",
              "wrong": true,
              "vi": "Bất kể công việc rất bận, mỗi ngày em cũng kiên trì tập thể dục."
            },
            {
              "side": "right",
              "sayVi": "Sau **不管** không dùng **很**! Phải dùng **lựa chọn** hoặc **từ nghi vấn** như **有多忙**.",
              "fn": 1
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "不管工作有多忙，每天也要保证充足的睡眠。",
              "py": "Bùguǎn gōngzuò yǒu duō máng, měitiān yě yào bǎozhèng chōngzú de shuìmián.",
              "speak": true,
              "fn": 2,
              "vi": "Bất kể công việc bận cỡ nào, mỗi ngày cũng phải bảo đảm ngủ đủ giấc."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_teach"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "不管晴天还是下雨，我们都会不断坚持下去。",
              "py": "Bùguǎn qíngtiān háishi xiàyǔ, wǒmen dōu huì búduàn jiānchí xiàqù.",
              "speak": true,
              "vi": "Dù trời nắng hay trời mưa, chúng ta đều sẽ không ngừng kiên trì tiếp."
            }
          ]
        },
        {
          "stamp": "Thừa 如果",
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_sigh"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "如果不赶快出发，否则就会错过火车。",
              "wrong": true,
              "vi": "Nếu không mau xuất phát, nếu không sẽ lỡ tàu."
            },
            {
              "side": "right",
              "sayVi": "**否则** đã mang nghĩa _nếu không thì_, bỏ **如果……不** ở vế trước!",
              "fn": 3
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_present",
            "mao_happy"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "赶快做完眼前的事吧，否则会错过机会！",
              "py": "Gǎnkuài zuòwán yǎnqián de shì ba, fǒuzé huì cuòguò jīhuì!",
              "speak": true,
              "vi": "Mau làm xong việc trước mắt đi, nếu không sẽ bỏ lỡ cơ hội đấy!"
            },
            {
              "side": "right",
              "zh": "好，我马上整理好，绝不拖延。",
              "py": "Hǎo, wǒ mǎshàng zhěnglǐ hǎo, jué bù tuōyán.",
              "speak": true,
              "vi": "Vâng, em thu xếp xong ngay, tuyệt đối không trì hoãn."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "该放松时就放松，否则压力太大容易失去热情。",
              "py": "Gāi fàngsōng shí jiù fàngsōng, fǒuzé yālì tài dà róngyì shīqù rèqíng.",
              "speak": true,
              "vi": "Lúc cần thư giãn thì cứ thư giãn, nếu không áp lực quá lớn dễ mất đi nhiệt huyết."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Sau **不管** bắt buộc phải có **tính lựa chọn** (**A 还是 B**, **V 不 V**) hoặc **đại từ nghi vấn** (**怎么**, **多么**, **谁**, **什么**); tuyệt đối không ghép trực tiếp với **很 / 非常**."
        },
        {
          "mark": "*2",
          "text": "Vế sau của **不管** thường dùng **都** hoặc **也** để nhấn mạnh kết quả không thay đổi trong mọi tình huống."
        },
        {
          "mark": "*3",
          "text": "**否则** (= _nếu không thì_) đứng đầu vế 2 để nêu hậu quả khi làm trái đề xuất ở vế 1; không ghép chung _如果……，否则……_."
        }
      ]
    },
    {
      "formula": "不能不 / 不是不 / 没有不 (phủ định kép) · 再也不 (tương lai) vs 再也没 (quá khứ → nay)",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy 不 và 没",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "那家店的鞋质量太差，我以后再也没去买了。",
              "wrong": true,
              "vi": "Giày của tiệm đó chất lượng kém quá, sau này em không bao giờ tới mua nữa."
            },
            {
              "side": "right",
              "sayVi": "Nói lời **quyết tâm cho tương lai** phải dùng **再也不**! Còn **再也没** là từ trước đến nay chưa làm lại.",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_aha",
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "上次买的鞋穿了一周就坏了，我再也不去那儿买鞋了。",
              "py": "Shàng cì mǎi de xié chuān le yì zhōu jiù huài le, wǒ zài yě bú qù nàr mǎi xié le.",
              "speak": true,
              "vi": "Đôi giày mua lần trước đi một tuần đã hỏng, em thề không bao giờ tới đó mua nữa."
            },
            {
              "side": "right",
              "zh": "要是说毕业后一直没见面，就用再也没见过。",
              "py": "Yàoshi shuō bìyè hòu yìzhí méi jiànmiàn, jiù yòng zài yě méi jiàn guo.",
              "speak": true,
              "fn": 2,
              "vi": "Còn nếu nói sau tốt nghiệp vẫn chưa gặp lại thì dùng 再也没见过."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_glasses",
            "mao_book"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "毕业都十年了，这么重要的同学聚会，我不能不参加。",
              "py": "Bìyè dōu shí nián le, zhème zhòngyào de tóngxué jùhuì, wǒ bùnéng bù cānjiā.",
              "speak": true,
              "fn": 3,
              "vi": "Tốt nghiệp mười năm rồi, buổi họp lớp quan trọng thế này tôi không thể không tham gia."
            },
            {
              "side": "right",
              "zh": "是啊，大家这几年都在忙，谁不想趁机见见呢？",
              "py": "Shì a, dàjiā zhè jǐ nián dōu zài máng, shuí bù xiǎng chènjī jiànjian ne?",
              "speak": true,
              "vi": "Đúng vậy, mấy năm nay ai cũng bận, ai mà chẳng muốn nhân dịp này gặp nhau chứ?"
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
              "zh": "我不是不喜欢热闹，而是最近真的太忙了。",
              "py": "Wǒ bú shì bù xǐhuan rènào, érshì zuìjìn zhēnde tài máng le.",
              "speak": true,
              "vi": "Không phải tôi không thích náo nhiệt, mà là dạo này thực sự bận quá."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**再也不 + V + 了** diễn tả quyết tâm từ nay **không bao giờ làm nữa** (hướng tương lai). **再也没 + V + (过)** diễn tả từ một mốc quá khứ đến nay **chưa từng làm lại lần nào**."
        },
        {
          "mark": "*2",
          "text": "Phân biệt nhanh qua ví dụ: **他搬走以后，我们再也没联系过。** (_Từ khi cậu ấy chuyển đi, chúng tôi chưa liên lạc lại lần nào._)"
        },
        {
          "mark": "*3",
          "text": "**Phủ định kép** dùng 2 yếu tố phủ định để nhấn mạnh gấp đôi: **不能不** (= 一定得, _bắt buộc phải_), **不是不** (_không phải không_), **没有不** (_không ai không_)."
        }
      ]
    }
  ],
  "hsk4a-9": [
    {
      "formula": "从来 + 不 / 没……(过) · 尽管……，可是 / 但是……",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy 从来不 + 过",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我从来不看过这么精彩的比赛。",
              "wrong": true,
              "vi": "Từ trước tới nay em chưa từng xem trận đấu hay thế này."
            },
            {
              "side": "right",
              "sayVi": "Kinh nghiệm **chưa từng** gắn **过** phải dùng **从来没**, không dùng **从来不**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_aha",
            "alex_teach"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我从来没看过这么精彩的比赛！",
              "py": "Wǒ cónglái méi kàn guo zhème jīngcǎi de bǐsài!",
              "speak": true,
              "vi": "Từ trước tới nay em chưa từng xem trận đấu hay thế này!"
            },
            {
              "side": "right",
              "zh": "对！只有说平时的习惯，才用从来不，比如他从来不迟到。",
              "py": "Duì! Zhǐyǒu shuō píngshí de xíguàn, cái yòng cónglái bù, bǐrú tā cónglái bù chídào.",
              "speak": true,
              "fn": 2,
              "vi": "Đúng rồi! Chỉ khi nói thói quen bình thường mới dùng 从来不, ví dụ cậu ấy xưa nay không bao giờ đến muộn."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_present",
            "mao_happy"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "尽管这个任务难度很大，但是我从来没有想过放弃。",
              "py": "Jǐnguǎn zhège rènwu nándù hěn dà, dànshì wǒ cónglái méiyǒu xiǎng guo fàngqì.",
              "speak": true,
              "fn": 3,
              "vi": "Mặc dù nhiệm vụ này rất khó, nhưng từ trước đến giờ tôi chưa bao giờ nghĩ tới việc bỏ cuộc."
            },
            {
              "side": "right",
              "zh": "教练也常说，有目标的人表现都会越来越好。",
              "py": "Jiàoliàn yě cháng shuō, yǒu mùbiāo de rén biǎoxiàn dōu huì yuèláiyuè hǎo.",
              "speak": true,
              "vi": "Huấn luyện viên cũng hay nói, người có mục tiêu thì phong độ đều sẽ ngày càng tốt."
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_thumb"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "尽管对方实力很强，可是结果刚刚好，我们打败了对方！",
              "py": "Jǐnguǎn duìfāng shílì hěn qiáng, kěshì jiéguǒ gānggāng hǎo, wǒmen dǎbài le duìfāng!",
              "speak": true,
              "vi": "Mặc dù thực lực đối phương rất mạnh, nhưng kết quả vừa khéo, chúng ta đã đánh bại đối phương!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "Phân biệt rõ: **从来没(有) + V + 过** = trải nghiệm từ trước đến nay _chưa từng xảy ra lần nào_; **从来不 + V** = thói quen hoặc nguyên tắc _xưa nay không làm_ (không gắn **过**)."
        },
        {
          "mark": "*2",
          "text": "Nếu muốn nói thói quen tích cực (_luôn luôn làm gì_), không dùng **从来** một mình mà dùng **一直** hoặc **总是** (**他一直很努力**)."
        },
        {
          "mark": "*3",
          "text": "**尽管……，但是 / 可是……** thừa nhận một trở ngại có thật giống **虽然……，但是……**, sắc thái hơi trang trọng và nhấn mạnh hơn."
        }
      ]
    },
    {
      "formula": "就是 + [Giả thiết / Khó khăn]，也 + [Không đổi] · Câu hỏi tu từ 谁 / 哪儿 / 怎么",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy thiếu 也",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "就是遇到再多困难，我不会放弃梦想。",
              "wrong": true,
              "vi": "Cho dù gặp nhiều khó khăn đến đâu, em sẽ không từ bỏ ước mơ."
            },
            {
              "side": "right",
              "sayVi": "Mở đầu bằng **就是** (_cho dù_), vế sau bắt buộc phải có **也** để chốt thái độ không đổi!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "mao_aha"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "就是遇到再多的困难和失败，我也不会放弃自己的梦想。",
              "py": "Jiùshì yùdào zài duō de kùnnan hé shībài, wǒ yě bú huì fàngqì zìjǐ de mèngxiǎng.",
              "speak": true,
              "fn": 2,
              "vi": "Cho dù gặp nhiều khó khăn và thất bại đến đâu, em cũng không từ bỏ ước mơ của mình."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "alex_teach",
            "mao_book"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "这么简单的问题，谁不知道啊？",
              "py": "Zhème jiǎndān de wèntí, shuí bù zhīdào a?",
              "speak": true,
              "fn": 3,
              "vi": "Câu hỏi đơn giản thế này, ai mà chẳng biết chứ?"
            },
            {
              "side": "right",
              "sayVi": "À! Ý thầy là **ai cũng biết** chứ không phải đang hỏi thật đúng không ạ?"
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_listen"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "每天有那么多作业，我哪儿有时间玩儿啊？",
              "py": "Měitiān yǒu nàme duō zuòyè, wǒ nǎr yǒu shíjiān wánr a?",
              "speak": true,
              "vi": "Ngày nào cũng có nhiều bài tập thế kia, em làm gì có thời gian chơi chứ?"
            },
            {
              "side": "right",
              "zh": "就是时间再少，也要适当放松一下。",
              "py": "Jiùshì shíjiān zài shǎo, yě yào shìdàng fàngsōng yíxià.",
              "speak": true,
              "vi": "Cho dù thời gian ít đến đâu, cũng nên thư giãn hợp lý một chút."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**就是……，也……** đưa ra tình huống giả định (_cho dù / ngay cả khi… cũng vẫn…_); không được bỏ **也** ở vế sau."
        },
        {
          "mark": "*2",
          "text": "Phân biệt: **虽然……，但是……** nói sự thật đã/đang diễn ra; **就是……，也……** thường giả định khó khăn cực đoan để nhấn mạnh quyết tâm."
        },
        {
          "mark": "*3",
          "text": "**Câu hỏi tu từ** đảo ngược sắc thái: hỏi phủ định (**谁不知道？**) = khẳng định (**大家都知道**); hỏi khẳng định (**哪儿有时间？ / 我怎么会知道？**) = phủ định (**没有时间 / 我不知道**)."
        }
      ]
    }
  ],
  "hsk4a-10": [
    {
      "formula": "[Vế 1]，而 + [Vế 2] (tương phản) · 怎么着 / 说什么 + 也得 + V",
      "cols": 2,
      "panels": [
        {
          "stamp": "Bẫy 虽然……而",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "虽然我家乡冬天很冷，而屋里有暖气。",
              "wrong": true,
              "vi": "Tuy quê em mùa đông rất lạnh, mà trong nhà có hệ thống sưởi."
            },
            {
              "side": "right",
              "sayVi": "Đã dùng **虽然** thì vế sau phải đi với **但是 / 可是**, không ghép **虽然……而**!",
              "fn": 1
            }
          ]
        },
        {
          "layout": "solo",
          "chars": [
            "alex_teach"
          ],
          "bubbles": [
            {
              "side": "center",
              "zh": "南方的山水温柔，而北方的雪景壮观。",
              "py": "Nánfāng de shānshuǐ wēnróu, ér běifāng de xuějǐng zhuàngguān.",
              "speak": true,
              "fn": 2,
              "vi": "Núi sông phương Nam dịu dàng, còn cảnh tuyết phương Bắc lại tráng lệ."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_peek",
            "alex_present"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "北方那么冷，冬天出行不太方便吧？",
              "py": "Běifāng nàme lěng, dōngtiān chūxíng bú tài fāngbiàn ba?",
              "speak": true,
              "vi": "Phương Bắc lạnh thế, mùa đông đi lại không tiện lắm nhỉ?"
            },
            {
              "side": "right",
              "zh": "是啊，出门时怎么着也得多穿一件厚外套。",
              "py": "Shì a, chūmén shí zěnmezhe yě děi duō chuān yí jiàn hòu wàitào.",
              "speak": true,
              "fn": 3,
              "vi": "Đúng vậy, lúc ra ngoài kiểu gì cũng phải mặc thêm một chiếc áo khoác dày."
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
              "zh": "今年冬天，我说什么也得再次去北方看雪！",
              "py": "Jīnnián dōngtiān, wǒ shuō shénme yě děi zàicì qù běifāng kàn xuě!",
              "speak": true,
              "vi": "Mùa đông năm nay, nói thế nào em cũng phải đi phương Bắc ngắm tuyết lần nữa!"
            },
            {
              "side": "right",
              "zh": "好主意！北方的雪景有的是，赶紧订票吧！",
              "py": "Hǎo zhǔyì! Běifāng de xuějǐng yǒudeshì, gǎnjǐn dìngpiào ba!",
              "speak": true,
              "vi": "Ý hay đấy! Cảnh tuyết phương Bắc có tha hồ luôn, mau đặt vé đi!"
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**而** đặt giữa hai vế để đối chiếu hai đặc điểm trái ngược hoặc song song (_còn / trong khi đó_), không ghép thành cặp với **虽然** (**虽然……但是** mới đúng)."
        },
        {
          "mark": "*2",
          "text": "Hai vế trước và sau **而** thường có kết cấu cân xứng, ví dụ: **南方……，而北方……** hoặc **我喜欢喝茶，而他喜欢喝咖啡**."
        },
        {
          "mark": "*3",
          "text": "**怎么着也得 / 说什么也得** mang sắc thái khẩu ngữ mạnh mẽ, biểu thị quyết tâm hoặc yêu cầu bắt buộc (_kiểu gì cũng phải / nói thế nào cũng phải_)."
        }
      ]
    },
    {
      "formula": "作为 + [Vai trò / Thân phận]，[Mệnh đề] · Động từ + 一 + Lượng từ + 是 + 一 + Lượng từ",
      "cols": 2,
      "panels": [
        {
          "stamp": "Nhầm 作为 với 成为",
          "layout": "duo",
          "chars": [
            "mao_confused",
            "alex_stop"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "我毕业以后想作为一名好老师。",
              "wrong": true,
              "vi": "Sau khi tốt nghiệp em muốn trở thành một giáo viên giỏi."
            },
            {
              "side": "right",
              "sayVi": "**作为** là _với tư cách là_, không mang nghĩa _trở thành_! Muốn nói trở thành phải dùng **成为 / 当**.",
              "fn": 1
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
              "zh": "作为父母，平时要多陪伴孩子，耐心听他们说话。",
              "py": "Zuòwéi fùmǔ, píngshí yào duō péibàn háizi, nàixīn tīng tāmen shuōhuà.",
              "speak": true,
              "fn": 2,
              "vi": "Là cha mẹ, ngày thường cần ở bên con nhiều hơn và kiên nhẫn lắng nghe con nói."
            }
          ]
        },
        {
          "layout": "duo",
          "chars": [
            "mao_book",
            "alex_teach"
          ],
          "bubbles": [
            {
              "side": "left",
              "zh": "老师，这么多生词，我整个星期都背不完！",
              "py": "Lǎoshī, zhème duō shēngcí, wǒ zhěnggè xīngqī dōu bèi bù wán!",
              "speak": true,
              "vi": "Thầy ơi, nhiều từ mới thế này, em học cả tuần cũng không thuộc hết!"
            },
            {
              "side": "right",
              "zh": "别着急，生词记一个是一个，慢慢就会越记越多。",
              "py": "Bié zháojí, shēngcí jì yígè shì yígè, mànmàn jiù huì yuè jì yuè duō.",
              "speak": true,
              "fn": 3,
              "vi": "Đừng vội, từ mới nhớ được từ nào hay từ nấy, dần dần sẽ nhớ càng lúc càng nhiều."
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
              "zh": "明白！那我每天练题做一道是一道，绝不偷懒。",
              "py": "Míngbai! Nà wǒ měitiān liàntí zuò yídào shì yídào, jué bù tōulǎn.",
              "speak": true,
              "vi": "Em hiểu rồi! Vậy mỗi ngày em luyện đề làm được câu nào hay câu nấy, tuyệt đối không lười biếng."
            },
            {
              "side": "right",
              "zh": "没错！平时干活儿和帮人也一样，帮一个是一个。",
              "py": "Méicuò! Píngshí gànhuór hé bāngrén yě yíyàng, bāng yígè shì yígè.",
              "speak": true,
              "vi": "Chuẩn luôn! Ngày thường làm việc hay giúp người cũng vậy, giúp được người nào hay người nấy."
            }
          ]
        }
      ],
      "footnotes": [
        {
          "mark": "*1",
          "text": "**作为 + Thân phận / Vai trò** đứng đầu vế câu để nêu góc nhìn hoặc trách nhiệm của vai trò đang có (_với tư cách là…_). Muốn nói _trở thành_ phải dùng **成为** hoặc **当**."
        },
        {
          "mark": "*2",
          "text": "Sau **作为** có thể là vai trò con người (**作为父母**, **作为学生**) hoặc góc nhìn sự vật (**作为家乡的代表**)."
        },
        {
          "mark": "*3",
          "text": "**Động từ + 一 + Lượng từ + 是 + 一 + Lượng từ** nhấn mạnh làm được tới đâu chắc tới đó, không ôm đồm: **记一个是一个** (_nhớ được từ nào hay từ nấy_), **做一道是一道** (_làm được câu nào hay câu nấy_)."
        }
      ]
    }
  ]
});
