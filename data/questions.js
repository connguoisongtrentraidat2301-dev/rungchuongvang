/**
 * Bộ câu hỏi Rung Chuông Vàng 22/12 — Tổng hợp từ:
 * 1. Google Sheet: "Câu hỏi 2212" (30 câu)
 * 2. File Word 1: "CÂU HỎI RUNG CHUÔNG VÀNG CHÀO MỪNG 22/12" (đã bổ sung đầy đủ đáp án)
 * 3. File Word 2: "Câu hỏi về ngày 22-12 & Bộ Rung chuông vàng" (chuyển 100% sang dạng điền trả lời)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QUIZ_DATA = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const PACKS = [
    {
      id: 'all',
      name: 'Tổng hợp đầy đủ (Đã lọc trùng)',
      shortName: 'Tổng hợp',
      description: 'Toàn bộ câu hỏi độc nhất từ Google Sheet và cả 2 file Word, đã bổ sung đáp án còn thiếu và chuyển 100% sang điền đáp án.',
      badge: 'Khuyên dùng'
    },
    {
      id: 'sheet',
      name: 'Bộ Google Sheet — Câu hỏi 2212',
      shortName: 'Google Sheet',
      description: 'Đúng trọn bộ 30 câu hỏi theo bảng tính Google Sheet "Câu hỏi 2212".',
      badge: '30 câu'
    },
    {
      id: 'word1',
      name: 'File Word 1 — Rung Chuông Vàng 22/12',
      shortName: 'Word 1',
      description: 'Toàn bộ câu hỏi chữ trong File Word 1 (đã tự động bổ sung đầy đủ 100% đáp án còn trống).',
      badge: 'Đã bổ sung ĐA'
    },
    {
      id: 'word2',
      name: 'File Word 2 — Bộ đề 22/12 & Chân dung Anh hùng',
      shortName: 'Word 2',
      description: 'Trắc nghiệm 22/12, 6 mảnh ghép Chân dung Đại tướng và 30 câu Rung chuông vàng chuyển hoàn toàn sang dạng tự điền.',
      badge: 'Điền trả lời'
    }
  ];

  // Các mục chỉ có nhạc/hình đính kèm (không có tên bài hát/ảnh trong File Word 1)
  const MEDIA_NOTES = [
    { ref: 'Word 1 • Câu 11', raw: 'Cho HS nghe bài (Phát nhạc)', note: 'Chưa có file nhạc hoặc tên bài hát trong file gốc.' },
    { ref: 'Word 1 • C14', raw: 'Mời các em nghe nhạc (Phát nhạc)', note: 'Chưa có file nhạc hoặc tên bài hát trong file gốc.' },
    { ref: 'Word 1 • C15', raw: 'Đây là ai?', note: 'Thiếu hình ảnh minh họa trong file Word 1 (bản Google Sheet Câu 9 đã bổ sung mô tả chữ: Tô Vĩnh Diện).' },
    { ref: 'Word 1 • Câu 24', raw: 'Mời các em nghe ca khúc sau (Phát nhạc). Hãy cho biết tên của bài hát là gì?', note: 'Chưa có file nhạc hoặc tên bài hát trong file gốc.' },
    { ref: 'Word 1 • Câu 30', raw: 'Mời các em hãy lắng nghe ca khúc sau (Phát bài hát). Hãy cho biết tên bài hát là gì?', note: 'Chưa có file nhạc hoặc tên bài hát trong file gốc.' }
  ];

  const QUESTIONS = [
    // ================= GOOGLE SHEET (1–30) & OVERLAPS =================
    {
      id: 'q01',
      packs: ['all', 'sheet', 'word1'],
      order: { sheet: 1, word1: 1 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 1' },
        { pack: 'word1', label: 'Word 1 • C1', addedAnswer: true }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Em hãy cho biết Quân đội nhân dân Việt Nam thành lập vào ngày, tháng, năm nào?',
      inputHint: 'Ghi đủ ngày/tháng/năm (vd: 22/12/1944, 22-12-1944 hoặc ngày 22 tháng 12 năm 1944)',
      displayAnswer: 'Ngày 22/12/1944',
      explanation: 'Ngày 22/12/1944, Đội Việt Nam Tuyên truyền Giải phóng quân — tiền thân của Quân đội nhân dân Việt Nam — chính thức được thành lập tại khu rừng Trần Hưng Đạo (Cao Bằng).',
      grading: { type: 'date', day: 22, month: 12, year: 1944 }
    },
    {
      id: 'q02',
      packs: ['all', 'sheet', 'word1'],
      order: { sheet: 2, word1: 2 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 2' },
        { pack: 'word1', label: 'Word 1 • C2', addedAnswer: true }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Ai là vị Đại tướng đầu tiên của Quân đội nhân dân Việt Nam?',
      inputHint: 'Ghi họ tên (có hoặc không cần chức danh Đại tướng)',
      displayAnswer: 'Đại tướng Võ Nguyên Giáp',
      explanation: 'Đồng chí Võ Nguyên Giáp được Chủ tịch Hồ Chí Minh ký sắc lệnh phong quân hàm Đại tướng đầu tiên của Quân đội nhân dân Việt Nam ngày 20/1/1948.',
      grading: { type: 'person', answers: ['Võ Nguyên Giáp'] }
    },
    {
      id: 'q03',
      packs: ['all', 'sheet', 'word1', 'word2'],
      order: { sheet: 3, word1: 3, word2: 14 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 3' },
        { pack: 'word1', label: 'Word 1 • C3', addedAnswer: true },
        { pack: 'word2', label: 'Word 2 • P3 Câu 6' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Anh hùng Lực lượng vũ trang nhân dân nào trong cuộc kháng chiến chống Pháp đã lấy thân mình lấp lỗ châu mai?',
      inputHint: 'Ghi họ tên người anh hùng',
      displayAnswer: 'Phan Đình Giót',
      explanation: 'Trong trận đánh cứ điểm Him Lam mở màn Chiến dịch Điện Biên Phủ (13/3/1954), Anh hùng Phan Đình Giót đã dũng cảm lấy thân mình lấp lỗ châu mai cho đồng đội xung phong.',
      grading: { type: 'person', answers: ['Phan Đình Giót'] }
    },
    {
      id: 'q04',
      packs: ['sheet', 'word2'],
      order: { sheet: 4, word2: 10 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 4' },
        { pack: 'word2', label: 'Word 2 • P3 Câu 1' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Đội Việt Nam Tuyên truyền giải phóng quân (tiền thân của Quân đội nhân dân Việt Nam) ra đời vào ngày, tháng, năm nào?',
      inputHint: 'Ghi đủ ngày/tháng/năm (vd: 22/12/1944 hoặc 22-12-1944)',
      displayAnswer: 'Ngày 22/12/1944',
      explanation: 'Thực hiện chỉ thị của Chủ tịch Hồ Chí Minh, Đội Việt Nam Tuyên truyền Giải phóng quân được thành lập ngày 22/12/1944.',
      grading: { type: 'date', day: 22, month: 12, year: 1944 }
    },
    {
      id: 'q05',
      packs: ['all', 'sheet', 'word1', 'word2'],
      order: { sheet: 5, word1: 7, word2: 4 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 5' },
        { pack: 'word1', label: 'Word 1 • C7', addedAnswer: true },
        { pack: 'word2', label: 'Word 2 • P1 Câu 5' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Ngày đầu thành lập, Đội Việt Nam Tuyên truyền giải phóng quân (tiền thân của QĐND Việt Nam) có bao nhiêu chiến sĩ?',
      inputHint: 'Nhập số lượng chiến sĩ (vd: 34 hoặc 34 chiến sĩ)',
      displayAnswer: '34 chiến sĩ',
      explanation: 'Khi mới thành lập ngày 22/12/1944, Đội gồm 34 chiến sĩ (31 nam, 3 nữ), biên chế thành 3 tiểu đội với 34 khẩu súng các loại.',
      grading: { type: 'number', value: 34, unitWords: ['chiến sĩ', 'chiến sỹ', 'người', 'đồng chí', 'anh em'] }
    },
    {
      id: 'q06',
      packs: ['all', 'sheet', 'word1'],
      order: { sheet: 6, word1: 8 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 6' },
        { pack: 'word1', label: 'Word 1 • C8', addedAnswer: true }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: '“Hãy nhằm thẳng quân thù mà bắn!” — Câu nói bất hủ này của người anh hùng nào?',
      inputHint: 'Ghi họ tên người anh hùng',
      displayAnswer: 'Nguyễn Viết Xuân',
      explanation: 'Chính trị viên Đại đội pháo cao xạ Nguyễn Viết Xuân đã hô vang khẩu lệnh “Nhằm thẳng quân thù mà bắn!” trong trận chiến đấu bảo vệ cầu Hàm Rồng / miền Tây Quảng Bình ngày 18/11/1964.',
      grading: { type: 'person', answers: ['Nguyễn Viết Xuân'] }
    },
    {
      id: 'q07',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 7, word2: 3 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 7' },
        { pack: 'word2', label: 'Word 2 • P1 Câu 4 & P3 Câu 8' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Ngày 22/12 được chọn làm Ngày hội Quốc phòng toàn dân từ năm nào?',
      inputHint: 'Nhập năm (vd: 1989 hoặc năm 1989)',
      displayAnswer: 'Năm 1989',
      explanation: 'Ngày 17/10/1989, Ban Bí thư Trung ương Đảng khóa VI ra Chỉ thị số 381 quyết định lấy ngày 22/12 hàng năm làm Ngày hội Quốc phòng toàn dân, bắt đầu từ năm 1989.',
      grading: { type: 'year', year: 1989 }
    },
    {
      id: 'q08',
      packs: ['all', 'sheet', 'word1'],
      order: { sheet: 8, word1: 11 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 8' },
        { pack: 'word1', label: 'Word 1 • Câu 13', addedAnswer: true }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Anh hùng Lực lượng vũ trang nào trong cuộc kháng chiến chống Pháp đã lấy vai làm giá súng?',
      inputHint: 'Ghi họ tên người anh hùng',
      displayAnswer: 'Bế Văn Đàn',
      explanation: 'Trong trận chiến đấu tại Mường Pồn (Lai Châu, 12/1953), Anh hùng Bế Văn Đàn đã không ngần ngại chạy lại đặt hai chân súng trung liên lên vai mình làm giá súng để đồng đội Chu Văn Pù tiêu diệt địch.',
      grading: { type: 'person', answers: ['Bế Văn Đàn'] }
    },
    {
      id: 'q09',
      packs: ['all', 'sheet'],
      order: { sheet: 9 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 9' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Đây là ai? Khi kéo pháo ra khỏi trận địa Điện Biên Phủ đầu năm 1954, nửa chừng dây tời bị đứt, pháo lao nhanh xuống dốc, anh lấy thân mình chèn vào bánh pháo, nhờ đó đơn vị kịp ghìm giữ pháo dừng lại. Anh đã anh dũng hi sinh sau hành động dũng cảm phi thường này.',
      inputHint: 'Ghi họ tên người anh hùng',
      displayAnswer: 'Tô Vĩnh Diện',
      explanation: 'Anh hùng Tô Vĩnh Diện (1924–1954), khẩu đội trưởng pháo cao xạ 37mm, đã lấy thân mình chèn bánh pháo tại dốc Chuối trong Chiến dịch Điện Biên Phủ ngày 1/2/1954.',
      grading: { type: 'person', answers: ['Tô Vĩnh Diện'] }
    },
    {
      id: 'q10',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 10, word2: 19 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 10' },
        { pack: 'word2', label: 'Word 2 • P3 Câu 13' }
      ],
      category: 'Quân đội hiện đại',
      prompt: 'Bộ trưởng Bộ Quốc phòng của Quân đội nhân dân Việt Nam hiện nay là ai?',
      inputHint: 'Ghi họ tên (có hoặc không cần chức danh Đại tướng)',
      displayAnswer: 'Đại tướng Phan Văn Giang',
      explanation: 'Đại tướng Phan Văn Giang giữ chức Bộ trưởng Bộ Quốc phòng nước Cộng hòa xã hội chủ nghĩa Việt Nam từ tháng 4/2021.',
      grading: { type: 'person', answers: ['Phan Văn Giang'] }
    },
    {
      id: 'q11',
      packs: ['all', 'sheet'],
      order: { sheet: 11 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 11' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Ai là người đã làm ngọn đuốc sống lao vào kho xăng, đạn của thực dân Pháp ở giữa Sài Gòn?',
      inputHint: 'Ghi họ tên người anh hùng thiếu niên',
      displayAnswer: 'Lê Văn Tám',
      explanation: 'Hình tượng anh hùng thiếu niên Lê Văn Tám tẩm xăng đốt kho đạn Thị Nghè (Sài Gòn) trở thành biểu tượng bất khuất trong những ngày đầu Nam Bộ kháng chiến.',
      grading: { type: 'person', answers: ['Lê Văn Tám'] }
    },
    {
      id: 'q12',
      packs: ['all', 'sheet'],
      order: { sheet: 12 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 12' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Trong số những anh hùng nổi tiếng, ai đã nói câu: “Thà hy sinh, quyết bảo vệ pháo”?',
      inputHint: 'Ghi họ tên người anh hùng',
      displayAnswer: 'Tô Vĩnh Diện',
      explanation: 'Trước tình thế hiểm nghèo khi dây tời kéo pháo bị đứt trên dốc Chuối (Điện Biên Phủ), Tô Vĩnh Diện đã hô vang “Thà hy sinh, quyết bảo vệ pháo!” rồi lao vào chèn bánh pháo.',
      grading: { type: 'person', answers: ['Tô Vĩnh Diện'] }
    },
    {
      id: 'q13',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 13, word2: 23 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 13' },
        { pack: 'word2', label: 'Word 2 • P3 Câu 17' }
      ],
      category: 'Quân đội hiện đại',
      prompt: 'Cơ quan ngôn luận chính thức của Quân đội nhân dân Việt Nam là tờ báo nào?',
      inputHint: 'Ghi tên tờ báo (chấp nhận viết tắt Báo QĐND)',
      displayAnswer: 'Báo Quân đội nhân dân',
      explanation: 'Báo Quân đội nhân dân ra số đầu tiên ngày 20/10/1950 tại thôn Khau Diều, xã Định Biên, huyện Định Hóa, tỉnh Thái Nguyên — là cơ quan của Quân ủy Trung ương và Bộ Quốc phòng.',
      grading: {
        type: 'text',
        answers: ['Báo Quân đội nhân dân', 'Quân đội nhân dân', 'Báo QĐND', 'QĐND']
      }
    },
    {
      id: 'q14',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 14, word2: 29 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 14' },
        { pack: 'word2', label: 'Word 2 • P3 Câu 25' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Người duy nhất nắm giữ chức “Tổng tư lệnh các lực lượng vũ trang” trong lịch sử nước ta là ai?',
      inputHint: 'Ghi họ tên',
      displayAnswer: 'Đại tướng Võ Nguyên Giáp',
      explanation: 'Đại tướng Võ Nguyên Giáp là vị Tổng Tư lệnh duy nhất của Quân đội nhân dân Việt Nam và các lực lượng vũ trang nhân dân Việt Nam.',
      grading: { type: 'person', answers: ['Võ Nguyên Giáp'] }
    },
    {
      id: 'q15',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 15, word2: 11 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 15' },
        { pack: 'word2', label: 'Word 2 • P3 Câu 2' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Đội Việt Nam Tuyên truyền giải phóng quân khi thành lập gồm có bao nhiêu chiến sĩ và do ai chỉ huy?',
      inputHint: 'Điền đủ 2 ý: số lượng chiến sĩ và người chỉ huy (vd: 34 chiến sĩ, Võ Nguyên Giáp)',
      displayAnswer: '34 chiến sĩ, do Đại tướng Võ Nguyên Giáp chỉ huy',
      explanation: 'Đội Việt Nam Tuyên truyền Giải phóng quân ban đầu có 34 chiến sĩ, do đồng chí Võ Nguyên Giáp trực tiếp chỉ huy (Hoàng Sâm làm Đội trưởng, Xích Thắng làm Chính trị viên).',
      grading: {
        type: 'compound',
        parts: [
          { label: 'Số chiến sĩ (34)', rule: { type: 'number', value: 34, unitWords: ['chiến sĩ', 'chiến sỹ', 'người', 'đồng chí'] } },
          { label: 'Người chỉ huy (Võ Nguyên Giáp)', rule: { type: 'person', answers: ['Võ Nguyên Giáp'] } }
        ]
      }
    },
    {
      id: 'q16',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 16, word2: 13 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 16' },
        { pack: 'word2', label: 'Word 2 • P3 Câu 5' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Ngày giải phóng miền Nam, thống nhất đất nước là ngày, tháng, năm nào?',
      inputHint: 'Ghi đủ ngày/tháng/năm (vd: 30/4/1975 hoặc 30-04-1975)',
      displayAnswer: 'Ngày 30/4/1975',
      explanation: '11 giờ 30 phút ngày 30/4/1975, lá cờ giải phóng tung bay trên nóc Dinh Độc Lập, đánh dấu thắng lợi hoàn toàn của Chiến dịch Hồ Chí Minh, giải phóng miền Nam, thống nhất đất nước.',
      grading: { type: 'date', day: 30, month: 4, year: 1975 }
    },
    {
      id: 'q17',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 17, word2: 20 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 17' },
        { pack: 'word2', label: 'Word 2 • P3 Câu 14' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Tên gọi khác của ngày thành lập Quân đội nhân dân Việt Nam (22/12) là gì?',
      inputHint: 'Ghi tên gọi của ngày lễ này',
      displayAnswer: 'Ngày hội Quốc phòng toàn dân',
      explanation: 'Từ năm 1989, ngày 22/12 hằng năm vừa là Ngày thành lập Quân đội nhân dân Việt Nam vừa là Ngày hội Quốc phòng toàn dân.',
      grading: {
        type: 'text',
        answers: ['Ngày hội Quốc phòng toàn dân', 'Ngày Quốc phòng toàn dân', 'Quốc phòng toàn dân']
      }
    },
    {
      id: 'q18',
      packs: ['all', 'sheet', 'word1', 'word2'],
      order: { sheet: 18, word1: 12, word2: 24 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 18' },
        { pack: 'word1', label: 'Word 1 • Phụ Câu 1', addedAnswer: true },
        { pack: 'word2', label: 'Word 2 • P3 Câu 18' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Tên gọi “Quân đội nhân dân Việt Nam” là do ai đặt?',
      inputHint: 'Ghi tên vị lãnh tụ (vd: Chủ tịch Hồ Chí Minh hoặc Bác Hồ)',
      displayAnswer: 'Chủ tịch Hồ Chí Minh (Bác Hồ)',
      explanation: 'Tên gọi “Quân đội nhân dân” do Chủ tịch Hồ Chí Minh đặt với ý nghĩa sâu sắc: “từ nhân dân mà ra, vì nhân dân mà chiến đấu”.',
      grading: {
        type: 'person',
        answers: ['Hồ Chí Minh', 'Bác Hồ', 'Nguyễn Ái Quốc', 'Nguyễn Tất Thành']
      }
    },
    {
      id: 'q19',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 19, word2: 12 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 19' },
        { pack: 'word2', label: 'Word 2 • P3 Câu 3' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Vị Tổng tư lệnh trực tiếp chỉ huy Chiến dịch Điện Biên Phủ là ai?',
      inputHint: 'Ghi họ tên',
      displayAnswer: 'Đại tướng Võ Nguyên Giáp',
      explanation: 'Đại tướng Võ Nguyên Giáp là Chỉ huy trưởng kiêm Bí thư Đảng ủy Mặt trận Điện Biên Phủ, người đã đưa ra quyết định lịch sử chuyển từ “đánh nhanh, thắng nhanh” sang “đánh chắc, tiến chắc”.',
      grading: { type: 'person', answers: ['Võ Nguyên Giáp'] }
    },
    {
      id: 'q20',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 20, word2: 6 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 20' },
        { pack: 'word2', label: 'Word 2 • P1 Câu 7 & P3 Câu 10' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Tại khu rừng nào đã diễn ra lễ tuyên thệ thành lập Đội Việt Nam Tuyên truyền Giải phóng quân?',
      inputHint: 'Ghi tên khu rừng',
      displayAnswer: 'Khu rừng Trần Hưng Đạo',
      explanation: 'Lễ thành lập Đội Việt Nam Tuyên truyền Giải phóng quân diễn ra chiều ngày 22/12/1944 tại khu rừng nằm giữa hai tổng Hoàng Hoa Thám và Trần Hưng Đạo (nay là Khu rừng Trần Hưng Đạo, xã Tam Kim, huyện Nguyên Bình, tỉnh Cao Bằng).',
      grading: {
        type: 'text',
        answers: ['Khu rừng Trần Hưng Đạo', 'Rừng Trần Hưng Đạo', 'Trần Hưng Đạo']
      }
    },
    {
      id: 'q21',
      packs: ['all', 'sheet', 'word1', 'word2'],
      order: { sheet: 21, word1: 20, word2: 21 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 21' },
        { pack: 'word1', label: 'Word 1 • Câu 19', addedAnswer: true },
        { pack: 'word2', label: 'Word 2 • P3 Câu 15' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Năm 1946, nghe theo tiếng gọi thiêng liêng của Tổ quốc, ông rời bỏ cuộc sống đầy đủ tiện nghi ở nước Pháp, theo Bác Hồ về nước phụng sự dân tộc. Ông được mệnh danh là cha đẻ của ngành quân giới hay “ông vua vũ khí” với nhiều cống hiến vĩ đại như súng, đạn ba-zo-ka... Hãy cho biết ông là ai?',
      inputHint: 'Ghi họ tên (chấp nhận kèm chức danh Giáo sư / Thiếu tướng)',
      displayAnswer: 'Giáo sư, Thiếu tướng Trần Đại Nghĩa',
      explanation: 'Giáo sư, Viện sĩ, Thiếu tướng, Anh hùng Lao động Trần Đại Nghĩa (tên thật Phạm Quang Lễ, 1913–1997) là người đặt nền móng cho ngành công nghiệp quốc phòng Việt Nam với súng Bazooka, SKZ, đạn bay...',
      grading: { type: 'person', answers: ['Trần Đại Nghĩa', 'Phạm Quang Lễ'] }
    },
    {
      id: 'q22',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 22, word2: 18 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 22' },
        { pack: 'word2', label: 'Word 2 • P3 Câu 12' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Chiến dịch bảo vệ Thành cổ Quảng Trị năm 1972 diễn ra trong bao nhiêu ngày đêm?',
      inputHint: 'Nhập số ngày đêm (vd: 81 hoặc 81 ngày đêm)',
      displayAnswer: '81 ngày đêm',
      explanation: 'Cuộc chiến đấu bảo vệ Thành cổ Quảng Trị diễn ra suốt 81 ngày đêm rực lửa (từ 28/6/1972 đến 16/9/1972), trở thành bản hùng ca bất tử của dân tộc.',
      grading: { type: 'number', value: 81, unitWords: ['ngày đêm', 'ngày', 'đêm'] }
    },
    {
      id: 'q23',
      packs: ['all', 'sheet', 'word1', 'word2'],
      order: { sheet: 23, word1: 28, word2: 31 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 23' },
        { pack: 'word1', label: 'Word 1 • C28', addedAnswer: true },
        { pack: 'word2', label: 'Word 2 • P3 Câu 27' }
      ],
      category: 'Quân đội hiện đại',
      prompt: 'Quân kỳ của Quân đội nhân dân Việt Nam có dòng chữ gì?',
      inputHint: 'Ghi dòng chữ in trên Quân kỳ',
      displayAnswer: 'Quyết thắng',
      explanation: 'Quân kỳ Quyết thắng của Quân đội nhân dân Việt Nam là lá cờ đỏ sao vàng có thêm dòng chữ “QUYẾT THẮNG” màu vàng ở góc trên bên trái.',
      grading: {
        type: 'text',
        answers: ['Quyết thắng', 'Dòng chữ Quyết thắng', 'Chữ Quyết thắng']
      }
    },
    {
      id: 'q24',
      packs: ['all', 'sheet', 'word1'],
      order: { sheet: 24, word1: 29 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 24' },
        { pack: 'word1', label: 'Word 1 • Câu 29', addedAnswer: true }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Trong thời kì kháng chiến chống Mỹ, địa danh nào được mệnh danh là “vùng đất thép anh hùng”?',
      inputHint: 'Ghi tên địa danh',
      displayAnswer: 'Địa đạo Củ Chi (Củ Chi)',
      explanation: 'Củ Chi (TP. Hồ Chí Minh) với hệ thống địa đạo dài hơn 250 km đã được phong tặng danh hiệu “Đất thép thành đồng” trong kháng chiến chống Mỹ.',
      grading: {
        type: 'text',
        answers: ['Địa đạo Củ Chi', 'Củ Chi', 'Huyện Củ Chi', 'Đất thép Củ Chi', 'Củ Chi đất thép thành đồng']
      }
    },
    {
      id: 'q25',
      packs: ['all', 'sheet', 'word2'],
      order: { sheet: 25, word2: 5 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 25' },
        { pack: 'word2', label: 'Word 2 • P1 Câu 6 & P3 Câu 9' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Ngay sau khi thành lập, trong tháng 12 năm 1944, Đội Việt Nam Tuyên truyền giải phóng quân đã có hai chiến thắng vang dội, đó là hai chiến thắng nào?',
      inputHint: 'Ghi tên 2 trận thắng (cách nhau bởi dấu phẩy hoặc chữ "và", không phân biệt thứ tự)',
      displayAnswer: 'Phai Khắt và Nà Ngần',
      explanation: 'Ngay sau khi thành lập, Đội đã đánh thắng liền hai trận mở màn: đồn Phai Khắt (25/12/1944) và đồn Nà Ngần (26/12/1944), mở đầu truyền thống “đánh thắng trận đầu” của Quân đội ta.',
      grading: {
        type: 'compound',
        parts: [
          { label: 'Phai Khắt', rule: { type: 'text', answers: ['Phai Khắt', 'Phay Khắt', 'Đồn Phai Khắt', 'Đồn Phay Khắt'] } },
          { label: 'Nà Ngần', rule: { type: 'text', answers: ['Nà Ngần', 'Nà Ngân', 'Đồn Nà Ngần', 'Đồn Nà Ngân'] } }
        ]
      }
    },
    {
      id: 'q26',
      packs: ['all', 'sheet'],
      order: { sheet: 26 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 26' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Theo truyền thuyết, vị tướng chống giặc ngoại xâm trẻ nhất nước ta là ai?',
      inputHint: 'Ghi tên nhân vật truyền thuyết',
      displayAnswer: 'Thánh Gióng',
      explanation: 'Thánh Gióng (Phù Đổng Thiên Vương) — một trong “Tứ bất tử” của tín ngưỡng dân gian Việt Nam — mới lên 3 tuổi đã vươn vai thành tráng sĩ đánh tan giặc Ân.',
      grading: {
        type: 'text',
        answers: ['Thánh Gióng', 'Phù Đổng Thiên Vương', 'Gióng', 'Ông Gióng']
      }
    },
    {
      id: 'q27',
      packs: ['all', 'sheet', 'word1'],
      order: { sheet: 27, word1: 13 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 27' },
        { pack: 'word1', label: 'Word 1 • Phụ Câu 2', addedAnswer: true }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Em hãy cho biết quê hương của Đại tướng Võ Nguyên Giáp ở tỉnh nào?',
      inputHint: 'Ghi tên tỉnh quê hương',
      displayAnswer: 'Quảng Bình',
      explanation: 'Đại tướng Võ Nguyên Giáp sinh ngày 25/8/1911 tại làng An Xá, xã Lộc Thủy, huyện Lệ Thủy, tỉnh Quảng Bình.',
      grading: {
        type: 'text',
        answers: ['Quảng Bình', 'Tỉnh Quảng Bình', 'Lệ Thủy Quảng Bình', 'Lộc Thủy Lệ Thủy Quảng Bình', 'An Xá Lộc Thủy Lệ Thủy Quảng Bình']
      }
    },
    {
      id: 'q28',
      packs: ['all', 'sheet', 'word1'],
      order: { sheet: 28, word1: 14 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 28' },
        { pack: 'word1', label: 'Word 1 • Phụ Câu 3', addedAnswer: true }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Chiến dịch nào đã chấm dứt cuộc kháng chiến chống thực dân Pháp (Chiến tranh Đông Dương)?',
      inputHint: 'Ghi tên chiến dịch',
      displayAnswer: 'Chiến dịch Điện Biên Phủ',
      explanation: 'Chiến thắng Điện Biên Phủ (7/5/1954) “lừng lẫy năm châu, chấn động địa cầu” đã giáng đòn quyết định, buộc thực dân Pháp phải ký Hiệp định Giơ-ne-vơ chấm dứt chiến tranh Đông Dương.',
      grading: {
        type: 'text',
        answers: ['Chiến dịch Điện Biên Phủ', 'Điện Biên Phủ', 'Chiến thắng Điện Biên Phủ']
      }
    },
    {
      id: 'q29',
      packs: ['all', 'sheet', 'word1'],
      order: { sheet: 29, word1: 15 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 29' },
        { pack: 'word1', label: 'Word 1 • Phụ Câu 4', addedAnswer: true }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Chiến dịch nào đã chấm dứt cuộc kháng chiến chống Mỹ cứu nước ở Việt Nam?',
      inputHint: 'Ghi tên chiến dịch',
      displayAnswer: 'Chiến dịch Hồ Chí Minh',
      explanation: 'Chiến dịch Hồ Chí Minh lịch sử (26/4 – 30/4/1975) giải phóng hoàn toàn Sài Gòn – Gia Định, kết thúc thắng lợi cuộc kháng chiến chống Mỹ cứu nước.',
      grading: {
        type: 'text',
        answers: ['Chiến dịch Hồ Chí Minh', 'Hồ Chí Minh', 'Chiến dịch Hồ Chí Minh lịch sử']
      }
    },
    {
      id: 'q30',
      packs: ['all', 'sheet', 'word1', 'word2'],
      order: { sheet: 30, word1: 5, word2: 33 },
      sources: [
        { pack: 'sheet', label: 'Sheet • Câu 30' },
        { pack: 'word1', label: 'Word 1 • C5', addedAnswer: true },
        { pack: 'word2', label: 'Word 2 • P2 Câu 3' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Tên gọi đầu tiên (tổ chức tiền thân) của Quân đội nhân dân Việt Nam là gì?',
      inputHint: 'Ghi tên tổ chức (chấp nhận viết tắt Đội VNTTGPQ)',
      displayAnswer: 'Đội Việt Nam Tuyên truyền Giải phóng quân',
      explanation: 'Đội Việt Nam Tuyên truyền Giải phóng quân thành lập ngày 22/12/1944 là tổ chức tiền thân, tên gọi đầu tiên của Quân đội nhân dân Việt Nam.',
      grading: {
        type: 'text',
        answers: [
          'Đội Việt Nam Tuyên truyền Giải phóng quân',
          'Việt Nam Tuyên truyền Giải phóng quân',
          'Đội VNTTGPQ',
          'VNTTGPQ'
        ]
      }
    },

    // ================= FILE WORD 1 (ĐÃ BỔ SUNG ĐÁP ÁN) =================
    {
      id: 'w1_01',
      packs: ['all', 'word1'],
      order: { word1: 4 },
      sources: [
        { pack: 'word1', label: 'Word 1 • C4 & C9', addedAnswer: true }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Ngày nào hằng năm là Ngày hội Quốc phòng toàn dân?',
      inputHint: 'Ghi ngày/tháng (vd: 22/12, 22-12 hoặc ngày 22 tháng 12)',
      displayAnswer: 'Ngày 22/12',
      explanation: 'Ngày 22/12 hằng năm là Ngày hội Quốc phòng toàn dân, trùng với Ngày thành lập Quân đội nhân dân Việt Nam.',
      grading: { type: 'day_month', day: 22, month: 12, allowedYears: [1944, 1989] }
    },
    {
      id: 'w1_02',
      packs: ['all', 'word1'],
      order: { word1: 6 },
      sources: [
        { pack: 'word1', label: 'Word 1 • C6', addedAnswer: true }
      ],
      category: 'Văn học & Âm nhạc',
      prompt: 'Bài hát “Quốc ca Việt Nam” được nhạc sĩ Văn Cao sáng tác vào năm nào? Lúc đầu bài hát có tên là gì?',
      inputHint: 'Điền đủ 2 ý: năm sáng tác và tên ban đầu (vd: 1944, Tiến quân ca)',
      displayAnswer: 'Năm 1944 — Tiến quân ca',
      explanation: 'Nhạc sĩ Văn Cao sáng tác bài “Tiến quân ca” vào cuối năm 1944. Bài hát được Chủ tịch Hồ Chí Minh và Quốc hội khóa I chọn làm Quốc ca của nước Việt Nam.',
      grading: {
        type: 'compound',
        parts: [
          { label: 'Năm sáng tác (1944)', rule: { type: 'year', year: 1944 } },
          { label: 'Tên bài hát (Tiến quân ca)', rule: { type: 'text', answers: ['Tiến quân ca', 'Bài Tiến quân ca'] } }
        ]
      }
    },
    {
      id: 'w1_03',
      packs: ['all', 'word1'],
      order: { word1: 9 },
      sources: [
        { pack: 'word1', label: 'Word 1 • C10', addedAnswer: true }
      ],
      category: 'Văn học & Âm nhạc',
      prompt: 'Đây là tác phẩm của nhà văn Lê Minh Khuê viết về những cô gái thanh niên xung phong trên tuyến đường Trường Sơn thời kháng chiến chống Mỹ. Hãy cho biết tên của tác phẩm?',
      inputHint: 'Ghi tên tác phẩm văn học',
      displayAnswer: 'Những ngôi sao xa xôi',
      explanation: 'Truyện ngắn “Những ngôi sao xa xôi” được nhà văn Lê Minh Khuê sáng tác năm 1971, khắc họa vẻ đẹp dũng cảm và hồn nhiên của ba nữ thanh niên xung phong: Phương Định, Nho và chị Thao.',
      grading: {
        type: 'text',
        answers: ['Những ngôi sao xa xôi', 'Truyện ngắn Những ngôi sao xa xôi']
      }
    },
    {
      id: 'w1_04',
      packs: ['all', 'word1'],
      order: { word1: 10 },
      sources: [
        { pack: 'word1', label: 'Word 1 • Câu 12', addedAnswer: true }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Trận “Điện Biên Phủ trên không” diễn ra vào năm bao nhiêu? Ở đâu?',
      inputHint: 'Điền đủ 2 ý: năm và địa điểm (vd: 1972, Hà Nội)',
      displayAnswer: 'Năm 1972, tại Hà Nội (và Hải Phòng, miền Bắc Việt Nam)',
      explanation: 'Từ ngày 18/12 đến 29/12/1972, quân dân miền Bắc mà trọng tâm là bầu trời Hà Nội và Hải Phòng đã đánh bại cuộc tập kích chiến lược bằng máy bay B-52 của Mỹ, lập nên chiến thắng “Hà Nội – Điện Biên Phủ trên không”.',
      grading: {
        type: 'compound',
        parts: [
          { label: 'Năm (1972)', rule: { type: 'year', year: 1972 } },
          {
            label: 'Địa điểm (Hà Nội / miền Bắc)',
            rule: {
              type: 'text',
              answers: ['Hà Nội', 'Tại Hà Nội', 'Hà Nội và Hải Phòng', 'Hà Nội Hải Phòng', 'Miền Bắc', 'Miền Bắc Việt Nam', 'Thủ đô Hà Nội']
            }
          }
        ]
      }
    },
    {
      id: 'w1_05',
      packs: ['all', 'word1'],
      order: { word1: 16 },
      sources: [
        { pack: 'word1', label: 'Word 1 • Phụ Câu 5', addedAnswer: true }
      ],
      category: 'Quân đội hiện đại',
      prompt: 'Trong Quân đội nhân dân Việt Nam, chiến sĩ (binh sĩ) có mấy cấp bậc quân hàm? Gồm những cấp nào?',
      inputHint: 'Ghi số cấp và tên các cấp (vd: 2 cấp: Binh nhì, Binh nhất)',
      displayAnswer: '2 cấp: Binh nhì và Binh nhất',
      explanation: 'Theo Luật Nghĩa vụ quân sự, cấp bậc quân hàm của binh sĩ (chiến sĩ) có 2 bậc là Binh nhì và Binh nhất (còn Hạ sĩ quan có 3 bậc: Hạ sĩ, Trung sĩ, Thượng sĩ).',
      grading: {
        type: 'compound',
        parts: [
          { label: 'Binh nhì', rule: { type: 'text', answers: ['Binh nhì'] } },
          { label: 'Binh nhất', rule: { type: 'text', answers: ['Binh nhất'] } }
        ]
      }
    },
    {
      id: 'w1_06',
      packs: ['all', 'word1'],
      order: { word1: 17 },
      sources: [
        { pack: 'word1', label: 'Word 1 • C16', addedAnswer: true }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Khi đã bị bắn, trước khi hi sinh tại pháp trường, người anh hùng Nguyễn Văn Trỗi cố gượng dậy hô to câu nói cuối cùng. Hãy cho biết đó là câu nói nào?',
      inputHint: 'Ghi câu hô bất hủ của anh hùng Nguyễn Văn Trỗi',
      displayAnswer: '“Việt Nam muôn năm!”',
      explanation: 'Tại pháp trường khám Chí Hòa (15/10/1964), anh Nguyễn Văn Trỗi hô vang “Hãy nhớ lấy lời tôi! Đả đảo đế quốc Mỹ! Hồ Chí Minh muôn năm!”; khi trúng đạn ngã xuống, anh cố gượng dậy hô câu cuối cùng: “Việt Nam muôn năm!”.',
      grading: {
        type: 'any_of',
        options: [
          {
            type: 'text',
            answers: [
              'Việt Nam muôn năm',
              'Hồ Chí Minh muôn năm Việt Nam muôn năm',
              'Việt Nam muôn năm Hồ Chí Minh muôn năm',
              'Hồ Chí Minh muôn năm',
              'Hãy nhớ lấy lời tôi'
            ]
          },
          { type: 'keywords', required: ['viet nam muon nam'] },
          { type: 'keywords', required: ['ho chi minh muon nam'] },
          { type: 'keywords', required: ['hay nho lay loi toi'] }
        ]
      }
    },
    {
      id: 'w1_07',
      packs: ['all', 'word1'],
      order: { word1: 18 },
      sources: [
        { pack: 'word1', label: 'Word 1 • Câu 17', addedAnswer: true }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Nữ chiến sĩ cộng sản Việt Nam đầu tiên là ai?',
      inputHint: 'Ghi họ tên nữ chiến sĩ cách mạng',
      displayAnswer: 'Nguyễn Thị Minh Khai',
      explanation: 'Nguyễn Thị Minh Khai (1910–1941, tên thật Nguyễn Thị Vịnh) là nữ chiến sĩ cộng sản tiêu biểu lớp đầu tiên của Đảng Cộng sản Việt Nam, nguyên Bí thư Thành ủy Sài Gòn – Chợ Lớn.',
      grading: { type: 'person', answers: ['Nguyễn Thị Minh Khai', 'Nguyễn Thị Vịnh'] }
    },
    {
      id: 'w1_08',
      packs: ['all', 'word1', 'word2'],
      order: { word1: 19, word2: 25 },
      sources: [
        { pack: 'word1', label: 'Word 1 • C18', addedAnswer: true },
        { pack: 'word2', label: 'Word 2 • P3 Câu 19' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Nước ta có những vị tướng nào được vinh danh là Danh tướng Thế giới?',
      inputHint: 'Liệt kê tên các vị tướng (cách nhau bằng dấu phẩy)',
      displayAnswer: 'Trần Hưng Đạo, Nguyễn Huệ, Võ Nguyên Giáp',
      explanation: 'Theo bộ câu hỏi truyền thống, các danh tướng kiệt xuất của Việt Nam được thế giới vinh danh gồm Hưng Đạo Đại vương Trần Quốc Tuấn (Trần Hưng Đạo), Hoàng đế Quang Trung (Nguyễn Huệ) và Đại tướng Võ Nguyên Giáp.',
      grading: {
        type: 'any_of',
        options: [
          {
            type: 'compound',
            parts: [
              { label: 'Trần Hưng Đạo', rule: { type: 'person', answers: ['Trần Hưng Đạo', 'Trần Quốc Tuấn'] } },
              { label: 'Nguyễn Huệ', rule: { type: 'person', answers: ['Nguyễn Huệ', 'Quang Trung'] } },
              { label: 'Võ Nguyên Giáp', rule: { type: 'person', answers: ['Võ Nguyên Giáp'] } }
            ]
          },
          {
            type: 'compound',
            parts: [
              { label: 'Trần Hưng Đạo', rule: { type: 'person', answers: ['Trần Hưng Đạo', 'Trần Quốc Tuấn'] } },
              { label: 'Võ Nguyên Giáp', rule: { type: 'person', answers: ['Võ Nguyên Giáp'] } }
            ]
          }
        ]
      }
    },
    {
      id: 'w1_09',
      packs: ['all', 'word1', 'word2'],
      order: { word1: 21, word2: 7 },
      sources: [
        { pack: 'word1', label: 'Word 1 • Câu 20', addedAnswer: true },
        { pack: 'word2', label: 'Word 2 • P1 Câu 8 & P3 Câu 11' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Đây là nữ Thiếu tướng Quân đội nhân dân Việt Nam đầu tiên. Chủ tịch Hồ Chí Minh từng nói: “Cả thế giới chỉ nước ta có vị tướng quân gái như vậy. Thật là vẻ vang cho miền Nam, cho cả dân tộc ta”. Vị tướng quân nữ đó là ai?',
      inputHint: 'Ghi họ tên nữ tướng',
      displayAnswer: 'Nguyễn Thị Định',
      explanation: 'Thiếu tướng Nguyễn Thị Định (1920–1992) là Phó Tư lệnh Quân Giải phóng miền Nam, nữ tướng đầu tiên của QĐND Việt Nam. Ở Cuba còn có một ngôi làng mang tên Nguyễn Thị Định để tỏ lòng ngưỡng mộ bà.',
      grading: { type: 'person', answers: ['Nguyễn Thị Định', 'Cô Ba Định'] }
    },
    {
      id: 'w1_10',
      packs: ['all', 'word1'],
      order: { word1: 22 },
      sources: [
        { pack: 'word1', label: 'Word 1 • Câu 21', addedAnswer: true }
      ],
      category: 'Văn học & Âm nhạc',
      prompt: 'Bài hát “Cúc ơi” (viết về nữ anh hùng thanh niên xung phong Hồ Thị Cúc ở Ngã ba Đồng Lộc) được phổ nhạc từ bài thơ “Cúc ơi” của tác giả nào?',
      inputHint: 'Ghi bút danh hoặc tên thật của nhà thơ',
      displayAnswer: 'Yến Thanh (Nguyễn Thanh Bính)',
      explanation: 'Nhà thơ Yến Thanh (tên thật Nguyễn Thanh Bính) sáng tác bài thơ “Cúc ơi!” ngay tại Ngã ba Đồng Lộc ngày 25/7/1968 khi đồng đội đang tìm kiếm thi hài chị Hồ Thị Cúc.',
      grading: { type: 'person', answers: ['Yến Thanh', 'Nguyễn Thanh Bính'] }
    },
    {
      id: 'w1_11',
      packs: ['all', 'word1'],
      order: { word1: 23 },
      sources: [
        { pack: 'word1', label: 'Word 1 • Câu 22', addedAnswer: true }
      ],
      category: 'Văn học & Âm nhạc',
      prompt: 'Hai câu hát sau được trích trong ca khúc nào của nhạc sĩ Vũ Hoàng?',
      quote: '“Đừng hỏi Tổ quốc đã làm gì cho ta\nMà cần hỏi ta đã làm gì cho Tổ quốc hôm nay”',
      inputHint: 'Ghi tên ca khúc',
      displayAnswer: 'Khát vọng tuổi trẻ',
      explanation: 'Ca khúc “Khát vọng tuổi trẻ” do nhạc sĩ Vũ Hoàng sáng tác (ông cũng là tác giả ca khúc “Bụi phấn” rất quen thuộc với tuổi học trò).',
      grading: {
        type: 'text',
        answers: ['Khát vọng tuổi trẻ', 'Bài hát Khát vọng tuổi trẻ']
      }
    },
    {
      id: 'w1_12',
      packs: ['all', 'word1'],
      order: { word1: 24 },
      sources: [
        { pack: 'word1', label: 'Word 1 • Câu 23', addedAnswer: true }
      ],
      category: 'Văn học & Âm nhạc',
      prompt: 'Đây là tên một bài thơ của nhà thơ Vũ Cao viết về một câu chuyện tình có thật thời kháng chiến chống Pháp: chàng trai theo tiếng gọi non sông xông pha vào chiến trường, cô gái ở lại quê hương làm du kích; ngày ngừng bắn anh về thăm quê thì đau đớn biết tin cô gái đã bị giặc bắn và hi sinh. Đó là bài thơ nào?',
      inputHint: 'Ghi tên bài thơ',
      displayAnswer: 'Núi Đôi',
      explanation: 'Bài thơ “Núi Đôi” của nhà thơ Vũ Cao sáng tác năm 1956, lấy cảm hứng từ câu chuyện tình cảm động có thật tại vùng Núi Đôi (Sóc Sơn, Hà Nội).',
      grading: {
        type: 'text',
        answers: ['Núi Đôi', 'Bài thơ Núi Đôi']
      }
    },
    {
      id: 'w1_13',
      packs: ['all', 'word1', 'word2'],
      order: { word1: 25, word2: 28 },
      sources: [
        { pack: 'word1', label: 'Word 1 • Câu 25', addedAnswer: true },
        { pack: 'word2', label: 'Word 2 • P3 Câu 24' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Chiến dịch Điện Biên Phủ trên không năm 1972 tại Hà Nội diễn ra trong bao nhiêu ngày đêm?',
      inputHint: 'Nhập số ngày đêm (vd: 12 hoặc 12 ngày đêm)',
      displayAnswer: '12 ngày đêm',
      explanation: 'Chiến dịch phòng không bảo vệ Hà Nội – Hải Phòng diễn ra trong 12 ngày đêm lịch sử (từ 18/12 đến 29/12/1972), bắn rơi 81 máy bay Mỹ trong đó có 34 pháo đài bay B-52.',
      grading: { type: 'number', value: 12, unitWords: ['ngày đêm', 'ngày', 'đêm'] }
    },
    {
      id: 'w1_14',
      packs: ['all', 'word1'],
      order: { word1: 26 },
      sources: [
        { pack: 'word1', label: 'Word 1 • Câu 26', addedAnswer: true }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Người mẹ Việt Nam anh hùng quê ở Quảng Nam, chiến tranh đã cướp đi của mẹ 9 người con trai. Hãy cho biết tên của người mẹ Việt Nam anh hùng đó?',
      quote: '“Chín con ra đi không một đứa trở về / Giọt lệ chảy dài như dòng sông quê mẹ / Nỗi đau chất chồng cao tựa Trường Sơn… Mẹ yêu thương, mẹ anh hùng, mẹ của con / Cả nước tự hào, ôi người mẹ Quảng Nam”',
      inputHint: 'Ghi tên Mẹ Việt Nam anh hùng (vd: Nguyễn Thị Thứ hoặc Mẹ Thứ)',
      displayAnswer: 'Mẹ Nguyễn Thị Thứ',
      explanation: 'Mẹ Việt Nam anh hùng Nguyễn Thị Thứ (1904–2010, quê Điện Bàn, Quảng Nam) có 9 người con trai, 1 con rể và 2 cháu ngoại là liệt sĩ. Hình tượng Mẹ được chọn làm nguyên mẫu Tượng đài Mẹ Việt Nam anh hùng tại Quảng Nam.',
      grading: { type: 'person', answers: ['Nguyễn Thị Thứ', 'Mẹ Thứ'] }
    },
    {
      id: 'w1_15',
      packs: ['all', 'word1'],
      order: { word1: 27 },
      sources: [
        { pack: 'word1', label: 'Word 1 • Câu 27', addedAnswer: true }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: '“Còn cái lai quần cũng đánh” là câu nói nổi tiếng của nữ anh hùng nào?',
      inputHint: 'Ghi tên nữ anh hùng (Nguyễn Thị Út hoặc Chị Út Tịch)',
      displayAnswer: 'Nguyễn Thị Út (Chị Út Tịch)',
      explanation: 'Nữ Anh hùng LLVTND Nguyễn Thị Út (thường gọi là chị Út Tịch, quê Trà Vinh) nổi tiếng với tinh thần đánh giặc kiên cường và câu nói bất hủ “Còn cái lai quần cũng đánh!”.',
      grading: { type: 'person', answers: ['Nguyễn Thị Út', 'Út Tịch'] }
    },

    // ================= FILE WORD 2 (CHUYỂN 100% SANG ĐIỀN TRẢ LỜI) =================
    {
      id: 'w2_01',
      packs: ['all', 'word2'],
      order: { word2: 1 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P1 Câu 2' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Hãy sắp xếp theo thứ tự thời gian (từ trước đến sau) 3 cuộc khởi nghĩa vũ trang của nhân dân ta trong 2 năm 1940–1941: Đô Lương, Nam Kỳ, Bắc Sơn.',
      inputHint: 'Ghi đúng thứ tự cách nhau bằng dấu gạch ngang hoặc dấu phẩy (vd: A - B - C)',
      displayAnswer: 'Bắc Sơn – Nam Kỳ – Đô Lương',
      explanation: 'Thứ tự thời gian chính xác: Khởi nghĩa Bắc Sơn (27/9/1940) → Khởi nghĩa Nam Kỳ (23/11/1940) → Binh biến Đô Lương (13/1/1941).',
      grading: {
        type: 'ordered_list',
        items: [
          ['Bắc Sơn', 'Khởi nghĩa Bắc Sơn'],
          ['Nam Kỳ', 'Nam Kì', 'Khởi nghĩa Nam Kỳ', 'Khởi nghĩa Nam Kì'],
          ['Đô Lương', 'Khởi nghĩa Đô Lương', 'Binh biến Đô Lương']
        ]
      }
    },
    {
      id: 'w2_02',
      packs: ['all', 'word2'],
      order: { word2: 2 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P1 Câu 3' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Hình thức và phương pháp đấu tranh chủ yếu được Đảng ta sử dụng trong cao trào cách mạng 1936–1939 là gì?',
      inputHint: 'Ghi hình thức đấu tranh chủ yếu (công khai / nửa công khai / bí mật...)',
      displayAnswer: 'Công khai và nửa công khai là chủ yếu',
      explanation: 'Trong phong trào dân chủ 1936–1939, Đảng chuyển sang kết hợp các hình thức đấu tranh, trong đó công khai và nửa công khai, hợp pháp và nửa hợp pháp là chủ yếu.',
      grading: {
        type: 'text',
        answers: [
          'Công khai và nửa công khai là chủ yếu',
          'Công khai và nửa công khai',
          'Công khai, nửa công khai',
          'Công khai nửa công khai',
          'Công khai và hợp pháp',
          'Công khai, nửa công khai, hợp pháp, nửa hợp pháp'
        ]
      }
    },
    {
      id: 'w2_03',
      packs: ['all', 'word2'],
      order: { word2: 9 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P1 Câu 10' }
      ],
      category: 'Quân đội hiện đại',
      prompt: 'Quân kỳ của Quân đội nhân dân Việt Nam có điểm gì khác so với Quốc kỳ Việt Nam?',
      inputHint: 'Mô tả điểm khác biệt trên lá Quân kỳ (nhắc đến dòng chữ trên cờ)',
      displayAnswer: 'Thêm dòng chữ “Quyết thắng” màu vàng ở phía trên bên trái',
      explanation: 'Quân kỳ QĐND Việt Nam có nền đỏ, ngôi sao vàng năm cánh ở giữa giống Quốc kỳ, nhưng có thêm dòng chữ “QUYẾT THẮNG” màu vàng ở góc trên bên trái.',
      grading: {
        type: 'any_of',
        options: [
          {
            type: 'text',
            answers: [
              'Thêm dòng chữ Quyết thắng màu vàng ở phía trên bên trái',
              'Thêm dòng chữ Quyết thắng màu vàng ở góc trên bên trái',
              'Có thêm dòng chữ Quyết thắng màu vàng ở phía trên bên trái',
              'Có dòng chữ Quyết thắng màu vàng ở góc trên bên trái',
              'Thêm dòng chữ Quyết thắng',
              'Có dòng chữ Quyết thắng',
              'Có chữ Quyết thắng',
              'Dòng chữ Quyết thắng',
              'Quyết thắng'
            ]
          },
          {
            type: 'keywords',
            required: ['quyet thang']
          }
        ]
      }
    },
    {
      id: 'w2_04',
      packs: ['all', 'word2'],
      order: { word2: 32 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P2 Câu 1 (Chân dung)' }
      ],
      category: 'Văn học & Âm nhạc',
      prompt: 'Ca khúc nổi tiếng của nhạc sĩ Hoàng Vân sáng tác năm 1964, ngợi ca quê hương Đại tướng Võ Nguyên Giáp với lời hát mở đầu dưới đây có tên là gì?',
      quote: '“Nếu ai hỏi vì sao quê hương chúng ta nhiều ngói mới\nRằng có đắng cay nên chừ mới có ngọt bùi…”',
      inputHint: 'Ghi tên bài hát',
      displayAnswer: 'Quảng Bình quê ta ơi',
      explanation: 'Ca khúc “Quảng Bình quê ta ơi” của nhạc sĩ Hoàng Vân ra đời năm 1964, ca ngợi mảnh đất Quảng Bình kiên cường — quê hương của Đại tướng Võ Nguyên Giáp.',
      grading: {
        type: 'text',
        answers: ['Quảng Bình quê ta ơi', 'Bài hát Quảng Bình quê ta ơi']
      }
    },
    {
      id: 'w2_05',
      packs: ['all', 'word2'],
      order: { word2: 34 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P2 Câu 2 (Chân dung)' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Sau chiến thắng Điện Biên Phủ một ngày, lúc 16 giờ 30 phút ngày 8/5/1954, hội nghị quốc tế nào đã khai mạc?',
      inputHint: 'Ghi tên hội nghị (vd: Giơ-ne-vơ hoặc Geneva)',
      displayAnswer: 'Hội nghị Giơ-ne-vơ (về Đông Dương)',
      explanation: 'Ngày 8/5/1954 — đúng một ngày sau chiến thắng Điện Biên Phủ — Hội nghị Giơ-ne-vơ bàn về chấm dứt chiến tranh, lập lại hòa bình ở Đông Dương chính thức khai mạc tại Thụy Sĩ.',
      grading: {
        type: 'text',
        answers: [
          'Hội nghị Giơ-ne-vơ về Đông Dương',
          'Hội nghị Giơ-ne-vơ',
          'Giơ-ne-vơ về Đông Dương',
          'Giơ-ne-vơ',
          'Giơ ne vơ',
          'Giơnevơ',
          'Hội nghị Geneva',
          'Hội nghị Genève',
          'Geneva',
          'Genève'
        ]
      }
    },
    {
      id: 'w2_06',
      packs: ['all', 'word2'],
      order: { word2: 35 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P2 Câu 4 & P3 Câu 28' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Đây là ngôi trường được thành lập theo sắc dụ của nhà vua yêu nước Thành Thái năm thứ 8 (23/10/1896). Nhiều thầy cô giáo và học sinh của trường đã trở thành những nhà lãnh đạo kiệt xuất của Đảng và Nhà nước. Đó là ngôi trường nào?',
      inputHint: 'Ghi tên ngôi trường',
      displayAnswer: 'Trường Quốc học Huế',
      explanation: 'Trường Quốc học Huế (thành lập 23/10/1896) là nơi từng theo học của Chủ tịch Hồ Chí Minh, Tổng Bí thư Trần Phú, Thủ tướng Phạm Văn Đồng, Đại tướng Võ Nguyên Giáp...',
      grading: {
        type: 'text',
        answers: ['Trường Quốc học Huế', 'Quốc học Huế', 'THPT Chuyên Quốc học Huế', 'Trường THPT Chuyên Quốc học Huế']
      }
    },
    {
      id: 'w2_07',
      packs: ['all', 'word2'],
      order: { word2: 36 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P2 Câu 5 & P3 Câu 29' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Đây là sắc lệnh do Chủ tịch Hồ Chí Minh ký ngày 20 tháng 1 năm 1948, phong quân hàm cấp tướng đầu tiên cho 11 cá nhân (trong đó có Đại tướng Võ Nguyên Giáp). Hãy cho biết tên sắc lệnh?',
      inputHint: 'Ghi số hiệu sắc lệnh (vd: Sắc lệnh 110/SL hoặc 110/SL)',
      displayAnswer: 'Sắc lệnh 110/SL',
      explanation: 'Ngày 20/1/1948, Chủ tịch Hồ Chí Minh ký Sắc lệnh 110/SL phong quân hàm Đại tướng cho đồng chí Võ Nguyên Giáp và thụ phong đợt đầu cho các vị Trung tướng, Thiếu tướng (Nguyễn Bình, Nguyễn Sơn, Lê Thiết Hùng, Chu Văn Tấn, Hoàng Sâm, Hoàng Văn Thái, Lê Hiến Mai, Văn Tiến Dũng, Trần Đại Nghĩa, Trần Tử Bình).',
      grading: {
        type: 'code',
        answers: ['Sắc lệnh 110/SL', 'Sắc lệnh số 110/SL', '110/SL', '110-SL', '110 SL', '110SL', 'Sắc lệnh 110']
      }
    },
    {
      id: 'w2_08',
      packs: ['all', 'word2'],
      order: { word2: 27 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P2 Câu 6 & P3 Câu 23' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Đây là một trong những chiến công chói lọi nhất trong lịch sử hàng nghìn năm dựng nước và giữ nước của dân tộc Việt Nam ta, xứng đáng được coi như một Bạch Đằng, một Chi Lăng, một Đống Đa của thế kỷ 20. Đó là chiến công nào?',
      inputHint: 'Ghi tên chiến công lịch sử',
      displayAnswer: 'Chiến thắng Điện Biên Phủ năm 1954',
      explanation: 'Chiến thắng Điện Biên Phủ (7/5/1954) được đánh giá ngang tầm Bạch Đằng, Chi Lăng, Đống Đa trong thế kỷ XX, cổ vũ mạnh mẽ phong trào giải phóng dân tộc trên toàn thế giới.',
      grading: {
        type: 'text',
        answers: [
          'Chiến thắng Điện Biên Phủ năm 1954',
          'Chiến thắng Điện Biên Phủ 1954',
          'Chiến thắng Điện Biên Phủ',
          'Chiến dịch Điện Biên Phủ',
          'Chiến dịch Điện Biên Phủ năm 1954',
          'Điện Biên Phủ',
          'Điện Biên Phủ 1954'
        ]
      }
    },
    {
      id: 'w2_09',
      packs: ['all', 'word2'],
      order: { word2: 37 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P2 Mảnh ghép Chân dung' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Từ các dữ kiện: sinh ngày 25/8/1911 tại Quảng Bình, từng học Trường Quốc học Huế, được phong Đại tướng đầu tiên theo Sắc lệnh 110/SL (1948) và làm nên chiến thắng Điện Biên Phủ năm 1954 — Hãy cho biết chân dung vị anh hùng LLVTND này là ai?',
      inputHint: 'Ghi họ tên nhân vật lịch sử',
      displayAnswer: 'Đại tướng Võ Nguyên Giáp',
      explanation: 'Đó là Đại tướng Võ Nguyên Giáp (1911–2013) — người học trò xuất sắc của Chủ tịch Hồ Chí Minh, người Anh cả của Quân đội nhân dân Việt Nam, từng được trao tặng Huân chương Sao Vàng và Huân chương Hồ Chí Minh.',
      grading: { type: 'person', answers: ['Võ Nguyên Giáp'] }
    },
    {
      id: 'w2_10',
      packs: ['all', 'word2'],
      order: { word2: 12.5 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P3 Câu 4' }
      ],
      category: 'Văn học & Âm nhạc',
      prompt: 'Hãy cho biết khoảng thời gian “chín năm” trong hai câu thơ nổi tiếng của nhà thơ Tố Hữu dưới đây là khoảng thời gian nào?',
      quote: '“Chín năm làm một Điện Biên\nNên vành hoa đỏ nên thiên sử vàng”',
      inputHint: 'Ghi mốc năm bắt đầu và kết thúc (vd: 1945 - 1954 hoặc từ 1945 đến 1954)',
      displayAnswer: 'Từ năm 1945 đến năm 1954',
      explanation: 'Hai câu thơ trích trong bài “Hoan hô chiến sĩ Điện Biên” của Tố Hữu, nói về 9 năm trường kỳ kháng chiến chống thực dân Pháp (1945–1954), đỉnh cao là Chiến thắng Điện Biên Phủ.',
      grading: { type: 'year_range', start: 1945, end: 1954 }
    },
    {
      id: 'w2_11',
      packs: ['all', 'word2'],
      order: { word2: 15 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P3 Câu 7' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Chiến dịch Điện Biên Phủ kết thúc toàn thắng vào ngày, tháng, năm nào?',
      inputHint: 'Ghi đủ ngày/tháng/năm (vd: 7/5/1954, 07-05-1954 hoặc ngày 7 tháng 5 năm 1954)',
      displayAnswer: 'Ngày 7/5/1954',
      explanation: '17 giờ 30 phút ngày 7/5/1954, tướng De Castries cùng toàn bộ Bộ Tham mưu tập đoàn cứ điểm Điện Biên Phủ đầu hàng, Chiến dịch Điện Biên Phủ kết thúc toàn thắng sau 56 ngày đêm.',
      grading: { type: 'date', day: 7, month: 5, year: 1954 }
    },
    {
      id: 'w2_12',
      packs: ['all', 'word2'],
      order: { word2: 22 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P3 Câu 16' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Ai là vị Đại tướng Quân đội nhân dân Việt Nam từng giữ chức vụ Chủ tịch nước?',
      inputHint: 'Ghi họ tên',
      displayAnswer: 'Đại tướng Lê Đức Anh',
      explanation: 'Đại tướng Lê Đức Anh (1920–2019) từng giữ chức Bộ trưởng Bộ Quốc phòng (1987–1991) và Chủ tịch nước CHXHCN Việt Nam giai đoạn 1992–1997.',
      grading: { type: 'person', answers: ['Lê Đức Anh'] }
    },
    {
      id: 'w2_13',
      packs: ['all', 'word2'],
      order: { word2: 25.5 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P3 Câu 20' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Chiến dịch nào là chiến dịch mở đầu cuộc Tổng tiến công và nổi dậy mùa Xuân năm 1975?',
      inputHint: 'Ghi tên chiến dịch',
      displayAnswer: 'Chiến dịch Tây Nguyên',
      explanation: 'Chiến dịch Tây Nguyên (4/3 – 3/4/1975) với trận then chốt mở màn giải phóng Buôn Ma Thuột đã mở đầu thắng lợi cho cuộc Tổng tiến công và nổi dậy mùa Xuân năm 1975.',
      grading: {
        type: 'text',
        answers: ['Chiến dịch Tây Nguyên', 'Tây Nguyên']
      }
    },
    {
      id: 'w2_14',
      packs: ['all', 'word2'],
      order: { word2: 26 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P3 Câu 21' }
      ],
      category: 'Lịch sử QĐND',
      prompt: 'Đội Việt Nam Tuyên truyền giải phóng quân được thành lập ở đâu (huyện, tỉnh nào)?',
      inputHint: 'Ghi địa danh thành lập (vd: Huyện Nguyên Bình, tỉnh Cao Bằng)',
      displayAnswer: 'Huyện Nguyên Bình, tỉnh Cao Bằng',
      explanation: 'Đội Việt Nam Tuyên truyền Giải phóng quân thành lập tại khu rừng Trần Hưng Đạo, xã Tam Kim, huyện Nguyên Bình, tỉnh Cao Bằng.',
      grading: {
        type: 'text',
        answers: [
          'Huyện Nguyên Bình, tỉnh Cao Bằng',
          'Nguyên Bình, Cao Bằng',
          'Xã Tam Kim, huyện Nguyên Bình, tỉnh Cao Bằng',
          'Khu rừng Trần Hưng Đạo, huyện Nguyên Bình, tỉnh Cao Bằng',
          'Rừng Trần Hưng Đạo, Cao Bằng',
          'Cao Bằng',
          'Tỉnh Cao Bằng',
          'Khu rừng Trần Hưng Đạo',
          'Rừng Trần Hưng Đạo'
        ]
      }
    },
    {
      id: 'w2_15',
      packs: ['all', 'word2'],
      order: { word2: 8 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P1 Câu 9 & P3 Câu 22' }
      ],
      category: 'Danh tướng & Anh hùng',
      prompt: 'Ông là người được giao nhiệm vụ làm Tổng Tư lệnh Chiến dịch giải phóng Sài Gòn – Gia Định (Chiến dịch Hồ Chí Minh). Ông là ai?',
      inputHint: 'Ghi họ tên',
      displayAnswer: 'Đại tướng Văn Tiến Dũng',
      explanation: 'Đại tướng Văn Tiến Dũng (1917–2002), nguyên Tổng Tham mưu trưởng QĐND Việt Nam, được Bộ Chính trị cử làm Tư lệnh Chiến dịch Hồ Chí Minh lịch sử năm 1975.',
      grading: { type: 'person', answers: ['Văn Tiến Dũng'] }
    },
    {
      id: 'w2_16',
      packs: ['all', 'word2'],
      order: { word2: 30 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P3 Câu 26' }
      ],
      category: 'Quân đội hiện đại',
      prompt: 'Lực lượng vũ trang Quân đội nhân dân Việt Nam bao gồm những quân chủng cơ bản nào?',
      inputHint: 'Liệt kê các quân chủng (vd: Lục quân, Hải quân, Phòng không - Không quân)',
      displayAnswer: 'Lục quân, Hải quân, Phòng không – Không quân',
      explanation: 'Theo tổ chức truyền thống trong bộ câu hỏi, Quân đội nhân dân Việt Nam gồm 3 quân chủng chính: Lục quân, Hải quân và Phòng không – Không quân.',
      grading: {
        type: 'compound',
        parts: [
          { label: 'Lục quân', rule: { type: 'text', answers: ['Lục quân'] } },
          { label: 'Hải quân', rule: { type: 'text', answers: ['Hải quân'] } },
          { label: 'Phòng không (– Không quân)', rule: { type: 'text', answers: ['Phòng không Không quân', 'Phòng không - Không quân', 'Phòng không'] } }
        ]
      }
    },
    {
      id: 'w2_17',
      packs: ['all', 'word2'],
      order: { word2: 38 },
      sources: [
        { pack: 'word2', label: 'Word 2 • P3 Câu 30' }
      ],
      category: 'Lịch sử dân tộc',
      prompt: 'Nhằm đáp ứng những đòi hỏi của tình hình thế giới và trong nước, Hội nghị Ban Thường vụ Trung ương Đảng tháng 2 năm 1943 chủ trương thành lập mặt trận mới với tên gọi là gì?',
      inputHint: 'Ghi tên mặt trận',
      displayAnswer: 'Mặt trận dân chủ chống Nhật',
      explanation: 'Hội nghị Ban Thường vụ Trung ương Đảng họp tại Võng La (Đông Anh, Phúc Yên) tháng 2/1943 đề ra chủ trương mở rộng Mặt trận Việt Minh và thành lập Mặt trận dân chủ chống Nhật ở Đông Dương.',
      grading: {
        type: 'text',
        answers: [
          'Mặt trận dân chủ chống Nhật',
          'Mặt trận dân chủ chống Nhật ở Đông Dương',
          'Mặt trận dân chủ chống phát xít Nhật'
        ]
      }
    }
  ];

  return { PACKS, MEDIA_NOTES, QUESTIONS };
});
