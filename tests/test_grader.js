const assert = require('assert');
const { PACKS, QUESTIONS } = require('../data/questions.js');
const { grade } = require('../js/grader.js');

const byId = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
  } catch (err) {
    failed++;
    console.error(`FAIL: ${name}\n  ${err.message}`);
  }
}

// 1. Pack integrity checks
test('All 4 packs exist and have expected question counts', () => {
  const counts = {};
  for (const p of PACKS) {
    counts[p.id] = QUESTIONS.filter((q) => q.packs.includes(p.id)).length;
  }
  console.log('Pack counts:', counts);
  assert.strictEqual(counts.sheet, 30, 'Google Sheet pack must have exactly 30 questions');
  assert(counts.word1 >= 25, 'Word 1 pack should have all text questions');
  assert(counts.word2 >= 30, 'Word 2 pack should have all converted questions');
  assert(counts.all >= 58, 'Combined pack should have ~60 unique questions');
});

// 2. Every question's own displayAnswer MUST pass grading!
for (const q of QUESTIONS) {
  test(`[${q.id}] displayAnswer passes: "${q.displayAnswer}"`, () => {
    const res = grade(q.displayAnswer, q);
    assert.strictEqual(res.correct, true, `Expected displayAnswer "${q.displayAnswer}" to pass for ${q.id}, got: ${JSON.stringify(res)}`);
  });
}

