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
}
];
