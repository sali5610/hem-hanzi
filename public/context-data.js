const usageGroups = [
  {
    "id": "polite",
    "title": "Xin lỗi · cảm ơn · trấn an",
    "words": [
      {
        "h": "对不起",
        "p": "duìbuqǐ",
        "meaning": "Xin lỗi",
        "use": "Chủ động xin lỗi khi làm phiền hoặc mắc lỗi."
      },
      {
        "h": "没关系",
        "p": "méi guānxi",
        "meaning": "Không sao đâu",
        "use": "Đáp lời xin lỗi, cho biết mình không để bụng."
      },
      {
        "h": "不客气",
        "p": "bú kèqi",
        "meaning": "Không có gì",
        "use": "Đáp lời cảm ơn; nghĩa gốc: không cần khách sáo."
      },
      {
        "h": "没事",
        "p": "méi shì",
        "meaning": "Không sao; vẫn ổn",
        "use": "Trấn an rằng không có vấn đề; cũng đáp lời xin lỗi."
      }
    ],
    "note": "没关系 và 没事 đều có thể đáp lời xin lỗi. 没事 còn nói mình vẫn ổn hoặc không có việc gì; đừng học hai câu như hai nghĩa tách biệt hoàn toàn.",
    "questions": [
      {
        "scene": "Bạn lỡ làm đổ nước lên bàn của người khác. Bạn mở lời thế nào?",
        "answers": [
          "对不起"
        ],
        "why": "Người gây phiền xin lỗi bằng 对不起."
      },
      {
        "scene": "Người khác nói 谢谢！(Xièxie! — Cảm ơn!) vì bạn giúp họ. Bạn đáp:",
        "answers": [
          "不客气"
        ],
        "why": "不客气 là lời đáp thông dụng cho lời cảm ơn."
      },
      {
        "scene": "Người khác lỡ đụng vào bạn và xin lỗi. Bạn không bị sao, muốn bỏ qua:",
        "answers": [
          "没关系",
          "没事"
        ],
        "why": "Cả 没关系 và 没事 đều tự nhiên trong cảnh này."
      },
      {
        "scene": "Bạn vừa ngã nhưng không bị thương. Điền: 我___。(Wǒ… — Tôi vẫn ổn.)",
        "answers": [
          "没事"
        ],
        "why": "我没事 nói tình trạng của bản thân vẫn ổn. 我没关系 không mang nghĩa này."
      }
    ]
  },
  {
    "id": "know",
    "title": "Biết người · biết thông tin · biết làm",
    "words": [
      {
        "h": "认识",
        "p": "rènshi",
        "meaning": "Quen; biết",
        "use": "Biết một người, nhận ra một chữ hoặc sự vật."
      },
      {
        "h": "知道",
        "p": "zhīdào",
        "meaning": "Biết",
        "use": "Biết thông tin, sự thật, câu trả lời."
      },
      {
        "h": "会",
        "p": "huì",
        "meaning": "Biết làm",
        "use": "Kỹ năng đã học; còn có nghĩa khác tùy ngữ cảnh."
      }
    ],
    "note": "Đừng dịch mọi chữ “biết” thành một từ. Xem phía sau là người, thông tin hay kỹ năng.",
    "questions": [
      {
        "scene": "Tôi quen cô giáo này: 我___这位老师。",
        "answers": [
          "认识"
        ],
        "why": "认识 dùng cho việc quen/biết một người."
      },
      {
        "scene": "Tôi biết số điện thoại của bạn ấy: 我___他的手机号。",
        "answers": [
          "知道"
        ],
        "why": "Số điện thoại là thông tin đã biết."
      },
      {
        "scene": "Tôi biết bơi (đã học kỹ năng): 我___游泳。",
        "answers": [
          "会"
        ],
        "why": "会 + động từ diễn tả kỹ năng đã học."
      }
    ]
  },
  {
    "id": "negation",
    "title": "Không · chưa",
    "words": [
      {
        "h": "不",
        "p": "bù",
        "meaning": "Không",
        "use": "Phủ định thói quen, ý muốn, tính chất; thường dùng với hiện tại/tương lai."
      },
      {
        "h": "没",
        "p": "méi",
        "meaning": "Chưa; không",
        "use": "Phủ định việc đã xảy ra; 没有 = không có."
      }
    ],
    "note": "Không chia máy móc theo quá khứ/hiện tại: “hôm qua không muốn đi” vẫn dùng 不想. Phải nhìn ý nghĩa câu.",
    "questions": [
      {
        "scene": "Tôi không uống trà (thói quen): 我___喝茶。",
        "answers": [
          "不"
        ],
        "why": "Phủ định thói quen dùng 不."
      },
      {
        "scene": "Hôm qua tôi không uống trà: 昨天我___喝茶。",
        "answers": [
          "没"
        ],
        "why": "Phủ định hành động đã xảy ra dùng 没."
      },
      {
        "scene": "Tôi không có tiền: 我___有钱。",
        "answers": [
          "没"
        ],
        "why": "Phủ định 有 là 没有, không phải 不有."
      }
    ]
  },
  {
    "id": "questions",
    "title": "Hỏi có/không · hỏi tiếp",
    "words": [
      {
        "h": "吗",
        "p": "ma",
        "meaning": "…không?",
        "use": "Cuối câu hỏi có/không."
      },
      {
        "h": "呢",
        "p": "ne",
        "meaning": "Còn… thì sao?",
        "use": "Hỏi tiếp dựa vào ngữ cảnh; còn có cách dùng khác."
      }
    ],
    "note": "Đây là hai cách dùng đầu tiên, không phải toàn bộ nghĩa của 呢.",
    "questions": [
      {
        "scene": "Bạn là giáo viên phải không? 你是老师___？",
        "answers": [
          "吗"
        ],
        "why": "吗 biến câu trần thuật thành câu hỏi có/không."
      },
      {
        "scene": "Tôi rất khỏe. Còn bạn? 我很好，你___？",
        "answers": [
          "呢"
        ],
        "why": "呢 nối câu hỏi tiếp: còn bạn thì sao?"
      }
    ]
  },
  {
    "id": "come-go",
    "title": "Đến · đi",
    "words": [
      {
        "h": "来",
        "p": "lái",
        "meaning": "Đến",
        "use": "Di chuyển về phía người nói hoặc điểm nhìn đang chọn."
      },
      {
        "h": "去",
        "p": "qù",
        "meaning": "Đi",
        "use": "Di chuyển khỏi chỗ người nói tới nơi khác."
      }
    ],
    "note": "Đổi chỗ đứng của người nói có thể đổi 来 thành 去 dù cùng một địa điểm.",
    "questions": [
      {
        "scene": "Bạn đang ở nhà, gọi bạn mình: “Đến nhà tôi đi!” ___我家吧！",
        "answers": [
          "来"
        ],
        "why": "Đích đến là nơi người nói đang ở → 来."
      },
      {
        "scene": "Bạn đang ở nhà, nói mình sẽ đi trường học: 我___学校。",
        "answers": [
          "去"
        ],
        "why": "Đi từ chỗ người nói tới trường → 去."
      }
    ]
  },
  {
    "id": "two",
    "title": "Số hai · hai đồ vật",
    "words": [
      {
        "h": "二",
        "p": "èr",
        "meaning": "Hai",
        "use": "Đọc số, số thứ tự: 二月, 第二."
      },
      {
        "h": "两",
        "p": "liǎng",
        "meaning": "Hai",
        "use": "Thường đứng trước lượng từ khi đếm: 两个人."
      }
    ],
    "note": "Không áp dụng quy tắc tuyệt đối cho mọi số lớn hay đơn vị đo. Bài này luyện số điện thoại và lượng từ 个.",
    "questions": [
      {
        "scene": "Đọc chữ số 2 trong số điện thoại.",
        "answers": [
          "二"
        ],
        "why": "Chữ số riêng trong số điện thoại đọc 二."
      },
      {
        "scene": "Hai người: ___个人。",
        "answers": [
          "两"
        ],
        "why": "Trước lượng từ 个 dùng 两 để nói hai người."
      }
    ]
  },
  {
    "id": "eat-drink",
    "title": "Ăn · uống",
    "words": [
      {
        "h": "吃",
        "p": "chī",
        "meaning": "Ăn",
        "use": "吃饭: ăn cơm; 吃水果: ăn trái cây."
      },
      {
        "h": "喝",
        "p": "hē",
        "meaning": "Uống",
        "use": "喝水: uống nước; 喝茶: uống trà."
      }
    ],
    "note": "Học cùng từ đi kèm. Không suy ra mọi thức ăn dạng lỏng đều dùng 喝: uống thuốc thường nói 吃药.",
    "questions": [
      {
        "scene": "Bạn khát, cầm ly nước uống: ___水。",
        "answers": [
          "喝"
        ],
        "why": "喝水 là uống nước."
      },
      {
        "scene": "Bạn đang ăn táo: ___苹果。",
        "answers": [
          "吃"
        ],
        "why": "吃苹果 là ăn táo."
      }
    ]
  },
  {
    "id": "location",
    "title": "Ở trên · ở dưới",
    "words": [
      {
        "h": "上",
        "p": "shàng",
        "meaning": "Trên",
        "use": "桌子上: trên bàn."
      },
      {
        "h": "下",
        "p": "xià",
        "meaning": "Dưới",
        "use": "桌子下: dưới bàn."
      }
    ],
    "note": "上 / 下 ở đây là từ chỉ phương vị; còn mang nghĩa khác trong những từ khác.",
    "questions": [
      {
        "scene": "Mèo nằm trên mặt bàn: 猫在桌子___。",
        "answers": [
          "上"
        ],
        "why": "Mặt bàn ở phía trên → 桌子上."
      },
      {
        "scene": "Mèo núp bên dưới bàn: 猫在桌子___。",
        "answers": [
          "下"
        ],
        "why": "Bên dưới bàn → 桌子下."
      }
    ]
  },
{
  "id": "repeat-again",
  "title": "Lại: định làm thêm · đã xảy ra thêm",
  "words": [
    {
      "h": "再",
      "p": "zài",
      "meaning": "Lại; thêm lần nữa",
      "use": "Muốn hoặc đề nghị làm thêm lần nữa: 请再说一次。— Xin nói lại một lần nữa."
    },
    {
      "h": "又",
      "p": "yòu",
      "meaning": "Lại; lại nữa",
      "use": "Kể một việc đã lặp lại: 他又来了。— Anh ấy lại đến rồi."
    }
  ],
  "note": "Trong các tình huống này, 再 hướng tới lần làm tiếp theo, còn 又 nhắc việc đã lặp lại. 再 còn có nghĩa “rồi mới/sau đó”.",
  "questions": [
    {
      "scene": "Chưa nghe rõ, bạn muốn người kia nói thêm lần nữa: 请___说一次。",
      "answers": [
        "再"
      ],
      "why": "Lần nói thêm chưa diễn ra; bạn đang đề nghị nói lại."
    },
    {
      "scene": "Anh ấy từng ghé rồi, giờ quay lại: 他___来了。",
      "answers": [
        "又"
      ],
      "why": "Lần đến thêm đã xảy ra."
    }
  ]
},
{
  "id": "clock",
  "title": "Giờ hẹn hay khoảng thời gian?",
  "words": [
    {
      "h": "点",
      "p": "diǎn",
      "meaning": "Giờ trên đồng hồ",
      "use": "三点 là ba giờ, trả lời câu hỏi “mấy giờ?”."
    },
    {
      "h": "小时",
      "p": "xiǎoshí",
      "meaning": "Tiếng đồng hồ",
      "use": "三个小时 là ba tiếng, trả lời câu hỏi “bao lâu?”."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Bạn hẹn gặp lúc ba giờ chiều. 下午三___见。",
      "answers": [
        "点"
      ],
      "why": "Mốc hẹn là 3 giờ chiều."
    },
    {
      "scene": "Chuyến bay kéo dài hai tiếng. 飞机要飞两个___。",
      "answers": [
        "小时"
      ],
      "why": "Hai tiếng là thời lượng của chuyến bay."
    },
    {
      "scene": "Bạn lỡ hẹn vì nghe nhầm giờ. “Mấy giờ gặp?” 几___见？",
      "answers": [
        "点"
      ],
      "why": "Bạn cần một mốc trên đồng hồ để đến đúng hẹn."
    }
  ]
},
{
  "id": "minutes",
  "title": "Phút trên đồng hồ hay số phút chờ?",
  "words": [
    {
      "h": "分",
      "p": "fēn",
      "meaning": "Phút khi đọc giờ",
      "use": "八点十分 là 8 giờ 10 phút."
    },
    {
      "h": "分钟",
      "p": "fēnzhōng",
      "meaning": "Phút tính theo thời lượng",
      "use": "等十分钟 là đợi mười phút."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Bạn nhìn đồng hồ rồi đọc 8 giờ 10. 八点十___。",
      "answers": [
        "分"
      ],
      "why": "Sau 八点, 十分 cho biết kim phút đang chỉ đâu."
    },
    {
      "scene": "Xe sắp tới. Bạn nhờ bạn mình đợi năm phút. 请等五___。",
      "answers": [
        "分钟"
      ],
      "why": "Năm phút là khoảng thời gian phải đợi."
    }
  ]
},
{
  "id": "deictic",
  "title": "Ở đây, ở đó hay ở đâu?",
  "words": [
    {
      "h": "这儿",
      "p": "zhèr",
      "meaning": "Ở đây",
      "use": "Chỉ chỗ gần người nói, chẳng hạn chỗ mình đang đứng."
    },
    {
      "h": "那儿",
      "p": "nàr",
      "meaning": "Ở đó",
      "use": "Chỉ một vị trí đã nhắc tới hoặc ở xa người nói."
    },
    {
      "h": "哪儿",
      "p": "nǎr",
      "meaning": "Ở đâu",
      "use": "Hỏi người kia xác định địa điểm."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Bạn vỗ nhẹ chiếc ghế ngay bên mình, mời khách ngồi đây. 请坐___。",
      "answers": [
        "这儿"
      ],
      "why": "Chiếc ghế ở ngay chỗ người nói."
    },
    {
      "scene": "Bạn chỉ hiệu sách bên kia đường. “Tôi mua sách ở đó.” 我在___买书。",
      "answers": [
        "那儿"
      ],
      "why": "Bạn đã xác định được nơi mua và đang chỉ về phía đó."
    },
    {
      "scene": "Bạn muốn tới nhà bạn mới mà chưa biết địa chỉ. 你家在___？",
      "answers": [
        "哪儿"
      ],
      "why": "Bạn đang hỏi địa điểm của nhà bạn ấy."
    }
  ]
},
{
  "id": "quantity",
  "title": "Hơi lạnh hay thêm một chút?",
  "words": [
    {
      "h": "有点儿",
      "p": "yǒudiǎnr",
      "meaning": "Hơi, có phần",
      "use": "Đặt trước tính từ để nói mức độ, như 有点儿冷 là hơi lạnh."
    },
    {
      "h": "一点儿",
      "p": "yìdiǎnr",
      "meaning": "Một chút",
      "use": "Đứng trước danh từ chỉ lượng hoặc sau tính từ khi muốn thay đổi mức độ."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Bạn vừa bước ra đường và thấy hơi lạnh. 今天___冷。",
      "answers": [
        "有点儿"
      ],
      "why": "Bạn đang nhận xét mức độ lạnh, nên đặt 有点儿 trước 冷."
    },
    {
      "scene": "Trà đậm quá. Bạn muốn thêm chút nước. 请加___水。",
      "answers": [
        "一点儿"
      ],
      "why": "Bạn xin thêm một lượng nước nhỏ."
    },
    {
      "scene": "Bạn mặc cả, muốn giá rẻ hơn chút nữa. 便宜___吧！",
      "answers": [
        "一点儿"
      ],
      "why": "一点儿 sau 便宜 cho biết bạn muốn hạ giá thêm bao nhiêu."
    }
  ]
},
{
  "id": "see",
  "title": "Nhìn hay nhìn thấy?",
  "words": [
    {
      "h": "看",
      "p": "kàn",
      "meaning": "Xem, nhìn",
      "use": "Nói người đó hướng mắt vào đâu hoặc đang xem gì."
    },
    {
      "h": "看见",
      "p": "kànjiàn",
      "meaning": "Nhìn thấy",
      "use": "Nói mắt đã nhận ra người hoặc vật."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Bạn nhờ bạn mình nhìn về phía bảng. 请___黑板。",
      "answers": [
        "看"
      ],
      "why": "Bạn yêu cầu người kia hướng mắt về phía bảng."
    },
    {
      "scene": "Bạn tìm mèo, chợt thấy cái đuôi dưới bàn. “Cuối cùng tôi cũng nhìn thấy nó!” 我终于___它了！",
      "answers": [
        "看见"
      ],
      "why": "Bạn báo kết quả tìm kiếm, cái đuôi đã lọt vào mắt bạn."
    }
  ]
},
{
  "id": "hear",
  "title": "Lắng nghe hay nghe thấy?",
  "words": [
    {
      "h": "听",
      "p": "tīng",
      "meaning": "Nghe, lắng nghe",
      "use": "Dùng khi chú ý nghe ai nói hoặc nghe một nội dung."
    },
    {
      "h": "听见",
      "p": "tīngjiàn",
      "meaning": "Nghe thấy",
      "use": "Âm thanh đã lọt vào tai, dù có chủ ý nghe hay không."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Cô giáo sắp đọc mẫu. “Hãy nghe cô đọc.” 请___老师读。",
      "answers": [
        "听"
      ],
      "why": "Cô đang yêu cầu cả lớp chú ý nghe."
    },
    {
      "scene": "Đeo tai nghe nên dù cô đã gọi, bạn chẳng nghe thấy. 我没___老师叫我。",
      "answers": [
        "听见"
      ],
      "why": "Bạn giải thích rằng tiếng gọi đã không lọt vào tai."
    }
  ]
},
{
  "id": "trade",
  "title": "Ai mua, ai bán?",
  "words": [
    {
      "h": "买",
      "p": "mǎi",
      "meaning": "Mua",
      "use": "Người mua đưa tiền và nhận món hàng."
    },
    {
      "h": "卖",
      "p": "mài",
      "meaning": "Bán",
      "use": "Người bán giao món hàng để lấy tiền."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Bạn đứng bên quầy khách, muốn mua hai quả táo. 我想___两个苹果。",
      "answers": [
        "买"
      ],
      "why": "Bạn trả tiền để lấy táo mang về."
    },
    {
      "scene": "Khách hỏi tiệm có bán trà không. 你们这儿___茶吗？",
      "answers": [
        "卖"
      ],
      "why": "Khách hỏi từ góc nhìn của cửa tiệm, bên giao trà và nhận tiền."
    }
  ]
},
{
  "id": "classes",
  "title": "Đi học, vào tiết hay hết tiết?",
  "words": [
    {
      "h": "上学",
      "p": "shàngxué",
      "meaning": "Đi học",
      "use": "Nói chuyện đến trường học hoặc còn đang đi học."
    },
    {
      "h": "上课",
      "p": "shàngkè",
      "meaning": "Vào tiết, học trên lớp",
      "use": "Nói về thời gian một tiết học diễn ra."
    },
    {
      "h": "下课",
      "p": "xiàkè",
      "meaning": "Tan tiết",
      "use": "Một tiết học kết thúc, có thể vẫn còn tiết sau."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Sáng nào bạn cũng đi bộ đến trường. 我每天走路去___。",
      "answers": [
        "上学"
      ],
      "why": "Bạn kể cách mình đến trường mỗi ngày."
    },
    {
      "scene": "Bạn nhắn “Lát gọi nha, tôi đang trong giờ học”. 我正在___。",
      "answers": [
        "上课"
      ],
      "why": "Bạn đang học trong một tiết cụ thể."
    },
    {
      "scene": "Chuông reo hết tiết đầu, lớp được nghỉ mười phút. 我们___了。",
      "answers": [
        "下课"
      ],
      "why": "Tiết đầu vừa kết thúc dù ngày học vẫn còn dài."
    }
  ]
},
{
  "id": "units",
  "title": "Chọn lượng từ khi mua đồ",
  "words": [
    {
      "h": "本",
      "p": "běn",
      "meaning": "Cuốn, quyển",
      "use": "Dùng khi đếm sách đóng thành cuốn."
    },
    {
      "h": "件",
      "p": "jiàn",
      "meaning": "Chiếc, cái",
      "use": "Dùng khi đếm từng món quần áo."
    },
    {
      "h": "杯",
      "p": "bēi",
      "meaning": "Ly, cốc",
      "use": "Dùng khi tính đồ uống theo ly."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Ở hiệu sách, bạn lấy hai quyển. 我要两___书。",
      "answers": [
        "本"
      ],
      "why": "Mỗi đơn vị bạn lấy là một quyển sách."
    },
    {
      "scene": "Bạn mang ba món quần áo vào phòng thử. 三___衣服。",
      "answers": [
        "件"
      ],
      "why": "Bạn đang đếm từng món quần áo."
    },
    {
      "scene": "Bạn gọi cà phê cho cả hai người, mỗi người một ly. 两___咖啡。",
      "answers": [
        "杯"
      ],
      "why": "Đơn vị phục vụ là ly."
    }
  ]
},
{
  "id": "which",
  "title": "Hỏi một món hay nhiều món?",
  "words": [
    {
      "h": "哪个",
      "p": "něige",
      "meaning": "Cái nào",
      "use": "Hỏi chọn một thứ trong số các lựa chọn."
    },
    {
      "h": "哪些",
      "p": "nǎxiē",
      "meaning": "Những cái nào",
      "use": "Hỏi về một tập hợp, câu trả lời có thể liệt kê nhiều thứ."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Bạn chỉ được chọn đúng một chiếc cốc. 你要___杯子？",
      "answers": [
        "哪个"
      ],
      "why": "Bạn cần xác định một chiếc cụ thể."
    },
    {
      "scene": "Bạn muốn bạn mình kể tên những loại trái cây họ thích. 你喜欢___水果？",
      "answers": [
        "哪些"
      ],
      "why": "Bạn đang mời họ liệt kê nhiều loại."
    }
  ]
},
{
  "id": "language",
  "title": "Nói tiếng Trung hay viết chữ Hán?",
  "words": [
    {
      "h": "汉语",
      "p": "Hànyǔ",
      "meaning": "Tiếng Trung",
      "use": "Tên ngôn ngữ, có thể dùng với động từ 说 khi nói về khả năng giao tiếp."
    },
    {
      "h": "汉字",
      "p": "Hànzì",
      "meaning": "Chữ Hán",
      "use": "Những ký tự dùng để viết, có thể đếm từng chữ."
    }
  ],
  "note": "",
  "questions": [
    {
      "scene": "Bạn hỏi đồng nghiệp có nói được tiếng Trung không. 你会说___吗？",
      "answers": [
        "汉语"
      ],
      "why": "Sau 说, điều bạn muốn biết là ngôn ngữ họ nói được."
    },
    {
      "scene": "Bạn luyện viết được ba chữ mới. 我会写三个新___。",
      "answers": [
        "汉字"
      ],
      "why": "Bạn đang đếm từng ký tự mình viết được."
    }
  ]
},
{
  "id": "how-what",
  "title": "Hỏi cách làm, hỏi cái gì hay hỏi nhận xét?",
  "words": [
    {
      "h": "怎么",
      "p": "zěnme",
      "meaning": "Bằng cách nào",
      "use": "Đặt trước động từ khi hỏi cách làm. 你怎么去学校？ Bạn đến trường bằng cách nào?"
    },
    {
      "h": "什么",
      "p": "shénme",
      "meaning": "Cái gì, gì",
      "use": "Đặt ở chỗ dành cho điều muốn biết. 你吃什么？ Bạn ăn gì? Sau 什么 cũng có thể là danh từ, như 什么书 (sách gì)."
    },
    {
      "h": "怎么样",
      "p": "zěnmeyàng",
      "meaning": "Thế nào",
      "use": "Đặt sau điều muốn hỏi để nghe nhận xét. 这本书怎么样？ Bạn thấy cuốn sách này thế nào?"
    }
  ],
  "note": "Cùng nói về một cuốn sách: hỏi tên sách dùng 什么, hỏi cách đọc tên dùng 怎么, hỏi đọc có hay không dùng 怎么样.",
  "questions": [
    {
      "scene": "Bạn thấy bạn mình cầm sách, muốn biết đó là sách gì. 你在看___书？",
      "answers": [
        "什么"
      ],
      "why": "Tên hoặc loại sách sẽ trả lời được câu này."
    },
    {
      "scene": "Bạn biết nghĩa chữ này rồi, giờ muốn nghe cách đọc. 这个字___读？",
      "answers": [
        "怎么"
      ],
      "why": "Bạn hỏi cách thực hiện động tác 读 (đọc)."
    },
    {
      "scene": "Bạn của bạn đọc xong cuốn sách. Bạn muốn nghe nhận xét. 这本书___？",
      "answers": [
        "怎么样"
      ],
      "why": "“Hay lắm” hoặc “hơi khó” đều là lời nhận xét về cuốn sách."
    },
    {
      "scene": "Bạn đã chọn món mì nhưng chưa biết nấu. 面条儿___做？",
      "answers": [
        "怎么"
      ],
      "why": "Món ăn đã rõ. Điều bạn cần là cách nấu."
    },
    {
      "scene": "Hai đứa chưa chọn món tối nay. 你想吃___？",
      "answers": [
        "什么"
      ],
      "why": "Điền tên món vào chỗ trống là có câu trả lời, như 我想吃饺子 (tôi muốn ăn sủi cảo)."
    },
    {
      "scene": "Bạn thử áo mới rồi xoay một vòng cho bạn mình xem. 这件衣服___？",
      "answers": [
        "怎么样"
      ],
      "why": "Bạn đang chờ ý kiến về chiếc áo vừa thử."
    }
  ]
},
{
  "id": "intent",
  "title": "Nhớ nhà, muốn đi hay chốt món?",
  "words": [
    {
      "h": "想",
      "p": "xiǎng",
      "meaning": "nhớ; muốn",
      "use": "Đứng trước người hoặc nơi chốn, 想 có thể là nhớ. Trước động từ, 想 thường diễn tả mong muốn."
    },
    {
      "h": "要",
      "p": "yào",
      "meaning": "muốn lấy; định; cần",
      "use": "Ở quầy hàng, 要 có thể đứng ngay trước món mình chọn. Trước động từ, nó có thể diễn tả ý định hoặc sự cần thiết."
    }
  ],
  "questions": [
    {
      "scene": "Xa nhà lâu, bạn nói mình nhớ nhà. 我很___家。",
      "answers": [
        "想"
      ],
      "why": "我很想家 là tôi rất nhớ nhà."
    },
    {
      "scene": "Nhân viên chờ ghi món. Bạn chốt lấy một ly trà. 我___一杯茶。",
      "answers": [
        "要"
      ],
      "why": "我要一杯茶 là lời gọi món. Muốn dùng 想 ở đây, có thể nói 我想喝一杯茶。"
    },
    {
      "scene": "Bạn nói với bạn cùng phòng rằng cuối tuần mình muốn đi Bắc Kinh. 周末我___去北京。",
      "answers": [
        "想",
        "要"
      ],
      "why": "想 thiên về mong muốn. 要 khiến chuyến đi nghe giống một dự định đã rõ hơn."
    },
    {
      "scene": "Bạn nhắc bạn mình đừng quên uống thuốc theo lời dặn. 你一定___吃药。",
      "answers": [
        "要"
      ],
      "why": "一定要 diễn tả việc nhất định cần làm."
    }
  ]
},
{
  "id": "address",
  "title": "Chào bạn hay chào thầy?",
  "words": [
    {
      "h": "你",
      "p": "nǐ",
      "meaning": "bạn",
      "use": "Dùng với người ngang hàng khi trò chuyện thân mật."
    },
    {
      "h": "您",
      "p": "nín",
      "meaning": "thầy, cô, ông, bà…",
      "use": "Dùng khi muốn thể hiện sự kính trọng với người nghe."
    },
    {
      "h": "你们",
      "p": "nǐmen",
      "meaning": "các bạn",
      "use": "Dùng khi nói trực tiếp với nhiều người."
    }
  ],
  "questions": [
    {
      "scene": "Gặp riêng thầy lần đầu, bạn muốn chào thật kính trọng. 老师，___好！",
      "answers": [
        "您"
      ],
      "why": "您好 thể hiện sự kính trọng với thầy."
    },
    {
      "scene": "Bạn chào hai người bạn vừa bước vào cùng lúc. ___好！",
      "answers": [
        "你们"
      ],
      "why": "Bạn đang nói trực tiếp với cả hai người."
    },
    {
      "scene": "Nhắn tin thân mật cho một đứa bạn bằng tuổi. ___在哪儿？",
      "answers": [
        "你"
      ],
      "why": "你 phù hợp với cách xưng hô thân mật giữa hai người."
    }
  ]
},
{
  "id": "identity",
  "title": "Giới thiệu tên hay vai trò?",
  "words": [
    {
      "h": "叫",
      "p": "jiào",
      "meaning": "tên là",
      "use": "Đặt tên riêng sau 叫 khi giới thiệu."
    },
    {
      "h": "是",
      "p": "shì",
      "meaning": "là",
      "use": "Nối người được giới thiệu với nghề nghiệp hoặc vai trò."
    }
  ],
  "questions": [
    {
      "scene": "Trong lớp có hai bạn trùng họ. Bạn hỏi tên đầy đủ. 你___什么名字？",
      "answers": [
        "叫"
      ],
      "why": "叫 đi với 什么名字 để hỏi tên."
    },
    {
      "scene": "Bạn giới thiệu nghề nghiệp của chị gái. 她___医生。",
      "answers": [
        "是"
      ],
      "why": "医生 là nghề của chị ấy."
    }
  ]
},
{
  "id": "whose",
  "title": "Hỏi người hay hỏi của ai?",
  "words": [
    {
      "h": "谁",
      "p": "shéi / shuí",
      "meaning": "ai",
      "use": "Hỏi danh tính của người."
    },
    {
      "h": "的",
      "p": "de",
      "meaning": "của",
      "use": "Đặt sau người sở hữu. 谁的手机 là điện thoại của ai."
    }
  ],
  "questions": [
    {
      "scene": "Có người gọi điện, bạn hỏi người đầu dây là ai. 你是___？",
      "answers": [
        "谁"
      ],
      "why": "Câu trả lời sẽ là tên hoặc danh tính người gọi."
    },
    {
      "scene": "Bạn nhặt được điện thoại, muốn hỏi máy của ai. 这是谁___手机？",
      "answers": [
        "的"
      ],
      "why": "谁 hỏi về người, 的 nối người đó với chiếc điện thoại."
    }
  ]
},
{
  "id": "count",
  "title": "Hỏi mấy người hay hỏi số điện thoại?",
  "words": [
    {
      "h": "几",
      "p": "jǐ",
      "meaning": "mấy",
      "use": "Khi đếm người, đặt lượng từ giữa 几 và danh từ."
    },
    {
      "h": "多少",
      "p": "duōshao",
      "meaning": "bao nhiêu",
      "use": "Hỏi số lượng hoặc một dãy số như số điện thoại."
    }
  ],
  "questions": [
    {
      "scene": "Bạn xin số để mai gọi lại. 你的手机号是___？",
      "answers": [
        "多少"
      ],
      "why": "Bạn cần người kia đọc cả dãy số."
    },
    {
      "scene": "Bạn hỏi nhà bạn mình có mấy người. 你家有___口人？",
      "answers": [
        "几",
        "多少"
      ],
      "why": "几口人 rất tự nhiên khi dự đoán con số nhỏ. 多少口人 cũng hỏi được số thành viên."
    }
  ]
},
{
  "id": "dates",
  "title": "Đọc lịch hay đếm số ngày?",
  "words": [
    {
      "h": "号",
      "p": "hào",
      "meaning": "ngày mấy",
      "use": "Dùng sau số chỉ ngày trong tháng khi nói."
    },
    {
      "h": "日",
      "p": "rì",
      "meaning": "ngày mấy",
      "use": "Hay gặp trên lịch, thông báo và văn bản."
    },
    {
      "h": "天",
      "p": "tiān",
      "meaning": "ngày",
      "use": "Dùng sau số để đếm thời lượng."
    }
  ],
  "questions": [
    {
      "scene": "Bạn xin nghỉ ba ngày. 我想休息三___。",
      "answers": [
        "天"
      ],
      "why": "三天 là khoảng thời gian nghỉ."
    },
    {
      "scene": "Bạn báo ngày hẹn là ngày 3 tháng 5. 五月三___。",
      "answers": [
        "号",
        "日"
      ],
      "why": "五月三号 thường dùng khi nói. 五月三日 hay gặp trong văn viết."
    }
  ]
},
{
  "id": "ride",
  "title": "Đi xe với tư cách nào?",
  "words": [
    {
      "h": "坐",
      "p": "zuò",
      "meaning": "ngồi; đi bằng",
      "use": "Dùng khi đi phương tiện với tư cách hành khách."
    },
    {
      "h": "开",
      "p": "kāi",
      "meaning": "lái",
      "use": "Dùng khi chính mình điều khiển xe."
    }
  ],
  "questions": [
    {
      "scene": "Bạn đưa địa chỉ cho tài xế rồi kể mình đi taxi tới. 我___出租车来的。",
      "answers": [
        "坐"
      ],
      "why": "Tài xế cầm lái, bạn ngồi trên xe."
    },
    {
      "scene": "Người bạn đang cầm vô lăng nhờ bạn xem bản đồ. 他在___车。",
      "answers": [
        "开"
      ],
      "why": "开车 là điều khiển xe."
    }
  ]
},
{
  "id": "ability",
  "title": "Đã học, đủ điều kiện hay được phép?",
  "words": [
    {
      "h": "会",
      "p": "huì",
      "meaning": "biết làm",
      "use": "Diễn tả kỹ năng đã học."
    },
    {
      "h": "能",
      "p": "néng",
      "meaning": "có thể",
      "use": "Xét sức khỏe, thời gian hoặc điều kiện thực tế."
    },
    {
      "h": "可以",
      "p": "kěyǐ",
      "meaning": "có thể; được phép",
      "use": "Thường dùng khi hỏi hoặc cho phép."
    }
  ],
  "questions": [
    {
      "scene": "Bạn vừa học bơi thành công, muốn nhấn mạnh đã biết bơi. 我学会了游泳。 Chữ nào trong 学会 nói lên kết quả đó?",
      "answers": [
        "会"
      ],
      "why": "学会 là học đến mức biết làm."
    },
    {
      "scene": "Chân đang đau nên hôm nay bạn không thể đi bộ. 我今天不___走路。",
      "answers": [
        "能"
      ],
      "why": "不能走路 ở đây nói về tình trạng của chân."
    },
    {
      "scene": "Thấy ghế trống, bạn hỏi chủ nhà có thể ngồi đây không. 我___坐这儿吗？",
      "answers": [
        "可以",
        "能"
      ],
      "why": "可以 và 能 đều dùng được để xin phép trong câu này."
    }
  ]
},
{
  "id": "where",
  "title": "Đang ở đâu hay đi tới đâu?",
  "words": [
    {
      "h": "在",
      "p": "zài",
      "meaning": "ở",
      "use": "Nêu nơi người hoặc vật đang ở."
    },
    {
      "h": "到",
      "p": "dào",
      "meaning": "đến",
      "use": "Nêu đích đến của việc di chuyển."
    }
  ],
  "questions": [
    {
      "scene": "Bạn đã ngồi trong bệnh viện, nhắn vị trí cho mẹ. 我现在___医院里。",
      "answers": [
        "在"
      ],
      "why": "医院里 là vị trí hiện tại."
    },
    {
      "scene": "Tàu vừa tới Bắc Kinh, bạn báo đã đến nơi. 我刚___北京。",
      "answers": [
        "到"
      ],
      "why": "刚到 nói tới thời điểm vừa tới nơi."
    }
  ]
},
{
  "id": "home",
  "title": "Về nhà, ở nhà hay sống ở đâu?",
  "words": [
    {
      "h": "回",
      "p": "huí",
      "meaning": "trở về",
      "use": "Di chuyển về nơi quen thuộc."
    },
    {
      "h": "住",
      "p": "zhù",
      "meaning": "cư trú",
      "use": "Nói nơi sinh sống hoặc lưu trú."
    },
    {
      "h": "在",
      "p": "zài",
      "meaning": "ở",
      "use": "Nêu vị trí tại thời điểm đang nói."
    }
  ],
  "questions": [
    {
      "scene": "Bạn kết thúc ca làm và nói mình về nhà đây. 我现在___家。",
      "answers": [
        "回"
      ],
      "why": "回家 diễn tả hướng đi về nhà."
    },
    {
      "scene": "Đang du lịch, bạn hỏi địa chỉ cư trú để ghi hồ sơ. 你___在哪儿？",
      "answers": [
        "住"
      ],
      "why": "住在哪儿 hỏi nơi ở."
    },
    {
      "scene": "Có người bấm chuông, bạn nhắn mình đang ở nhà. 我___家呢。",
      "answers": [
        "在"
      ],
      "why": "在家 nói mình đang có mặt ở nhà."
    }
  ]
},
{
  "id": "study",
  "title": "Đi học, học môn gì hay đọc chữ?",
  "words": [
    {
      "h": "上学",
      "p": "shàngxué",
      "meaning": "đi học",
      "use": "Nói việc tới trường hoặc theo học."
    },
    {
      "h": "学",
      "p": "xué",
      "meaning": "học",
      "use": "Đứng trước môn hoặc kỹ năng đang học."
    },
    {
      "h": "读",
      "p": "dú",
      "meaning": "đọc",
      "use": "Dùng khi đọc chữ hoặc đọc thành tiếng."
    }
  ],
  "questions": [
    {
      "scene": "Bạn chỉ vào một chữ lạ, muốn cô đọc mẫu. 这个字怎么___？",
      "answers": [
        "读"
      ],
      "why": "Bạn hỏi cách đọc chữ ấy thành tiếng."
    },
    {
      "scene": "Bạn kể mình học tiếng Trung với cô Vương. 我跟王老师___汉语。",
      "answers": [
        "学"
      ],
      "why": "学汉语 diễn tả việc học ngôn ngữ."
    },
    {
      "scene": "Mẹ hỏi bé đeo cặp đi đâu. 我去学校___。",
      "answers": [
        "上学"
      ],
      "why": "上学 là đi học ở trường."
    }
  ]
},
{
  "id": "price",
  "title": "Giá tiền hay cân nặng?",
  "words": [
    {
      "h": "块",
      "p": "kuài",
      "meaning": "đồng; tệ",
      "use": "Đơn vị tiền thường dùng khi nói."
    },
    {
      "h": "元",
      "p": "yuán",
      "meaning": "tệ",
      "use": "Đơn vị tiền thường ghi trên bảng giá."
    },
    {
      "h": "斤",
      "p": "jīn",
      "meaning": "cân Trung Quốc",
      "use": "Dùng khi cân hàng, một 斤 ở Trung Quốc đại lục là 500 g."
    }
  ],
  "questions": [
    {
      "scene": "Bạn muốn mua nửa ký táo ở Bắc Kinh. 我要一___苹果。",
      "answers": [
        "斤"
      ],
      "why": "一斤苹果 là 500 g táo."
    },
    {
      "scene": "Người bán báo giá mười tệ. 十___。",
      "answers": [
        "块",
        "元"
      ],
      "why": "十块 và 十元 đều là mười tệ."
    }
  ]
},
{
  "id": "doing",
  "title": "Đang ở thư viện hay đang đọc sách?",
  "words": [
    {
      "h": "在",
      "p": "zài",
      "meaning": "ở; đang",
      "use": "Trước địa điểm là ở đâu. Trước động từ có thể diễn tả đang làm."
    },
    {
      "h": "正在",
      "p": "zhèngzài",
      "meaning": "đang",
      "use": "Nhấn mạnh hành động đang diễn ra đúng lúc ấy."
    }
  ],
  "questions": [
    {
      "scene": "Bạn xác nhận sách đang ở trên bàn. 书___桌子上。",
      "answers": [
        "在"
      ],
      "why": "在 đứng trước cụm vị trí 桌子上."
    },
    {
      "scene": "Gọi đúng lúc bạn mình đang đọc sách. 他___看书。",
      "answers": [
        "在",
        "正在"
      ],
      "why": "在看书 và 正在看书 đều diễn tả hành động đang diễn ra."
    }
  ]
},
{
  "id": "ill",
  "title": "Bị bệnh hay đi khám?",
  "words": [
    {
      "h": "生病",
      "p": "shēngbìng",
      "meaning": "bị bệnh",
      "use": "Nêu tình trạng sức khỏe."
    },
    {
      "h": "看病",
      "p": "kànbìng",
      "meaning": "khám bệnh",
      "use": "Với bệnh nhân là đi khám. Với bác sĩ có thể là khám cho người bệnh."
    }
  ],
  "questions": [
    {
      "scene": "Bạn sốt nên xin nghỉ, nói mình bị bệnh. 我___了。",
      "answers": [
        "生病"
      ],
      "why": "生病了 giải thích vì sao cần nghỉ."
    },
    {
      "scene": "Tới bệnh viện vì đau bụng, bạn nói mục đích chuyến đi. 我来___。",
      "answers": [
        "看病"
      ],
      "why": "来 chỉ việc đến đây, 看病 là việc bạn đến để làm."
    }
  ]
},
{
  "id": "ask",
  "title": "Mở lời, hỏi hay nói?",
  "words": [
    {
      "h": "请问",
      "p": "qǐngwèn",
      "meaning": "xin hỏi",
      "use": "Mở lời lịch sự với người lạ."
    },
    {
      "h": "问",
      "p": "wèn",
      "meaning": "hỏi",
      "use": "Đặt câu hỏi cho ai đó."
    },
    {
      "h": "说",
      "p": "shuō",
      "meaning": "nói",
      "use": "Giới thiệu nội dung lời nói."
    }
  ],
  "questions": [
    {
      "scene": "Muốn mở lời thật lịch sự với người qua đường. ___，医院在哪儿？",
      "answers": [
        "请问"
      ],
      "why": "请问 đứng trước câu hỏi đường."
    },
    {
      "scene": "Bạn chưa hiểu nên định hỏi cô một câu. 我想___老师一个问题。",
      "answers": [
        "问"
      ],
      "why": "问老师一个问题 là hỏi cô một câu."
    },
    {
      "scene": "Bạn kể nguyên văn lời cô. 老师___：“明天不上课。”",
      "answers": [
        "说"
      ],
      "why": "Sau 说 là lời thông báo của cô."
    }
  ]
},
{
  "id": "collective",
  "title": "Tất cả hay chỉ một số?",
  "words": [
    {
      "h": "都",
      "p": "dōu",
      "meaning": "đều",
      "use": "Đặt trước vị ngữ để nói về toàn bộ nhóm."
    },
    {
      "h": "有的",
      "p": "yǒude",
      "meaning": "có những…",
      "use": "Chia một tập hợp thành các nhóm nhỏ."
    }
  ],
  "questions": [
    {
      "scene": "Cả lớp đều học tiếng Trung. 我们___学汉语。",
      "answers": [
        "都"
      ],
      "why": "都 bao gồm toàn bộ những người trong 我们."
    },
    {
      "scene": "Cùng một lớp nhưng sở thích khác nhau. ___学生喜欢看书，有的学生喜欢唱歌。",
      "answers": [
        "有的"
      ],
      "why": "Hai vế 有的…有的… chia học sinh theo sở thích."
    }
  ]
},
{
  "id": "years",
  "title": "Kể chuyến cũ hay hẹn chuyến sau?",
  "words": [
    {
      "h": "去年",
      "p": "qùnián",
      "meaning": "năm ngoái",
      "use": "Năm ngay trước năm đang nói."
    },
    {
      "h": "今年",
      "p": "jīnnián",
      "meaning": "năm nay",
      "use": "Cùng năm với lúc đang nói."
    },
    {
      "h": "明年",
      "p": "míngnián",
      "meaning": "năm sau",
      "use": "Năm liền sau năm đang nói."
    }
  ],
  "questions": [
    {
      "scene": "Đang là năm 2026, bạn kể chuyến đi năm 2025. 我___去了北京。",
      "answers": [
        "去年"
      ],
      "why": "2025 là năm ngay trước mốc nói 2026."
    },
    {
      "scene": "Đang là năm 2026, bạn hẹn đón bạn ở sân bay vào năm 2027. 我___去机场接你。",
      "answers": [
        "明年"
      ],
      "why": "2027 là năm kế tiếp."
    },
    {
      "scene": "Bạn điền tuổi hiện tại. 我___二十岁。",
      "answers": [
        "今年"
      ],
      "why": "今年 gắn số tuổi với năm hiện tại."
    }
  ]
},
{
  "id": "degree-hen-tai",
  "title": "Rất hay quá?",
  "words": [
    {
      "h": "很",
      "p": "hěn",
      "meaning": "Rất; từ đệm trước tính từ",
      "use": "Phó từ mức độ. 很 + tính từ dùng để miêu tả hoặc nhấn mức độ. Trong câu miêu tả thông thường, 很 có thể chỉ giúp câu tự nhiên, không nhất thiết nhấn mạnh 'rất'. 我很好。 Tôi khỏe."
    },
    {
      "h": "太",
      "p": "tài",
      "meaning": "Quá; thật là",
      "use": "Phó từ mức độ. 太 + tính từ + 了 diễn tả mức độ cao, có thể vượt mong muốn hoặc bộc lộ cảm xúc tích cực. 太贵了！ Đắt quá! 太好了！ Tuyệt quá!"
    }
  ],
  "note": "很 không nhất thiết mạnh; 太 không nhất thiết tiêu cực. 我不太忙 là tôi không bận lắm; 我很忙 là tôi bận/rất bận. Cả hai thuộc nhóm Ngữ pháp & chức năng (màu xám), không phải tính từ.",
  "questions": [
    {
      "scene": "Bạn trả lời câu hỏi thăm sức khỏe bằng một câu miêu tả bình thường: “Tôi khỏe.” 我___好。",
      "answers": [
        "很"
      ],
      "why": "很 giúp câu miêu tả với tính từ 好 tự nhiên. Ở đây không cần cảm thán."
    },
    {
      "scene": "Chiếc áo vượt ngân sách. Bạn muốn thốt lên: “Đắt quá!” 这件衣服___贵了！",
      "answers": [
        "太"
      ],
      "why": "太贵了 diễn tả mức giá cao quá mong muốn của bạn."
    },
    {
      "scene": "Bạn nhận được tin vui và reo lên: “Tuyệt quá!” ___好了！",
      "answers": [
        "太"
      ],
      "why": "太好了 là lời cảm thán tích cực, chứng tỏ 太 không chỉ diễn tả điều xấu."
    },
    {
      "scene": "Bạn khá rảnh, muốn nói “Tôi không bận lắm.” 我不___忙。",
      "answers": [
        "太"
      ],
      "why": "不太 + tính từ giảm nhẹ mức độ. 不太忙 nghĩa là không bận lắm."
    },
    {
      "scene": "Bạn nhận xét trời rất lạnh hoặc than rằng lạnh quá, cả hai đều phù hợp với ý định ở đây. 今天___冷。",
      "answers": [
        "很",
        "太"
      ],
      "why": "很冷 miêu tả trời rất lạnh, 太冷 nhấn mạnh lạnh quá. Cả hai đúng với hai sắc thái đã nêu."
    }
  ]
},
{
  "id": "shape-noon-ox-sky",
  "kind": "shape",
  "title": "Xe, bò hay buổi trưa?",
  "words": [
    {
      "h": "午",
      "p": "wǔ",
      "meaning": "trưa",
      "use": "Nét dọc ở giữa bắt đầu tại nét ngang trên rồi đi xuống."
    },
    {
      "h": "牛",
      "p": "niú",
      "meaning": "bò",
      "use": "Đầu nét dọc nhô lên qua ngang trên. Phần dưới vẫn là một nét dọc."
    },
    {
      "h": "车",
      "p": "chē",
      "meaning": "xe",
      "use": "Nửa trên có nét xiên gập thành góc. Nét dọc giữa cắt qua ngang dài ở dưới."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ nghĩa là trưa. Đầu nét dọc chạm ngang trên và dừng ở đó.",
      "answers": [
        "午"
      ],
      "why": "Nét dọc ở giữa bắt đầu tại nét ngang trên rồi đi xuống."
    },
    {
      "scene": "Chọn chữ chỉ con bò bằng cách nhìn đầu nét dọc.",
      "answers": [
        "牛"
      ],
      "why": "Đầu nét dọc nhô lên qua ngang trên. Phần dưới vẫn là một nét dọc."
    },
    {
      "scene": "Chọn chữ xe: tìm nét xiên gập thành góc phía trên ngang dài.",
      "answers": [
        "车"
      ],
      "why": "Nửa trên có nét xiên gập thành góc. Nét dọc giữa cắt qua ngang dài ở dưới."
    }
  ]
},
{
  "id": "shape-big-sky",
  "kind": "shape",
  "title": "Thêm một ngang hay một chấm?",
  "words": [
    {
      "h": "大",
      "p": "dà",
      "meaning": "lớn",
      "use": "Một ngang cắt hai chân đang mở."
    },
    {
      "h": "天",
      "p": "tiān",
      "meaning": "trời",
      "use": "So với 大 có thêm một ngang ngắn ở trên."
    },
    {
      "h": "太",
      "p": "tài",
      "meaning": "quá",
      "use": "So với 大 có thêm một chấm giữa hai chân."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ nghĩa là lớn với một ngang và hai chân.",
      "answers": [
        "大"
      ],
      "why": "Một ngang cắt hai chân đang mở."
    },
    {
      "scene": "Thêm một ngang trên đầu 大 sẽ được chữ nào?",
      "answers": [
        "天"
      ],
      "why": "So với 大 có thêm một ngang ngắn ở trên."
    },
    {
      "scene": "Chữ nào khác 大 ở chấm nhỏ phía dưới?",
      "answers": [
        "太"
      ],
      "why": "So với 大 có thêm một chấm giữa hai chân."
    }
  ]
},
{
  "id": "shape-enclosure-mouth",
  "kind": "shape",
  "title": "Bộ Vi hay bộ Khẩu?",
  "words": [
    {
      "h": "囗",
      "p": "wéi",
      "meaning": "bao quanh; vòng vây",
      "use": "Bộ Vi, thường là khung lớn bao trọn thành phần bên trong, như 国 (nước), 园 (vườn), 回 (trở về). Khi đứng riêng thường lớn hơn 口 trong cùng kiểu chữ; hình dáng cụ thể tùy font."
    },
    {
      "h": "口",
      "p": "kǒu",
      "meaning": "miệng",
      "use": "Bộ Khẩu, là ô miệng nhỏ, có thể đứng riêng hoặc nằm cạnh thành phần khác, như 吃 (ăn), 喝 (uống), 叫 (gọi). Đừng nhầm với khung bao ngoài của 囗."
    }
  ],
  "questions": [
    {
      "scene": "Nhận mặt bộ Vi, nghĩa bao quanh.",
      "answers": [
        "囗"
      ],
      "why": "囗 là bộ Vi: khung bao quanh thành phần bên trong, như 国 và 园. Khi đứng riêng thường lớn hơn 口, nhưng không dựa tuyệt đối vào kích thước."
    },
    {
      "scene": "Nhận mặt bộ Khẩu, nghĩa miệng.",
      "answers": [
        "口"
      ],
      "why": "口 là bộ Khẩu: ô miệng, như phần bên trái của 吃 và 喝. 囗 là khung bao ngoài."
    }
  ]
},
{
  "id": "shape-frames",
  "kind": "shape",
  "title": "Nhìn vào trong khung",
  "words": [
    {
      "h": "口",
      "p": "kǒu",
      "meaning": "miệng",
      "use": "Lòng khung trống."
    },
    {
      "h": "日",
      "p": "rì",
      "meaning": "ngày",
      "use": "Một ngang chia lòng khung thành hai ô."
    },
    {
      "h": "回",
      "p": "huí",
      "meaning": "trở về",
      "use": "Trong khung lớn có thêm một khung nhỏ khép kín."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ có một khung rỗng.",
      "answers": [
        "口"
      ],
      "why": "Lòng khung trống."
    },
    {
      "scene": "Chữ nào có đúng một ngang ở giữa khung?",
      "answers": [
        "日"
      ],
      "why": "Một ngang chia lòng khung thành hai ô."
    },
    {
      "scene": "Chữ nào có hai khung lồng nhau?",
      "answers": [
        "回"
      ],
      "why": "Trong khung lớn có thêm một khung nhỏ khép kín."
    }
  ]
},
{
  "id": "shape-tree",
  "kind": "shape",
  "title": "Gốc cây có thêm một ngang?",
  "words": [
    {
      "h": "木",
      "p": "mù",
      "meaning": "cây",
      "use": "Nét dọc đi xuống giữa hai nhánh xiên. Gần chân nét dọc không có vạch ngang."
    },
    {
      "h": "本",
      "p": "běn",
      "meaning": "quyển",
      "use": "Nhìn sát gốc 木 sẽ thấy thêm một ngang ngắn cắt nét dọc."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ chỉ cây khi phần gốc còn trống.",
      "answers": [
        "木"
      ],
      "why": "Nét dọc đi xuống giữa hai nhánh xiên. Gần chân nét dọc không có vạch ngang."
    },
    {
      "scene": "Trong 一本书 chữ nào có vạch ngắn đánh dấu gốc cây?",
      "answers": [
        "本"
      ],
      "why": "Nhìn sát gốc 木 sẽ thấy thêm một ngang ngắn cắt nét dọc."
    }
  ]
},
{
  "id": "shape-door",
  "kind": "shape",
  "title": "Bên trong cánh cửa",
  "words": [
    {
      "h": "问",
      "p": "wèn",
      "meaning": "hỏi",
      "use": "Bên trong 门 là 口 với lòng trống."
    },
    {
      "h": "间",
      "p": "jiān",
      "meaning": "gian",
      "use": "Bên trong 门 là 日 có một ngang giữa khung."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ có khung nhỏ rỗng bên trong 门.",
      "answers": [
        "问"
      ],
      "why": "Bên trong 门 là 口 với lòng trống."
    },
    {
      "scene": "Chữ nào có thêm một ngang trong khung nhỏ ở giữa cửa?",
      "answers": [
        "间"
      ],
      "why": "Bên trong 门 là 日 có một ngang giữa khung."
    }
  ]
},
{
  "id": "shape-trade",
  "kind": "shape",
  "title": "Nhìn phía trên 买",
  "words": [
    {
      "h": "买",
      "p": "mǎi",
      "meaning": "mua",
      "use": "Trên cùng là nét gập. Không có 十 ở phía trên."
    },
    {
      "h": "卖",
      "p": "mài",
      "meaning": "bán",
      "use": "Phía trên phần giống 买 có thêm 十."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ mua khi phần đầu chỉ có nét gập.",
      "answers": [
        "买"
      ],
      "why": "Trên cùng là nét gập. Không có 十 ở phía trên."
    },
    {
      "scene": "Đang viết chữ bán: cần chọn mặt chữ nào có 十 trên đầu?",
      "answers": [
        "卖"
      ],
      "why": "Phía trên phần giống 买 có thêm 十."
    }
  ]
},
{
  "id": "shape-child",
  "kind": "shape",
  "title": "Ngang giữa thân chữ",
  "words": [
    {
      "h": "了",
      "p": "le",
      "meaning": "rồi",
      "use": "Thân chữ cong xuống thành móc và không có ngang cắt giữa."
    },
    {
      "h": "子",
      "p": "zǐ",
      "meaning": "con",
      "use": "Thêm một ngang cắt giữa thân cong của 了."
    }
  ],
  "questions": [
    {
      "scene": "Chọn trợ từ có móc cong và phần thân trống.",
      "answers": [
        "了"
      ],
      "why": "Thân chữ cong xuống thành móc và không có ngang cắt giữa."
    },
    {
      "scene": "Chữ nào có nét ngang dài cắt qua thân?",
      "answers": [
        "子"
      ],
      "why": "Thêm một ngang cắt giữa thân cong của 了."
    }
  ]
},
{
  "id": "shape-legs",
  "kind": "shape",
  "title": "Hai chân chạm hay tách?",
  "words": [
    {
      "h": "人",
      "p": "rén",
      "meaning": "người",
      "use": "Hai nét gặp nhau ở phía trên rồi mở ra hai phía."
    },
    {
      "h": "八",
      "p": "bā",
      "meaning": "tám",
      "use": "Hai nét tách nhau ở đầu và mở rộng về dưới."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ nghĩa là người bằng cách nhìn điểm hai nét gặp nhau.",
      "answers": [
        "人"
      ],
      "why": "Hai nét gặp nhau ở phía trên rồi mở ra hai phía."
    },
    {
      "scene": "Chọn số tám: đầu hai nét có một khoảng hở.",
      "answers": [
        "八"
      ],
      "why": "Hai nét tách nhau ở đầu và mở rộng về dưới."
    }
  ]
},
{
  "id": "shape-sun-moon",
  "kind": "shape",
  "title": "Nhìn vào giữa 日, 月 và 白",
  "words": [
    {
      "h": "日",
      "p": "rì",
      "meaning": "mặt trời",
      "use": "Khung kín, bên trong có một ngang."
    },
    {
      "h": "月",
      "p": "yuè",
      "meaning": "mặt trăng",
      "use": "Bên trong có hai ngang, nét trái kéo xuống, nét phải kết thúc bằng móc."
    },
    {
      "h": "白",
      "p": "bái",
      "meaning": "trắng",
      "use": "Phía trên khung có một nét phẩy ngắn nhô ra."
    }
  ],
  "questions": [
    {
      "scene": "Chọn hình mặt trời",
      "answers": [
        "日"
      ],
      "why": "Khung kín, bên trong có một ngang."
    },
    {
      "scene": "Chọn mặt trăng",
      "answers": [
        "月"
      ],
      "why": "Bên trong có hai ngang, nét trái kéo xuống, nét phải kết thúc bằng móc."
    },
    {
      "scene": "Chữ nào có thêm nét phẩy trên đầu so với 日?",
      "answers": [
        "白"
      ],
      "why": "Phía trên khung có một nét phẩy ngắn nhô ra."
    }
  ]
},
{
  "id": "shape-milk-person",
  "kind": "shape",
  "title": "Cùng bên phải là 也",
  "words": [
    {
      "h": "他",
      "p": "tā",
      "meaning": "anh ấy",
      "use": "Bên trái là 亻, trông như một người đứng nghiêng."
    },
    {
      "h": "她",
      "p": "tā",
      "meaning": "cô ấy",
      "use": "Bên trái là 女 với hai nét giao nhau."
    },
    {
      "h": "也",
      "p": "yě",
      "meaning": "cũng",
      "use": "也 đứng riêng, không có phần nào ghép thêm bên trái."
    }
  ],
  "questions": [
    {
      "scene": "Chọn đại từ có bộ nhân đứng bên trái.",
      "answers": [
        "他"
      ],
      "why": "Bên trái là 亻, trông như một người đứng nghiêng."
    },
    {
      "scene": "Chọn đại từ có 女 ở bên trái.",
      "answers": [
        "她"
      ],
      "why": "Bên trái là 女 với hai nét giao nhau."
    },
    {
      "scene": "Bỏ phần bên trái của cả hai đại từ sẽ còn chữ nào?",
      "answers": [
        "也"
      ],
      "why": "也 đứng riêng, không có phần nào ghép thêm bên trái."
    }
  ]
},
{
  "id": "shape-hand-find",
  "kind": "shape",
  "title": "Nhìn bên trái 我 và 找",
  "words": [
    {
      "h": "我",
      "p": "wǒ",
      "meaning": "tôi",
      "use": "Ngang bên trái nối sang phần phải, đầu trái có một nét phẩy ngắn."
    },
    {
      "h": "找",
      "p": "zhǎo",
      "meaning": "tìm",
      "use": "Bộ tay 扌 đứng riêng bên trái, tách khỏi 戈 bên phải."
    }
  ],
  "questions": [
    {
      "scene": "Chữ nào có nét phẩy ngắn trên đầu bên trái?",
      "answers": [
        "我"
      ],
      "why": "Ngang bên trái nối sang phần phải, đầu trái có một nét phẩy ngắn."
    },
    {
      "scene": "Chọn chữ có bộ tay đứng riêng bên trái.",
      "answers": [
        "找"
      ],
      "why": "Bộ tay 扌 đứng riêng bên trái, tách khỏi 戈 bên phải."
    }
  ]
},
{
  "id": "shape-east-car",
  "kind": "shape",
  "title": "Nhìn chân chữ xe và chữ đông",
  "words": [
    {
      "h": "车",
      "p": "chē",
      "meaning": "xe",
      "use": "Ở dưới, một ngang dài cắt qua nét dọc."
    },
    {
      "h": "东",
      "p": "dōng",
      "meaning": "đông",
      "use": "Hai nét nhỏ tách sang hai bên nét dọc ở dưới."
    }
  ],
  "questions": [
    {
      "scene": "Chữ nào có ngang dài cắt trục dọc ở nửa dưới?",
      "answers": [
        "车"
      ],
      "why": "Ở dưới, một ngang dài cắt qua nét dọc."
    },
    {
      "scene": "Chữ nào có hai nét nhỏ xòe ở hai bên phía dưới?",
      "answers": [
        "东"
      ],
      "why": "Hai nét nhỏ tách sang hai bên nét dọc ở dưới."
    }
  ]
},
{
  "id": "shape-small-few",
  "kind": "shape",
  "title": "Thêm nét phẩy bên dưới",
  "words": [
    {
      "h": "小",
      "p": "xiǎo",
      "meaning": "nhỏ",
      "use": "Giữa chữ là nét dọc móc, hai bên có hai nét nhỏ."
    },
    {
      "h": "少",
      "p": "shǎo",
      "meaning": "ít",
      "use": "Dưới phần giống 小 có nét phẩy dài đi về trái."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ nhỏ với nét móc giữa và hai nét nhỏ hai bên.",
      "answers": [
        "小"
      ],
      "why": "Giữa chữ là nét dọc móc, hai bên có hai nét nhỏ."
    },
    {
      "scene": "Chữ nào có nét phẩy dài ở đáy?",
      "answers": [
        "少"
      ],
      "why": "Dưới phần giống 小 có nét phẩy dài đi về trái."
    }
  ]
},
{
  "id": "shape-king-life",
  "kind": "shape",
  "title": "Đếm nét ngang rồi nhìn góc trái",
  "words": [
    {
      "h": "王",
      "p": "wáng",
      "meaning": "họ Vương",
      "use": "Ba ngang nối bởi một dọc, góc trên trái không có nét xiên."
    },
    {
      "h": "生",
      "p": "shēng",
      "meaning": "sinh",
      "use": "Trên ba ngang có thêm nét phẩy ở góc trái."
    }
  ],
  "questions": [
    {
      "scene": "Chữ nào gồm ba ngang và một dọc, chỉ vậy thôi?",
      "answers": [
        "王"
      ],
      "why": "Ba ngang nối bởi một dọc, góc trên trái không có nét xiên."
    },
    {
      "scene": "Chữ nào có thêm nét phẩy ở góc trái trên?",
      "answers": [
        "生"
      ],
      "why": "Trên ba ngang có thêm nét phẩy ở góc trái."
    }
  ]
},
{
  "id": "shape-ten-thousand",
  "kind": "shape",
  "title": "Nhìn đầu nét trên cùng",
  "words": [
    {
      "h": "十",
      "p": "shí",
      "meaning": "mười",
      "use": "Chỉ một nét ngang cắt qua một nét dọc."
    },
    {
      "h": "千",
      "p": "qiān",
      "meaning": "nghìn",
      "use": "Phía trên dấu thập còn một nét phẩy gần ngang."
    }
  ],
  "questions": [
    {
      "scene": "Chọn số mười bằng cách tìm một dấu thập.",
      "answers": [
        "十"
      ],
      "why": "Chỉ một nét ngang cắt qua một nét dọc."
    },
    {
      "scene": "Chọn số nghìn bằng cách nhìn nét trên cùng.",
      "answers": [
        "千"
      ],
      "why": "Phía trên dấu thập còn một nét phẩy gần ngang."
    }
  ]
},
{
  "id": "shape-day-bolt",
  "kind": "shape",
  "title": "Nét dọc xuyên qua khung",
  "words": [
    {
      "h": "中",
      "p": "zhōng",
      "meaning": "giữa",
      "use": "Một dọc thẳng xuyên qua khung trống."
    },
    {
      "h": "电",
      "p": "diàn",
      "meaning": "điện",
      "use": "Khung có ngang bên trong, nét dọc đi xuống rồi uốn móc sang phải."
    }
  ],
  "questions": [
    {
      "scene": "Chọn khung trống có một nét dọc xuyên qua giữa.",
      "answers": [
        "中"
      ],
      "why": "Một dọc thẳng xuyên qua khung trống."
    },
    {
      "scene": "Chữ nào có đuôi móc sang phải dưới khung?",
      "answers": [
        "电"
      ],
      "why": "Khung có ngang bên trong, nét dọc đi xuống rồi uốn móc sang phải."
    }
  ]
},
{
  "id": "shape-guest-each",
  "kind": "shape",
  "title": "Hai mái nhà, hai phần dưới",
  "words": [
    {
      "h": "客",
      "p": "kè",
      "meaning": "khách",
      "use": "Dưới mái 宀 là 各, có một ô vuông ở đáy."
    },
    {
      "h": "字",
      "p": "zì",
      "meaning": "chữ",
      "use": "Dưới mái 宀 là 子, có một ngang cắt qua thân cong."
    },
    {
      "h": "安",
      "p": "ān",
      "meaning": "yên",
      "use": "Dưới mái 宀 là 女 với hai chân giao nhau."
    }
  ],
  "questions": [
    {
      "scene": "Dưới mái nhà, chữ nào kết thúc bằng một ô vuông?",
      "answers": [
        "客"
      ],
      "why": "Dưới mái 宀 là 各, có một ô vuông ở đáy."
    },
    {
      "scene": "Chọn chữ có 子 dưới mái.",
      "answers": [
        "字"
      ],
      "why": "Dưới mái 宀 là 子, có một ngang cắt qua thân cong."
    },
    {
      "scene": "Chọn chữ có 女 dưới mái.",
      "answers": [
        "安"
      ],
      "why": "Dưới mái 宀 là 女 với hai chân giao nhau."
    }
  ]
},
{
  "id": "shape-soil-work",
  "kind": "shape",
  "title": "Nhìn vị trí hai ngang",
  "words": [
    {
      "h": "工",
      "p": "gōng",
      "meaning": "công, việc",
      "use": "Dọc chỉ nối hai ngang, dừng ở ngang trên."
    },
    {
      "h": "士",
      "p": "shì",
      "meaning": "sĩ",
      "use": "Nét dọc nhô khỏi ngang trên. Ngang trên dài hơn ngang dưới."
    }
  ],
  "questions": [
    {
      "scene": "Chữ nào giống hai thanh ngang nối bằng một trụ ở giữa?",
      "answers": [
        "工"
      ],
      "why": "Dọc chỉ nối hai ngang, dừng ở ngang trên."
    },
    {
      "scene": "Chữ nào có trục nhô lên và ngang trên dài hơn ngang đáy?",
      "answers": [
        "士"
      ],
      "why": "Nét dọc nhô khỏi ngang trên. Ngang trên dài hơn ngang dưới."
    }
  ]
},
{
  "id": "shape-rice-come",
  "kind": "shape",
  "title": "Hai nét nhỏ nằm ở đâu?",
  "words": [
    {
      "h": "米",
      "p": "mǐ",
      "meaning": "gạo",
      "use": "Hai nét nhỏ ở trên ngang giữa, dưới ngang là hai chân xòe."
    },
    {
      "h": "来",
      "p": "lái",
      "meaning": "đến",
      "use": "Trên hai nét nhỏ còn một ngang, bên dưới vẫn có hai chân xòe."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ gạo có hai nét nhỏ trên đầu, không có ngang che phía trên.",
      "answers": [
        "米"
      ],
      "why": "Hai nét nhỏ ở trên ngang giữa, dưới ngang là hai chân xòe."
    },
    {
      "scene": "Chữ nào có thêm ngang phía trên hai nét nhỏ?",
      "answers": [
        "来"
      ],
      "why": "Trên hai nét nhỏ còn một ngang, bên dưới vẫn có hai chân xòe."
    }
  ]
},
{
  "id": "shape-nose-eye",
  "kind": "shape",
  "title": "Cùng có 日 ở trên",
  "words": [
    {
      "h": "早",
      "p": "zǎo",
      "meaning": "sớm",
      "use": "日 nằm trên 十, dưới khung là một nét dọc cắt ngang."
    },
    {
      "h": "星",
      "p": "xīng",
      "meaning": "sao",
      "use": "日 nằm trên 生, phần dưới có nét phẩy và nhiều ngang."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ có dấu thập ngay dưới 日.",
      "answers": [
        "早"
      ],
      "why": "日 nằm trên 十, dưới khung là một nét dọc cắt ngang."
    },
    {
      "scene": "Chữ nào giấu chữ 生 ngay dưới 日?",
      "answers": [
        "星"
      ],
      "why": "日 nằm trên 生, phần dưới có nét phẩy và nhiều ngang."
    }
  ]
},
{
  "id": "shape-direction",
  "kind": "shape",
  "title": "Ngang dài ở đỉnh hay đáy?",
  "words": [
    {
      "h": "上",
      "p": "shàng",
      "meaning": "trên",
      "use": "Ngang dài làm đáy, phần ngắn nằm phía trên."
    },
    {
      "h": "下",
      "p": "xià",
      "meaning": "dưới",
      "use": "Ngang dài nằm trên cùng, nét dọc và chấm nằm dưới."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ đứng trên một ngang dài ở đáy.",
      "answers": [
        "上"
      ],
      "why": "Ngang dài làm đáy, phần ngắn nằm phía trên."
    },
    {
      "scene": "Chọn chữ có ngang dài ở trên cùng.",
      "answers": [
        "下"
      ],
      "why": "Ngang dài nằm trên cùng, nét dọc và chấm nằm dưới."
    }
  ]
},
{
  "id": "shape-person-fire",
  "kind": "shape",
  "title": "Tìm hai nét nhỏ của lửa",
  "words": [
    {
      "h": "人",
      "p": "rén",
      "meaning": "người",
      "use": "Hai chân mở xuống, phía trên không có hai nét nhỏ hai bên."
    },
    {
      "h": "火",
      "p": "huǒ",
      "meaning": "lửa",
      "use": "Hai bên phần trên có thêm hai nét nhỏ như hai tia lửa."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ người với hai nét gặp nhau rồi mở xuống.",
      "answers": [
        "人"
      ],
      "why": "Hai chân mở xuống, phía trên không có hai nét nhỏ hai bên."
    },
    {
      "scene": "Chữ nào có thêm hai nét nhỏ hai bên phía trên?",
      "answers": [
        "火"
      ],
      "why": "Hai bên phần trên có thêm hai nét nhỏ như hai tia lửa."
    }
  ]
},
{
  "id": "shape-door-mouth",
  "kind": "shape",
  "title": "Nhìn sang bên trái 马",
  "words": [
    {
      "h": "吗",
      "p": "ma",
      "meaning": "trợ từ hỏi",
      "use": "Bên trái 马 là 口, một khung vuông trống."
    },
    {
      "h": "妈",
      "p": "mā",
      "meaning": "mẹ",
      "use": "Bên trái 马 là 女 với các nét giao nhau."
    }
  ],
  "questions": [
    {
      "scene": "Chọn trợ từ hỏi có ô vuông bên trái.",
      "answers": [
        "吗"
      ],
      "why": "Bên trái 马 là 口, một khung vuông trống."
    },
    {
      "scene": "Chọn chữ mẹ có 女 bên trái.",
      "answers": [
        "妈"
      ],
      "why": "Bên trái 马 là 女 với các nét giao nhau."
    }
  ]
},
{
  "id": "shape-earth-scholar-life",
  "kind": "shape",
  "title": "Nhìn ngang đáy, rồi nhìn góc trên trái",
  "words": [
    {
      "h": "土",
      "p": "tǔ",
      "meaning": "đất",
      "use": "Có hai nét ngang. Ngang dưới dài hơn ngang trên, như một mặt đất rộng."
    },
    {
      "h": "士",
      "p": "shì",
      "meaning": "sĩ",
      "use": "Cũng có hai nét ngang, nhưng ngang trên dài hơn ngang dưới."
    },
    {
      "h": "生",
      "p": "shēng",
      "meaning": "sinh",
      "use": "Có ba nét ngang và một nét phẩy ở góc trên trái. Nét phẩy này giúp nhận ra 生 trong 学生."
    }
  ],
  "questions": [
    {
      "scene": "Chọn chữ đất. Cả chữ có hai nét ngang, nét dài hơn nằm ở đáy.",
      "answers": [
        "土"
      ],
      "why": "土 có ngang đáy dài. Đổi ngang dài lên trên thì hình sẽ giống 士."
    },
    {
      "scene": "Trong 女士 (quý bà), chữ thứ hai có hai nét ngang. Chữ nào có ngang trên dài hơn?",
      "answers": [
        "士"
      ],
      "why": "Nhìn hai đầu của ngang trên: chúng vươn xa hơn ngang đáy trong 士."
    },
    {
      "scene": "Chọn chữ sinh. Tìm nét phẩy nhỏ ở góc trên trái rồi đếm ba nét ngang.",
      "answers": [
        "生"
      ],
      "why": "生 có một nét phẩy và ba ngang. 土 và 士 mỗi chữ chỉ có hai ngang."
    }
  ]
},
{
  "id": "shape-again-script-woman",
  "kind": "shape",
  "title": "Hựu, Văn hay Nữ?",
  "words": [
    {
      "h": "又",
      "p": "yòu",
      "meaning": "lại; bộ Hựu (tay phải)",
      "use": "Chỉ có hai nét: nét ngang gập thành phẩy, rồi nét mác. Không có chấm trên đầu hay nét ngang riêng xuyên qua thân chữ."
    },
    {
      "h": "文",
      "p": "wén",
      "meaning": "chữ viết; văn",
      "use": "Có bốn nét: chấm trên đầu, ngang bên dưới, rồi hai nét phẩy và mác giao nhau. Nhìn chấm và ngang trên để phân biệt với 又."
    },
    {
      "h": "女",
      "p": "nǚ",
      "meaning": "nữ giới; phụ nữ",
      "use": "Có ba nét: phẩy gập, phẩy và ngang. Nét ngang dài cắt qua thân chữ; không có chấm trên đầu như 文, cũng không chỉ có hai nét như 又."
    }
  ],
  "questions": [
    {
      "scene": "Chọn bộ Hựu.",
      "answers": [
        "又"
      ],
      "why": "又 có hai nét, ngang gập phẩy và mác; không có chấm trên như 文 hay ngang riêng cắt thân như 女."
    },
    {
      "scene": "Chọn chữ Văn.",
      "answers": [
        "文"
      ],
      "why": "文 có chấm và ngang ở trên, hai nét chéo giao nhau phía dưới. Đây là chữ có bốn nét trong nhóm."
    },
    {
      "scene": "Chọn bộ Nữ.",
      "answers": [
        "女"
      ],
      "why": "女 có ba nét; ngang dài đi qua thân chữ. Không có chấm trên đầu như 文."
    }
  ]
},
{
  "id": "shape-table-legs",
  "kind": "shape",
  "title": "Nhìn hai nét ở phía trên",
  "words": [
    {
      "h": "几",
      "p": "jī",
      "meaning": "bàn thấp",
      "use": "Một nét ngang nối hai chân ở phía trên. Chân phải uốn thành móc."
    },
    {
      "h": "儿",
      "p": "ér",
      "meaning": "con",
      "use": "Hai nét rời nhau ở đầu. Nét bên phải đi xuống rồi cong thành móc."
    }
  ],
  "questions": [
    {
      "scene": "Hai chân nối ở trên",
      "answers": [
        "几"
      ],
      "why": "几 có một ngang nối hai chân ở trên."
    },
    {
      "scene": "Hai đầu nét rời nhau",
      "answers": [
        "儿"
      ],
      "why": "儿 để hở ở phía trên, giữa hai đầu nét."
    }
  ]
}
];