// 3. Positive acceptance tests (dates, typos, diacritics, abbreviations, compounds)
const positiveCases = [
  // Dates & Day/Month
  ['q01', '22/12/1944'],
  ['q01', '22-12-1944'],
  ['q01', '22.12.1944'],
  ['q01', '22 12 1944'],
  ['q01', '22/12/44'],
  ['q01', '22121944'],
  ['q01', 'ngày 22 tháng 12 năm 1944'],
  ['q01', 'ngay 22 thang 12 nam 1944'],
  ['q01', 'ngay 22-12-1944'],
  ['q01', 'Đội VNTTGPQ thành lập ngày 22/12/1944'],
  ['w1_01', '22/12'],
  ['w1_01', '22-12'],
  ['w1_01', '22.12'],
  ['w1_01', 'ngày 22/12'],
  ['w1_01', 'ngày 22-12'],
  ['w1_01', 'ngay 22 thang 12'],
  ['w1_01', '22/12 hàng năm'],
  ['w2_11', '7/5/1954'],
  ['w2_11', '07/05/1954'],
  ['w2_11', '07-05-1954'],
  ['w2_11', '7-5-1954'],
  ['w2_11', 'ngày 7 tháng 5 năm 1954'],
  ['w2_11', 'ngay 07 thang 05 nam 1954'],
  ['q16', '30/4/1975'],
  ['q16', '30-04-1975'],
  ['q16', '30.4.1975'],
  ['q16', 'ngày 30 tháng 4 năm 1975'],

  // Numbers & Years & Year ranges
  ['q05', '34'],
  ['q05', '34 chiến sĩ'],
  ['q05', '34 chiến sỹ'],
  ['q05', '34 nguoi'],
  ['q05', 'ba mươi tư chiến sĩ'],
  ['q07', '1989'],
  ['q07', 'năm 1989'],
  ['q07', 'từ năm 1989'],
  ['q22', '81'],
  ['q22', '81 ngay dem'],
  ['q22', '81 ngày đêm'],
  ['w1_13', '12'],
  ['w1_13', '12 ngày đêm'],
  ['w1_13', '12 ngay dem'],
  ['w2_10', '1945 - 1954'],
  ['w2_10', '1945-1954'],
  ['w2_10', 'từ 1945 đến 1954'],
  ['w2_10', 'từ năm 1945 đến năm 1954'],
  ['w2_10', '1945 -> 1954'],

  // Person names + titles + typos + missing diacritics
  ['q02', 'Võ Nguyên Giáp'],
  ['q02', 'vo nguyen giap'],
  ['q02', 'Đại tướng Võ Nguyên Giáp'],
  ['q02', 'Vo Nguyn Giap'],
  ['q02', 'Võ Nguyên Giapp'],
  ['q02', 'Võ Nguyên Gaip'],
  ['q03', 'phan dinh giot'],
  ['q03', 'Anh hùng Phan Đình Giót'],
  ['q03', 'Phan Đinh Goit'],
  ['q06', 'nguyễn viết xuân'],
  ['q06', 'nguyen viet xaun'],
  ['q08', 'bế văn đan'],
  ['q08', 'be van dan'],
  ['q09', 'tô vinh điện'],
  ['q09', 'to vinh dien'],
  ['q10', 'Phan Văn Giang'],
  ['q10', 'Đại Tướng Phan Văn Giang'],
  ['q10', 'phan van giag'],
  ['q11', 'le van tam'],
  ['q18', 'Bác Hồ'],
  ['q18', 'Do Bác Hồ đặt'],
  ['q18', 'Chủ tịch Hồ Chí Minh'],
  ['q18', 'ho chi minh'],
  ['q21', 'Trần Đại Nghĩa'],
  ['q21', 'Giáo sư Trần Đại Nghĩa'],
  ['q21', 'Đại tướng Trần Đại Nghĩa'],
  ['q21', 'tran dai ngia'],
  ['w1_07', 'Nguyễn Thị Minh Khai'],
  ['w1_07', 'nguyen thi minh khia'],
  ['w1_09', 'Nguyễn Thị Định'],
  ['w1_09', 'nguyễn thị đinh'],
  ['w1_09', 'nguyễn thị địnhh'],
  ['w1_09', 'nguyen thi dih'],
  ['w1_10', 'Yến Thanh'],
  ['w1_10', 'nhà thơ yến thanh'],
  ['w1_10', 'Nguyễn Thanh Bính'],
  ['w1_14', 'Nguyễn Thị Thứ'],
  ['w1_14', 'Mẹ Thứ'],
  ['w1_14', 'Mẹ Việt Nam anh hùng Nguyễn Thị Thứ'],
  ['w1_15', 'Nguyễn Thị Út'],
  ['w1_15', 'Chị Út Tịch'],
  ['w1_15', 'ut tich'],
  ['w2_12', 'Lê Đức Anh'],
  ['w2_12', 'Đại tướng Lê Đức Anh'],
  ['w2_15', 'Văn Tiến Dũng'],
  ['w2_15', 'dai tuong van tien dung'],

  // Texts, acronyms, quotes, decrees
  ['q13', 'Báo QĐND'],
  ['q13', 'Báo Quân đội nhân dân'],
  ['q13', 'bao qdnd'],
  ['q20', 'Rừng Trần Hưng Đạo'],
  ['q20', 'khu rung tran hung dao'],
  ['q23', 'Quyết thắng'],
  ['q23', 'quyet thangg'],
  ['q23', 'queyt thang'],
  ['q23', 'Dòng chữ "Quyết thắng"'],
  ['q24', 'Củ Chi'],
  ['q24', 'Địa đạo Củ Chi'],
  ['q24', 'dia dao cu chi'],
  ['q26', 'Thánh Gióng'],
  ['q26', 'Phù Đổng Thiên Vương'],
  ['q27', 'Quảng Bình'],
  ['q27', 'tỉnh Quảng Bình'],
  ['q28', 'Điện Biên Phủ'],
  ['q28', 'Chiến dịch Điện Biên Phủ'],
  ['q29', 'Hồ Chí Minh'],
  ['q29', 'Chiến dịch Hồ Chí Minh'],
  ['q30', 'Đội VNTTGPQ'],
  ['q30', 'VNTTGPQ'],
  ['q30', 'Đội Việt Nam tuyên truyền giải phóng quân'],
  ['w1_03', 'Những ngôi sao xa xôi'],
  ['w1_03', 'nhung ngoi sao xa xoi'],
  ['w1_06', 'Việt Nam muôn năm!'],
  ['w1_06', 'Hồ Chí Minh muôn năm!'],
  ['w1_06', 'Hãy nhớ lấy lời tôi'],
  ['w1_06', 'Hãy nhớ lấy lời tôi! Đả đảo đế quốc Mỹ! Hồ Chí Minh muôn năm! Việt Nam muôn năm!'],
  ['w1_11', 'Khát vọng tuổi trẻ'],
  ['w1_11', 'khat vong tuoi tre'],
  ['w1_12', 'Núi Đôi'],
  ['w1_12', 'bài thơ núi đôi'],
  ['w2_02', 'Công khai và nửa công khai'],
  ['w2_02', 'công khai, nửa công khai là chủ yếu'],
  ['w2_03', 'thêm dòng chữ Quyết thắng màu vàng ở phía trên bên trái'],
  ['w2_03', 'có chữ Quyết thắng ở góc trên bên trái'],
  ['w2_03', 'Quyết thắng'],
  ['w2_04', 'Quảng Bình quê ta ơi'],
  ['w2_05', 'Hội nghị Giơ-ne-vơ'],
  ['w2_05', 'giơ-ne-vơ về Đông Dương'],
  ['w2_05', 'gionevo'],
  ['w2_05', 'Geneva'],
  ['w2_06', 'Quốc học Huế'],
  ['w2_06', 'Trường Quốc học Huế'],
  ['w2_07', 'Sắc lệnh 110/SL'],
  ['w2_07', '110/SL'],
  ['w2_07', '110-sl'],
  ['w2_07', 'sac lenh so 110 sl'],
  ['w2_08', 'Chiến thắng Điện Biên Phủ'],
  ['w2_08', 'Điện Biên Phủ 1954'],
  ['w2_13', 'Tây Nguyên'],
  ['w2_13', 'Chiến dịch Tây Nguyên'],
  ['w2_14', 'Huyện Nguyên Bình, tỉnh Cao Bằng'],
  ['w2_14', 'Cao Bằng'],
  ['w2_14', 'Nguyên Bình, Cao Bằng'],
  ['w2_17', 'Mặt trận dân chủ chống Nhật'],

  // Compound & Ordered List
  ['q15', '34 chiến sĩ, đại tướng Võ Nguyên Giáp chỉ huy'],
  ['q15', 'Võ Nguyên Giáp - 34 chiến sĩ'],
  ['q15', '34 nguoi do dong chi Vo Nguyen Giap chi huy'],
  ['q25', 'Phay Khắt,Nà Ngần'],
  ['q25', 'Phai Khắt và Nà Ngần'],
  ['q25', 'Nà Ngần, Phai Khắt'],
  ['q25', 'phai khat na ngan'],
  ['w1_02', '1944, Tiến quân ca'],
  ['w1_02', 'Tiến quân ca (năm 1944)'],
  ['w1_02', 'nam 1944 bai tien quan ca'],
  ['w1_04', '1972, Hà Nội'],
  ['w1_04', 'năm 1972 tại Hà Nội và Hải Phòng'],
  ['w1_04', 'Hà Nội - 1972'],
  ['w1_05', '2 cấp: Binh nhì và Binh nhất'],
  ['w1_05', 'Binh nhất, Binh nhì'],
  ['w1_05', 'binh nhi va binh nhat'],
  ['w1_08', 'Trần Hưng Đạo, Nguyễn Huệ, Võ Nguyên Giáp'],
  ['w1_08', 'Võ Nguyên Giáp, Quang Trung, Trần Quốc Tuấn'],
  ['w1_08', 'Trần Hưng Đạo và Võ Nguyên Giáp'],
  ['w2_01', 'Bắc Sơn - Nam Kỳ - Đô Lương'],
  ['w2_01', 'Bac Son, Nam Ki, Do Luong'],
  ['w2_01', 'Khởi nghĩa Bắc Sơn -> Khởi nghĩa Nam Kỳ -> Binh biến Đô Lương'],
  ['w2_16', 'Lục quân, Hải quân, Phòng không'],
  ['w2_16', 'Hải quân, Lục quân, Phòng không - Không quân']
];

