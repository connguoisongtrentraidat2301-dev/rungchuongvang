/**
 * Smart Vietnamese Answer Grader for Fill-in-the-Blank Exams.
 * Handles:
 * - Date formats: 22/12, 22-12, 22.12, ngày 22 tháng 12 năm 1944, 07/05/1954, 22121944...
 * - Year & year-range formats: 1989, năm 1989, 1945-1954, từ năm 1945 đến năm 1954...
 * - Number formats + Vietnamese spoken numbers + unit words (34, 34 chiến sĩ, 81 ngày đêm...)
 * - Diacritics-insensitive & old/new orthography (Mỹ/Mĩ, Sỹ/Sĩ, Kỳ/Kì, Phay/Phai, đ/d...)
 * - Bounded Damerau-Levenshtein typo tolerance (transpositions, dropped/doubled letters)
 * - Strict protection against false positives on digits and confusable names (Định vs Bình, Tám vs Năm)
 * - Compound multi-part answers in any order, ordered sequences, and decree codes (110/SL)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AnswerGrader = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const QUALITY_RANK = { wrong: 0, fuzzy: 1, normalized: 2, exact: 3 };

  const PERSON_TITLES = [
    'anh hung luc luong vu trang nhan dan',
    'anh hung luc luong vu trang',
    'anh hung llvtnd',
    'anh hung llvt',
    'anh hung lao dong',
    'anh hung liet si',
    'anh hung liet sy',
    'anh hung thieu nien',
    'me viet nam anh hung',
    'me vn anh hung',
    'giao su vien si thieu tuong',
    'giao su thieu tuong',
    'giao su vien si',
    'nu thieu tuong',
    'tong tu lenh',
    'pho tong tu lenh',
    'dai tuong',
    'thuong tuong',
    'trung tuong',
    'thieu tuong',
    'tuong quan',
    'nu anh hung',
    'nu tuong',
    'chu tich',
    'giao su',
    'vien si',
    'tien si',
    'nha tho',
    'nha van',
    'nhac si',
    'anh hung',
    'liet si',
    'liet sy',
    'dong chi',
    'chi huy truong',
    'doi truong',
    'tuong',
    'gs ts',
    'gs',
    'ts',
    'bac',
    'co',
    'chi',
    'anh',
    'ong',
    'ba',
    'me'
  ];

  const PERSON_SENTENCE_FILLERS = [
    'dap an la',
    'dap an',
    'tra loi la',
    'tra loi',
    'cau tra loi la',
    'do la',
    'la do',
    'do',
    'la'
  ];

  const LEADING_FILLERS = [
    'dap an la',
    'dap an',
    'tra loi la',
    'tra loi',
    'cau tra loi la',
    'do la',
    'la do',
    'do',
    'la',
    'tai',
    'o tai',
    'o',
    'vao ngay',
    'vao nam',
    'vao',
    'tu nam',
    'tu',
    'nam',
    'ngay',
    'co them dong chu',
    'them dong chu',
    'co dong chu',
    'dong chu',
    'co chu',
    'chu',
    'bai hat',
    'ca khuc',
    'bai tho',
    'tac pham',
    'truyen ngan',
    'bai',
    'to bao',
    'bao',
    'hoi nghi',
    'chien dich',
    'chien thang',
    'khu rung',
    'rung',
    'truong thpt chuyen',
    'truong',
    'sac lenh so',
    'sac lenh',
    'tinh',
    'huyen',
    'dau tranh',
    'hinh thuc dau tranh',
    'hinh thuc',
    'phuong phap'
  ];

  const TRAILING_FILLERS = [
    'lam chi huy',
    'truc tiep chi huy',
    'chi huy',
    'la chu yeu',
    'chu yeu',
    'hang nam',
    'lich su',
    'dat ten',
    'dat'
  ];

  const VI_NUMBER_WORDS = {
    'hai': 2,
    'muoi hai': 12,
    'ba muoi tu': 34,
    'ba muoi bon': 34,
    'tam muoi mot': 81,
    'tam muoi mốt': 81
  };

  function normalizeUnicode(str) {
    return String(str || '').normalize('NFC').trim();
  }

  function stripDiacritics(str) {
    return normalizeUnicode(str)
      .replace(/[đĐ]/g, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  function normalizeViOrthography(asciiLower) {
    // Normalize i/y spelling variants (my/mi, sy/si, ky/ki, ly/li, hy/hi, phay/phai)
    return asciiLower
      .replace(/\bphay\b/g, 'phai')
      .replace(/\b([bcdfghklmnpqrstvxz]{1,3})y\b/g, '$1i')
      .replace(/\bqu[iy]\b/g, 'qui');
  }

  function cleanTextKeepAccents(str) {
    return normalizeUnicode(str)
      .toLowerCase()
      .replace(/[.,!?;:'"“”‘’()\[\]{}…–—\-_/\\|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanAscii(str) {
    return normalizeViOrthography(
      stripDiacritics(str)
        .replace(/[.,!?;:'"“”‘’()\[\]{}…–—\-_/\\|]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    );
  }

  function collapseRepeatedLetters(str) {
    // In Vietnamese, consecutive identical letters almost never occur legitimately (except rare loanwords)
    return str.replace(/([a-z])\1+/g, '$1');
  }

  /**
   * Optimal String Alignment (Damerau-Levenshtein) distance:
   * insertion, deletion, substitution, and adjacent transposition all cost 1.
   */
  function damerauLevenshtein(a, b) {
    const la = a.length;
    const lb = b.length;
    if (a === b) return 0;
    if (la === 0) return lb;
    if (lb === 0) return la;

    const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
    for (let i = 0; i <= la; i++) dp[i][0] = i;
    for (let j = 0; j <= lb; j++) dp[0][j] = j;

    for (let i = 1; i <= la; i++) {
      for (let j = 1; j <= lb; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let best = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          best = Math.min(best, dp[i - 2][j - 2] + 1);
        }
        dp[i][j] = best;
      }
    }
    return dp[la][lb];
  }

  function isAdjacentTransposition(a, b) {
    if (a.length !== b.length || a.length < 2) return false;
    const diffs = [];
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) diffs.push(i);
    }
    return (
      diffs.length === 2 &&
      diffs[1] === diffs[0] + 1 &&
      a[diffs[0]] === b[diffs[1]] &&
      a[diffs[1]] === b[diffs[0]]
    );
  }

  function stripPrefixList(text, list) {
    let cur = text.trim();
    let changed = true;
    while (changed) {
      changed = false;
      for (const prefix of list) {
        if (cur.startsWith(prefix + ' ')) {
          cur = cur.slice(prefix.length).trim();
          changed = true;
          break;
        }
      }
    }
    return cur;
  }

  function stripSuffixList(text, list) {
    let cur = text.trim();
    let changed = true;
    while (changed) {
      changed = false;
      for (const suffix of list) {
        if (cur.endsWith(' ' + suffix)) {
          cur = cur.slice(0, cur.length - suffix.length).trim();
          changed = true;
          break;
        }
      }
    }
    return cur;
  }

  function extractNumbers(str) {
    const matches = String(str || '').match(/\d+/g);
    return matches ? matches.map((n) => parseInt(n, 10)) : [];
  }

  function sameDigitMultiset(a, b) {
    const na = extractNumbers(a);
    const nb = extractNumbers(b);
    if (na.length !== nb.length) return false;
    for (let i = 0; i < na.length; i++) {
      if (na[i] !== nb[i]) return false;
    }
    return true;
  }

  function maxEditsForLength(len) {
    if (len <= 4) return 0;
    if (len <= 8) return 1;
    if (len <= 16) return 2;
    return Math.min(3, Math.floor(len * 0.16));
  }

  /**
   * Matches a single Vietnamese person name against a canonical answer name.
   * Strict guard on the given name (last token) so "Nguyễn Thị Bình" NEVER matches "Nguyễn Thị Định"
   * and "Lê Văn Năm" NEVER matches "Lê Văn Tám", while genuine typos pass.
   */
  function matchSinglePerson(rawInput, canonicalName) {
    const rawClean = cleanTextKeepAccents(rawInput);
    const targetClean = cleanTextKeepAccents(canonicalName);
    if (rawClean === targetClean) {
      return { correct: true, matchQuality: 'exact' };
    }

    const rawAscii = cleanAscii(rawInput);
    const targetAscii = cleanAscii(canonicalName);
    if (!rawAscii) return { correct: false, matchQuality: 'wrong' };

    if (rawAscii === targetAscii) {
      return { correct: true, matchQuality: 'normalized' };
    }

    // Try stripping leading/trailing sentence fillers & military/honorific titles
    const rawNoParen = cleanAscii(String(rawInput).replace(/\([^)]*\)/g, ' '));
    const baseInputs = rawNoParen && rawNoParen !== rawAscii ? [rawAscii, rawNoParen] : [rawAscii];

    const candSet = new Set();
    for (const base of baseInputs) {
      candSet.add(base);
      const stripped = stripSuffixList(stripPrefixList(base, PERSON_SENTENCE_FILLERS), TRAILING_FILLERS);
      if (stripped) candSet.add(stripped);
      const withoutTitles = stripSuffixList(stripPrefixList(stripped, PERSON_TITLES), TRAILING_FILLERS);
      if (withoutTitles) candSet.add(withoutTitles);
    }
    const candidates = [...candSet];

    const targetNoTitle = stripPrefixList(targetAscii, PERSON_TITLES);
    const targetForms = [targetAscii];
    if (targetNoTitle && targetNoTitle !== targetAscii) {
      targetForms.push(targetNoTitle);
    }

    for (const cand of candidates) {
      for (const target of targetForms) {
        if (cand === target) {
          return { correct: true, matchQuality: 'normalized' };
        }
        if (collapseRepeatedLetters(cand) === collapseRepeatedLetters(target)) {
          return { correct: true, matchQuality: 'fuzzy' };
        }

        const cWords = cand.split(' ').filter(Boolean);
        const tWords = target.split(' ').filter(Boolean);
        if (cWords.length !== tWords.length || cWords.length === 0) continue;

        let totalDist = 0;
        let allWordsOk = true;

        for (let i = 0; i < tWords.length; i++) {
          const cw = cWords[i];
          const tw = tWords[i];
          if (cw === tw) continue;

          const isLastWord = i === tWords.length - 1;
          const dist = damerauLevenshtein(cw, tw);
          const collapsedEq = collapseRepeatedLetters(cw) === collapseRepeatedLetters(tw);

          if (collapsedEq) {
            totalDist += 1;
            continue;
          }

          if (isLastWord) {
            // Given name guard!
            if (isAdjacentTransposition(cw, tw)) {
              totalDist += 1;
              continue;
            }
            // Must share first letter so "binh" != "dinh", "nam" != "tam"
            if (cw[0] !== tw[0]) {
              allWordsOk = false;
              break;
            }
            // For very short given names (<=3 chars like tam, dan, anh, thu, ut), forbid substitutions
            if (tw.length <= 3) {
              allWordsOk = false;
              break;
            }
            // For length >= 4 (giap, giot, dinh, xuan, dien, nghia, giang, troi, khai, thanh, dung)
            if (dist <= 1) {
              // Avoid replacing a consonant with a different consonant on 4-letter names unless it's deletion/insertion
              if (tw.length === 4 && cw.length === 4 && !isAdjacentTransposition(cw, tw)) {
                // Only allow vowel confusion (e.g., giap/giep? no, keep strict!) -> reject 4-char substitution
                allWordsOk = false;
                break;
              }
              totalDist += dist;
            } else {
              allWordsOk = false;
              break;
            }
          } else {
            // Family or middle name token
            if (tw.length <= 2) {
              if (dist > 0) {
                allWordsOk = false;
                break;
              }
            } else if (dist <= 1) {
              // Prevent 3-char family name confusion like "le" vs "vo" or "van" vs "thi"
              if (tw.length === 3 && cw.length === 3 && cw[0] !== tw[0] && !isAdjacentTransposition(cw, tw)) {
                allWordsOk = false;
                break;
              }
              totalDist += dist;
            } else {
              allWordsOk = false;
              break;
            }
          }
        }

        const maxTotal = tWords.length >= 4 ? 3 : 2;
        if (allWordsOk && totalDist <= maxTotal) {
          return { correct: true, matchQuality: totalDist === 0 ? 'normalized' : 'fuzzy' };
        }
      }
    }

    return { correct: false, matchQuality: 'wrong' };
  }

  function matchPerson(rawInput, rule) {
    let best = { correct: false, matchQuality: 'wrong' };
    for (const ans of rule.answers) {
      const res = matchSinglePerson(rawInput, ans);
      if (QUALITY_RANK[res.matchQuality] > QUALITY_RANK[best.matchQuality]) {
        best = res;
      }
    }
    return best;
  }

  /**
   * Matches a general text/phrase answer with diacritic forgiveness, filler stripping,
   * orthography normalization, and bounded Damerau-Levenshtein typo tolerance.
   */
  function matchSingleText(rawInput, canonicalText) {
    const rawKeep = cleanTextKeepAccents(rawInput);
    const targetKeep = cleanTextKeepAccents(canonicalText);
    if (!rawKeep) return { correct: false, matchQuality: 'wrong' };
    if (rawKeep === targetKeep) {
      return { correct: true, matchQuality: 'exact' };
    }

    const rawAscii = cleanAscii(rawInput);
    const targetAscii = cleanAscii(canonicalText);
    if (rawAscii === targetAscii) {
      return { correct: true, matchQuality: 'normalized' };
    }

    // Build candidate variants with parentheticals and leading/trailing fillers removed
    const candSet = new Set([rawAscii]);
    const rawNoParen = cleanAscii(String(rawInput).replace(/\([^)]*\)/g, ' '));
    if (rawNoParen) candSet.add(rawNoParen);
    for (const base of [...candSet]) {
      const strippedLead = stripPrefixList(base, LEADING_FILLERS);
      const strippedBoth = stripSuffixList(strippedLead, TRAILING_FILLERS);
      if (strippedLead) candSet.add(strippedLead);
      if (strippedBoth) candSet.add(strippedBoth);
    }

    const targetSet = new Set([targetAscii]);
    const tLead = stripPrefixList(targetAscii, LEADING_FILLERS);
    const tBoth = stripSuffixList(tLead, TRAILING_FILLERS);
    if (tLead.length >= 4) targetSet.add(tLead);
    if (tBoth.length >= 4) targetSet.add(tBoth);

    for (const cand of candSet) {
      if (!cand) continue;
      for (const target of targetSet) {
        if (cand === target) {
          return { correct: true, matchQuality: 'normalized' };
        }
      }
    }

    // Fuzzy check (only if digits match exactly — never fuzzy-edit numbers!)
    for (const cand of candSet) {
      if (!cand) continue;
      for (const target of targetSet) {
        if (!sameDigitMultiset(cand, target)) continue;
        if (collapseRepeatedLetters(cand) === collapseRepeatedLetters(target)) {
          return { correct: true, matchQuality: 'fuzzy' };
        }

        const cWords = cand.split(' ').filter(Boolean);
        const tWords = target.split(' ').filter(Boolean);
        // Prevent drastically different lengths from matching
        if (Math.abs(cWords.length - tWords.length) > 1) continue;

        // Also allow matching when user omitted hyphens/spaces (e.g. "gionevo" vs "gio ne vo")
        const candCompact = cand.replace(/\s+/g, '');
        const targetCompact = target.replace(/\s+/g, '');
        if (candCompact === targetCompact) {
          return { correct: true, matchQuality: 'normalized' };
        }

        const maxEdits = maxEditsForLength(target.length);
        if (maxEdits > 0) {
          const dist = damerauLevenshtein(cand, target);
          if (dist <= maxEdits) {
            // Extra safeguard for short 2-word phrases (len <= 8): avoid swapping a key word into a different word
            if (target.length <= 8 && cWords.length === tWords.length) {
              const lastC = cWords[cWords.length - 1];
              const lastT = tWords[tWords.length - 1];
              if (lastC !== lastT && lastC[0] !== lastT[0] && !isAdjacentTransposition(lastC, lastT)) {
                continue;
              }
            }
            return { correct: true, matchQuality: 'fuzzy' };
          }
          // Compact fuzzy for hyphenated loanwords like "gio-ne-vo" -> "gionev"
          if (target.includes(' ') && candCompact.length >= 6) {
            const cDist = damerauLevenshtein(candCompact, targetCompact);
            if (cDist <= Math.min(1, maxEdits)) {
              return { correct: true, matchQuality: 'fuzzy' };
            }
          }
        }
      }
    }

    return { correct: false, matchQuality: 'wrong' };
  }

  function matchText(rawInput, rule) {
    let best = { correct: false, matchQuality: 'wrong' };
    for (const ans of rule.answers) {
      const res = matchSingleText(rawInput, ans);
      if (QUALITY_RANK[res.matchQuality] > QUALITY_RANK[best.matchQuality]) {
        best = res;
      }
    }
    return best;
  }

  /**
   * Parses Vietnamese dates in virtually any common typing style:
   * - 22/12/1944, 22-12-1944, 22.12.1944, 22 12 1944
   * - 07/05/1954, 7-5-1954, 7/5/54
   * - ngày 22 tháng 12 năm 1944, 22 thang 12 nam 1944, 22 thg 12 1944
   * - 22121944, 07051954, 30041975
   * - 22/12, 22-12, 22.12, ngày 22 tháng 12
   */
  function parseVietnameseDate(rawInput) {
    const ascii = stripDiacritics(rawInput).replace(/\s+/g, ' ').trim();
    if (!ascii) return null;

    // 1. Explicit "ngay D thang M nam Y"
    let m = ascii.match(/(?:^|\b)(?:ngay\s*)?(\d{1,2})\s*(?:thang|thg|th)\s*(\d{1,2})\s*(?:nam\s*)?(\d{4})\b/);
    if (m) {
      return { day: +m[1], month: +m[2], year: +m[3], hasYear: true };
    }

    // 2. Separated D/M/YYYY or D-M-YYYY or D.M.YYYY or D\M\YYYY or D M YYYY
    m = ascii.match(/(?:^|[^\d])(\d{1,2})\s*[/\\\-\.\s]\s*(\d{1,2})\s*[/\\\-\.\s]\s*(\d{4})(?:[^\d]|$)/);
    if (m) {
      return { day: +m[1], month: +m[2], year: +m[3], hasYear: true };
    }

    // 3. Separated D/M/YY (2-digit year like 22/12/44 or 30/4/75)
    m = ascii.match(/(?:^|[^\d])(\d{1,2})\s*[/\\\-\.]\s*(\d{1,2})\s*[/\\\-\.]\s*(\d{2})(?:[^\d]|$)/);
    if (m) {
      const yy = +m[3];
      return { day: +m[1], month: +m[2], year: yy >= 30 ? 1900 + yy : 2000 + yy, hasYear: true, shortYear: true };
    }

    // 4. Compact 8 digits: DDMMYYYY (e.g. 22121944, 07051954, 30041975)
    m = ascii.match(/(?:^|\b)(\d{2})(\d{2})(19\d{2}|20\d{2})(?:\b|$)/);
    if (m) {
      return { day: +m[1], month: +m[2], year: +m[3], hasYear: true, compact: true };
    }

    // 5. Day & month only: "ngay 22 thang 12"
    m = ascii.match(/(?:^|\b)(?:ngay\s*)?(\d{1,2})\s*(?:thang|thg|th)\s*(\d{1,2})\b/);
    if (m) {
      return { day: +m[1], month: +m[2], year: null, hasYear: false };
    }

    // 6. Day & month only: "22/12", "22-12", "22.12", "22\12"
    m = ascii.match(/(?:^|[^\d])(\d{1,2})\s*[/\\\-\.]\s*(\d{1,2})(?:[^\d]|$)/);
    if (m) {
      return { day: +m[1], month: +m[2], year: null, hasYear: false };
    }

    return null;
  }

  function matchDate(rawInput, rule) {
    const parsed = parseVietnameseDate(rawInput);
    if (!parsed) {
      return { correct: false, matchQuality: 'wrong' };
    }
    if (parsed.hasYear) {
      if (parsed.day === rule.day && parsed.month === rule.month && parsed.year === rule.year) {
        const canonical = `${rule.day}/${rule.month}/${rule.year}`;
        const rawTrim = normalizeUnicode(rawInput).toLowerCase().replace(/^ngày\s+/, '');
        const isExact = rawTrim === canonical;
        return {
          correct: true,
          matchQuality: isExact ? 'exact' : 'normalized'
        };
      }
      if (parsed.day === rule.day && parsed.month === rule.month && parsed.year !== rule.year) {
        return {
          correct: false,
          matchQuality: 'wrong',
          hint: `Đúng ngày/tháng (${rule.day}/${rule.month}) nhưng sai năm!`
        };
      }
      return { correct: false, matchQuality: 'wrong' };
    }

    if (parsed.day === rule.day && parsed.month === rule.month) {
      return {
        correct: false,
        matchQuality: 'wrong',
        hint: 'Bạn đã đúng ngày và tháng nhưng còn thiếu năm! Hãy ghi đủ ngày/tháng/năm.'
      };
    }
    return { correct: false, matchQuality: 'wrong' };
  }

  function matchDayMonth(rawInput, rule) {
    const parsed = parseVietnameseDate(rawInput);
    if (!parsed) {
      return { correct: false, matchQuality: 'wrong' };
    }
    if (parsed.day !== rule.day || parsed.month !== rule.month) {
      return { correct: false, matchQuality: 'wrong' };
    }
    if (parsed.hasYear) {
      if (Array.isArray(rule.allowedYears) && rule.allowedYears.includes(parsed.year)) {
        return { correct: true, matchQuality: 'normalized' };
      }
      return {
        correct: false,
        matchQuality: 'wrong',
        hint: `Ngày ${rule.day}/${rule.month} đúng nhưng năm ${parsed.year} chưa chính xác.`
      };
    }
    const canonical = `${rule.day}/${rule.month}`;
    const rawTrim = normalizeUnicode(rawInput).toLowerCase().replace(/^ngày\s+/, '');
    return {
      correct: true,
      matchQuality: rawTrim === canonical ? 'exact' : 'normalized'
    };
  }

  function matchYear(rawInput, rule) {
    const ascii = cleanAscii(rawInput);
    if (!ascii) return { correct: false, matchQuality: 'wrong' };
    const years = (rawInput.match(/\b\d{4}\b/g) || []).map((n) => parseInt(n, 10));
    if (years.length === 0) return { correct: false, matchQuality: 'wrong' };
    // Reject if user wrote multiple conflicting years
    const uniqueYears = [...new Set(years)];
    if (uniqueYears.length === 1 && uniqueYears[0] === rule.year) {
      const exact = ascii === String(rule.year) || ascii === `nam ${rule.year}`;
      return { correct: true, matchQuality: exact ? 'exact' : 'normalized' };
    }
    return { correct: false, matchQuality: 'wrong' };
  }

  function matchYearRange(rawInput, rule) {
    const years = (rawInput.match(/\b\d{4}\b/g) || []).map((n) => parseInt(n, 10));
    if (years.length === 2 && years[0] === rule.start && years[1] === rule.end) {
      const rawTrim = cleanTextKeepAccents(rawInput);
      const isExact = rawTrim === `từ năm ${rule.start} đến năm ${rule.end}` || rawTrim === `${rule.start} ${rule.end}`;
      return { correct: true, matchQuality: isExact ? 'exact' : 'normalized' };
    }
    if (years.length === 2 && years[0] === rule.end && years[1] === rule.start) {
      return {
        correct: false,
        matchQuality: 'wrong',
        hint: 'Hai mốc năm bị đảo ngược thứ tự (hãy viết từ năm bắt đầu đến năm kết thúc).'
      };
    }
    return { correct: false, matchQuality: 'wrong' };
  }

  function matchNumber(rawInput, rule) {
    const ascii = cleanAscii(rawInput);
    if (!ascii) return { correct: false, matchQuality: 'wrong' };

    const nums = extractNumbers(rawInput);
    if (nums.length > 0) {
      const unique = [...new Set(nums)];
      if (unique.length === 1 && unique[0] === rule.value) {
        // Ensure remaining words aren't unrelated wrong text (like "34 con voi")
        const rest = ascii.replace(/\b\d+\b/g, '').replace(/\s+/g, ' ').trim();
        if (!rest) return { correct: true, matchQuality: 'exact' };
        const allowedUnits = (rule.unitWords || []).map(cleanAscii);
        const allowedFillers = [
          'co', 'gom', 'gom co', 'la', 'trong', 'khoang', 'tong cong', 'tat ca',
          'suot', 'dien ra', 'dien ra trong', 'ban dau', 'luc dau'
        ];
        let rem = rest;
        for (const u of [...allowedUnits, ...allowedFillers].sort((a, b) => b.length - a.length)) {
          if (u) rem = rem.replace(new RegExp(`\\b${u}\\b`, 'g'), ' ');
        }
        rem = rem.replace(/\s+/g, ' ').trim();
        if (!rem || rem.length <= 4) {
          return { correct: true, matchQuality: 'normalized' };
        }
        // Check if remaining word is a typo of one of the unitWords (e.g. "ngay dme", "chien sy")
        for (const u of allowedUnits) {
          if (u.length >= 4 && damerauLevenshtein(rem, u) <= 2) {
            return { correct: true, matchQuality: 'fuzzy' };
          }
        }
        // Still accept if it's a reasonable full sentence containing a valid unit word
        for (const u of allowedUnits) {
          if (u && rest.includes(u)) {
            return { correct: true, matchQuality: 'normalized' };
          }
        }
      }
      return { correct: false, matchQuality: 'wrong' };
    }

    // Check Vietnamese spoken number words (e.g. "ba mươi tư chiến sĩ")
    for (const [phrase, val] of Object.entries(VI_NUMBER_WORDS)) {
      if (val === rule.value && ascii.includes(cleanAscii(phrase))) {
        return { correct: true, matchQuality: 'normalized' };
      }
    }
    return { correct: false, matchQuality: 'wrong' };
  }

  function matchCode(rawInput, rule) {
    const rawKeep = cleanTextKeepAccents(rawInput);
    const rawAscii = cleanAscii(rawInput);
    if (!rawAscii) return { correct: false, matchQuality: 'wrong' };

    const rawCompact = rawAscii.replace(/\s+/g, '');
    const stripped = stripPrefixList(rawAscii, LEADING_FILLERS).replace(/\s+/g, '');

    for (const ans of rule.answers) {
      if (rawKeep === cleanTextKeepAccents(ans)) {
        return { correct: true, matchQuality: 'exact' };
      }
      const ansCompact = cleanAscii(ans).replace(/\s+/g, '');
      if (rawCompact === ansCompact || stripped === ansCompact) {
        return { correct: true, matchQuality: 'normalized' };
      }
    }
    return { correct: false, matchQuality: 'wrong' };
  }

  /**
   * Finds whether a sub-rule matches anywhere inside a sliding window of words in rawInput.
   * Returns { matched, quality, startToken, endToken }.
   */
  function findPartInInput(rawInput, subRule) {
    // Numeric / Year / Date sub-rules can check rawInput directly first
    if (subRule.type === 'year') {
      const res = matchYear(rawInput, subRule);
      if (res.correct) return { matched: true, quality: res.matchQuality, startToken: 0, endToken: 0 };
      // If compound has multiple numbers (unlikely here, e.g. "1944, Tiến quân ca" has only 1 year), check token-by-token
      const years = (rawInput.match(/\b\d{4}\b/g) || []).map((n) => parseInt(n, 10));
      if (years.includes(subRule.year)) {
        return { matched: true, quality: 'normalized', startToken: 0, endToken: 0 };
      }
      return { matched: false, quality: 'wrong' };
    }

    if (subRule.type === 'number') {
      const nums = extractNumbers(rawInput);
      if (nums.includes(subRule.value)) {
        // Make sure there isn't a conflicting different non-year number nearby
        const nonYearNums = nums.filter((n) => n < 1800 || n > 2100);
        const uniqueNonYear = [...new Set(nonYearNums)];
        if (uniqueNonYear.length === 1 && uniqueNonYear[0] === subRule.value) {
          return { matched: true, quality: 'normalized', startToken: 0, endToken: 0 };
        }
      }
      // Check Vietnamese spoken words
      const ascii = cleanAscii(rawInput);
      for (const [phrase, val] of Object.entries(VI_NUMBER_WORDS)) {
        if (val === subRule.value && ascii.includes(cleanAscii(phrase))) {
          return { matched: true, quality: 'normalized', startToken: 0, endToken: 0 };
        }
      }
      return { matched: false, quality: 'wrong' };
    }

    // For person or text sub-rules: try splitting by delimiters AND sliding word windows
    const fullAscii = cleanAscii(rawInput);
    const tokens = fullAscii.split(' ').filter(Boolean);
    if (tokens.length === 0) return { matched: false, quality: 'wrong' };

    // Determine expected word count range from subRule.answers
    const answerLengths = (subRule.answers || []).map((a) => cleanAscii(a).split(' ').filter(Boolean).length);
    const minW = Math.max(1, Math.min(...answerLengths) - 1);
    const maxW = Math.min(tokens.length, Math.max(...answerLengths) + 2);

    let best = { matched: false, quality: 'wrong', startToken: -1, endToken: -1 };

    // 1. Try explicit segments first
    const segments = rawInput
      .split(/[,;+\n:/&]|(?:\s[-–—]\s)|\bvà\b|\bva\b|\bvới\b|\bvoi\b/i)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const seg of segments) {
      const res = evaluateRule(seg, subRule);
      if (res.correct && QUALITY_RANK[res.matchQuality] > QUALITY_RANK[best.quality]) {
        const segFirst = cleanAscii(seg).split(' ')[0];
        const pos = Math.max(0, tokens.indexOf(segFirst));
        best = { matched: true, quality: res.matchQuality, startToken: pos, endToken: pos };
      }
    }
    if (best.matched && best.quality === 'exact') return best;

    // 2. Sliding word window over normalized tokens (handles "Phai Khắt Nà Ngần" with no separator!)
    for (let start = 0; start < tokens.length; start++) {
      for (let len = minW; len <= maxW && start + len <= tokens.length; len++) {
        const slice = tokens.slice(start, start + len).join(' ');
        const res = evaluateRule(slice, subRule);
        if (res.correct && QUALITY_RANK[res.matchQuality] > QUALITY_RANK[best.quality]) {
          best = { matched: true, quality: res.matchQuality, startToken: start, endToken: start + len - 1 };
        }
      }
    }

    return best;
  }

  function matchCompound(rawInput, rule) {
    if (!cleanAscii(rawInput)) {
      return { correct: false, matchQuality: 'wrong' };
    }
    const matchedParts = [];
    const missingLabels = [];
    let minQuality = 'exact';

    for (const part of rule.parts) {
      const found = findPartInInput(rawInput, part.rule);
      if (found.matched) {
        matchedParts.push(part);
        if (QUALITY_RANK[found.quality] < QUALITY_RANK[minQuality]) {
          minQuality = found.quality;
        }
      } else {
        missingLabels.push(part.label);
      }
    }

    if (missingLabels.length === 0) {
      return {
        correct: true,
        matchQuality: minQuality === 'exact' ? 'normalized' : minQuality
      };
    }

    if (matchedParts.length > 0) {
      return {
        correct: false,
        matchQuality: 'wrong',
        hint: `Gần đúng! Bạn đã nêu được ${matchedParts.length}/${rule.parts.length} ý (còn thiếu: ${missingLabels.join(', ')}).`
      };
    }

    return { correct: false, matchQuality: 'wrong' };
  }

  function matchOrderedList(rawInput, rule) {
    const tokens = cleanAscii(rawInput).split(' ').filter(Boolean);
    if (tokens.length === 0) return { correct: false, matchQuality: 'wrong' };

    const positions = [];
    let minQuality = 'exact';
    let foundCount = 0;

    for (const itemAliases of rule.items) {
      const subRule = { type: 'text', answers: itemAliases };
      const found = findPartInInput(rawInput, subRule);
      if (found.matched) {
        foundCount++;
        positions.push(found.startToken);
        if (QUALITY_RANK[found.quality] < QUALITY_RANK[minQuality]) {
          minQuality = found.quality;
        }
      } else {
        positions.push(-1);
      }
    }

    if (foundCount < rule.items.length) {
      if (foundCount > 0) {
        return {
          correct: false,
          matchQuality: 'wrong',
          hint: `Bạn mới nêu đúng ${foundCount}/${rule.items.length} mốc sự kiện.`
        };
      }
      return { correct: false, matchQuality: 'wrong' };
    }

    // Verify strictly increasing token start positions
    let inOrder = true;
    for (let i = 1; i < positions.length; i++) {
      if (positions[i] <= positions[i - 1]) {
        inOrder = false;
        break;
      }
    }

    if (!inOrder) {
      return {
        correct: false,
        matchQuality: 'wrong',
        hint: 'Bạn đã nêu đúng đủ tên các cuộc khởi nghĩa nhưng chưa đúng thứ tự thời gian (từ trước đến sau)!'
      };
    }

    return {
      correct: true,
      matchQuality: minQuality === 'exact' ? 'normalized' : minQuality
    };
  }

  function matchKeywords(rawInput, rule) {
    const ascii = cleanAscii(rawInput);
    if (!ascii) return { correct: false, matchQuality: 'wrong' };
    let worstQuality = 'normalized';

    for (const kw of rule.required) {
      const kwAscii = cleanAscii(kw);
      if (ascii.includes(kwAscii)) continue;
      // Try sliding window fuzzy match for the keyword phrase
      const found = findPartInInput(rawInput, { type: 'text', answers: [kw] });
      if (!found.matched) {
        return { correct: false, matchQuality: 'wrong' };
      }
      if (QUALITY_RANK[found.quality] < QUALITY_RANK[worstQuality]) {
        worstQuality = found.quality;
      }
    }
    return { correct: true, matchQuality: worstQuality };
  }

  function evaluateRule(rawInput, rule) {
    if (!rawInput || !String(rawInput).trim()) {
      return { correct: false, matchQuality: 'wrong', empty: true };
    }
    switch (rule.type) {
      case 'date':
        return matchDate(rawInput, rule);
      case 'day_month':
        return matchDayMonth(rawInput, rule);
      case 'year':
        return matchYear(rawInput, rule);
      case 'year_range':
        return matchYearRange(rawInput, rule);
      case 'number':
        return matchNumber(rawInput, rule);
      case 'person':
        return matchPerson(rawInput, rule);
      case 'text':
        return matchText(rawInput, rule);
      case 'code':
        return matchCode(rawInput, rule);
      case 'compound':
        return matchCompound(rawInput, rule);
      case 'ordered_list':
        return matchOrderedList(rawInput, rule);
      case 'keywords':
        return matchKeywords(rawInput, rule);
      case 'any_of': {
        let best = { correct: false, matchQuality: 'wrong' };
        let bestHint = null;
        for (const opt of rule.options) {
          const res = evaluateRule(rawInput, opt);
          if (res.correct && QUALITY_RANK[res.matchQuality] > QUALITY_RANK[best.matchQuality]) {
            best = res;
          } else if (!res.correct && res.hint && !bestHint) {
            bestHint = res.hint;
          }
        }
        if (!best.correct && bestHint) best.hint = bestHint;
        return best;
      }
      default:
        return { correct: false, matchQuality: 'wrong' };
    }
  }

  /**
   * Public API: grade(userInput, question)
   * Returns { correct, matchQuality, empty, label, hint }
   */
  function grade(userInput, question) {
    const raw = String(userInput || '').trim();
    if (!raw) {
      return {
        correct: false,
        empty: true,
        matchQuality: 'wrong',
        label: 'Chưa trả lời',
        hint: null
      };
    }

    const res = evaluateRule(raw, question.grading);

    // Upgrade exact check against displayAnswer for compound/ordered/normalized wins
    if (res.correct && cleanTextKeepAccents(raw) === cleanTextKeepAccents(question.displayAnswer)) {
      res.matchQuality = 'exact';
    }

    let label = 'Chưa chính xác';
    if (res.correct) {
      if (res.matchQuality === 'exact') label = 'Chính xác tuyệt đối';
      else if (res.matchQuality === 'normalized') label = 'Chính xác (chấp nhận cách viết / định dạng)';
      else label = 'Chính xác (chấp nhận lỗi gõ chữ nhỏ)';
    }

    return {
      correct: Boolean(res.correct),
      empty: false,
      matchQuality: res.matchQuality,
      label,
      hint: res.hint || null
    };
  }

  return {
    grade,
    parseVietnameseDate,
    stripDiacritics,
    cleanAscii,
    damerauLevenshtein
  };
});