for (const [id, answer] of positiveCases) {
  test(`ACCEPT [${id}] "${answer}"`, () => {
    const res = grade(answer, byId[id]);
    assert.strictEqual(res.correct, true, `Expected ACCEPT for [${id}] "${answer}", got: ${JSON.stringify(res)}`);
  });
}

// 4. Negative rejection tests (anti-false-positive guards!)
const negativeCases = [
  ['q01', '22/12', true], // missing year -> must fail with hint
  ['q01', '22/12/1945', true], // wrong year -> must fail with hint
  ['q01', '23/12/1944', false],
  ['q05', '33', false],
  ['q05', '35', false],
  ['q05', '34 hoặc 35', false],
  ['q07', '1988', false],
  ['q07', '1990', false],
  ['q22', '82 ngày đêm', false],
  ['w1_13', '11 ngày đêm', false],
  ['w1_09', 'Nguyễn Thị Bình', false], // Critical confusable name check!
  ['q11', 'Lê Văn Năm', false],       // Critical confusable name check!
  ['q02', 'Võ Văn Giáp', false],
  ['q03', 'Phan Văn Giót', false],
  ['w2_07', '111/SL', false],
  ['w2_01', 'Nam Kỳ - Bắc Sơn - Đô Lương', true], // Wrong order -> hint!
  ['w2_10', '1954 - 1945', true],                 // Reversed year range -> hint!
  ['q25', 'Phai Khắt', true],                     // Partial compound -> hint!
  ['q15', '34 chiến sĩ', true],                   // Partial compound -> hint!
  ['w1_02', '1944', true],                        // Partial compound -> hint!
  ['w1_05', '2 cấp', false],                      // Missing rank names!
  ['w1_08', 'Trần Hưng Đạo', true],               // Only 1 general -> hint!
  ['q01', '', false]
];

for (const [id, answer, expectHint] of negativeCases) {
  test(`REJECT [${id}] "${answer}"`, () => {
    const res = grade(answer, byId[id]);
    assert.strictEqual(res.correct, false, `Expected REJECT for [${id}] "${answer}", got: ${JSON.stringify(res)}`);
    if (expectHint) {
      assert(res.hint, `Expected helpful hint for [${id}] "${answer}", got none`);
    }
  });
}

console.log(`\n=== Grader Test Summary: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
