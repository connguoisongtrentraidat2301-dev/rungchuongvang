(function () {
  'use strict';

  const STORAGE_HISTORY_KEY = 'rcv_2212_history_v1';
  const STORAGE_CUSTOM_Q_KEY = 'rcv_2212_custom_questions_v1';
  const STORAGE_NAME_KEY = 'rcv_2212_student_name_v1';

  const { PACKS, MEDIA_NOTES, QUESTIONS: BASE_QUESTIONS } = window.QUIZ_DATA;
  const { grade } = window.AnswerGrader;

  // ==================== STATE ====================
  let customQuestions = loadJSON(STORAGE_CUSTOM_Q_KEY, []);
  let historyRecords = loadJSON(STORAGE_HISTORY_KEY, []);

  const setupState = {
    packId: 'all',
    mode: 'practice', // 'practice' | 'exam'
    count: 'all',
    timeLimitMin: 0,
    shuffle: false,
    studentName: localStorage.getItem(STORAGE_NAME_KEY) || ''
  };

  let session = null; // Active or finished exam session
  let timerInterval = null;
  let reviewFilter = 'all';
  let bankSourceFilter = 'all';
  let bankSearchQuery = '';
  let hideBankAnswers = false;
  let confirmCallback = null;
  let currentView = 'setup';
  let navStack = ['setup'];
  let lastCheckedAt = 0;

  // ==================== DOM REFS ====================
  const $ = (id) => document.getElementById(id);

  const views = {
    setup: $('viewSetup'),
    active: $('viewActive'),
    result: $('viewResult'),
    bank: $('viewBank'),
    history: $('viewHistory')
  };

  // ==================== HELPERS ====================
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }

  function getAllQuestions() {
    return [...BASE_QUESTIONS, ...customQuestions];
  }

  function getPackQuestions(packId) {
    const all = getAllQuestions();
    const filtered = all.filter((q) => q.packs.includes(packId));
    return filtered.sort((a, b) => {
      const oa = a.order && a.order[packId] != null ? a.order[packId] : 9999;
      const ob = b.order && b.order[packId] != null ? b.order[packId] : 9999;
      return oa - ob;
    });
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTime(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatDateTime(ts) {
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())} • ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  }

  function hasAddedAnswer(q) {
    return Array.isArray(q.sources) && q.sources.some((s) => s.addedAnswer);
  }

  // ==================== NAVIGATION & BROWSER HISTORY ====================
  function renderViewVisibility(viewKey) {
    currentView = viewKey;
    Object.entries(views).forEach(([k, el]) => {
      el.classList.toggle('active', k === viewKey);
    });
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      const target = tab.dataset.view;
      const isExamGroup = target === 'exam' && (viewKey === 'setup' || viewKey === 'active' || viewKey === 'result');
      tab.classList.toggle('active', isExamGroup || target === viewKey);
    });
    if (viewKey === 'bank') renderBankView();
    if (viewKey === 'history') renderHistoryView();
    if (viewKey === 'setup') updateResumeBanner();
    if (viewKey === 'active' && session && !session.finished) {
      startTimer();
      renderActiveQuestion();
      renderNavigator();
    } else if (viewKey !== 'active') {
      stopTimer();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showView(viewKey, options = {}) {
    const { replace = false, fromPopState = false } = options;

    // Guard if navigating to a view whose session no longer exists
    if ((viewKey === 'active' || viewKey === 'result') && !session) {
      viewKey = 'setup';
    }
    if (viewKey === 'active' && session && session.finished) {
      viewKey = 'result';
    }

    if (!fromPopState) {
      if (replace) {
        navStack[navStack.length - 1] = viewKey;
        try {
          window.history.replaceState({ view: viewKey }, '', `#${viewKey}`);
        } catch {
          // Ignore if history API is restricted
        }
      } else if (viewKey !== currentView) {
        navStack.push(viewKey);
        try {
          window.history.pushState({ view: viewKey }, '', `#${viewKey}`);
        } catch {
          // Ignore if history API is restricted
        }
      }
    }

    renderViewVisibility(viewKey);
  }

  function goBack() {
    if (navStack.length > 1) {
      window.history.back();
    } else {
      showView('setup', { replace: true });
    }
  }

  window.addEventListener('popstate', (e) => {
    // Close open modals first on Back
    if (!$('confirmModal').classList.contains('hidden')) {
      closeConfirmModal();
    }
    if (!$('customQModal').classList.contains('hidden')) {
      closeCustomQModal();
    }

    if (navStack.length > 1) navStack.pop();
    const targetFromState = e.state && e.state.view;
    const hashView = (window.location.hash || '').replace(/^#/, '');
    const candidate = targetFromState || (views[hashView] ? hashView : navStack[navStack.length - 1] || 'setup');
    showView(candidate, { fromPopState: true });
  });

  function updateResumeBanner() {
    const banner = $('resumeBanner');
    if (session && !session.finished) {
      const filled = session.answers.filter((a) => a.trim()).length;
      $('resumeBannerMeta').textContent = `(${session.packName} • Câu ${session.currentIndex + 1}/${session.questions.length} • ${filled} câu đã điền)`;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  // ==================== SETUP RENDER ====================
  function updateGlobalCounts() {
    const allCount = getPackQuestions('all').length;
    const sheetCount = getPackQuestions('sheet').length;
    const word1Count = getPackQuestions('word1').length;
    const word2Count = getPackQuestions('word2').length;

    $('statTotal').textContent = allCount;
    $('statSheet').textContent = sheetCount;
    $('statWord1').textContent = word1Count;
    $('statWord2').textContent = word2Count;
    $('bankCountBadge').textContent = allCount;

    const histBadge = $('historyCountBadge');
    if (historyRecords.length > 0) {
      histBadge.textContent = historyRecords.length;
      histBadge.classList.remove('hidden');
    } else {
      histBadge.classList.add('hidden');
    }

    const filterBtns = document.querySelectorAll('#bankSourceFilters .filter-pill');
    filterBtns.forEach((btn) => {
      if (btn.dataset.source === 'sheet') btn.textContent = `Google Sheet (${sheetCount})`;
      if (btn.dataset.source === 'word1') btn.textContent = `File Word 1 (${word1Count})`;
      if (btn.dataset.source === 'word2') btn.textContent = `File Word 2 (${word2Count})`;
    });
  }

  function renderPackCards() {
    const wrap = $('packList');
    wrap.innerHTML = '';

    for (const pack of PACKS) {
      const count = getPackQuestions(pack.id).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pack-card${setupState.packId === pack.id ? ' active' : ''}`;
      btn.dataset.packId = pack.id;
      btn.innerHTML = `
        <div class="pack-card-top">
          <span class="pack-name">${escapeHtml(pack.name)}</span>
          <span class="pack-meta">
            <span class="pill pill-gold">${count} câu</span>
          </span>
        </div>
        <p class="pack-desc">${escapeHtml(pack.description)}</p>
      `;
      btn.addEventListener('click', () => {
        setupState.packId = pack.id;
        renderPackCards();
      });
      wrap.appendChild(btn);
    }
  }

  // ==================== EXAM SESSION ====================
  function startSession(customQuestionSubset = null, customLabel = null) {
    stopTimer();
    const packObj = PACKS.find((p) => p.id === setupState.packId) || PACKS[0];
    let pool = customQuestionSubset ? [...customQuestionSubset] : getPackQuestions(setupState.packId);

    if (setupState.shuffle && !customQuestionSubset) {
      pool = shuffleArray(pool);
    }
    if (!customQuestionSubset && setupState.count !== 'all') {
      const limit = parseInt(setupState.count, 10);
      if (limit > 0 && limit < pool.length) {
        pool = pool.slice(0, limit);
      }
    }

    const nameVal = $('studentNameInput').value.trim();
    setupState.studentName = nameVal;
    localStorage.setItem(STORAGE_NAME_KEY, nameVal);

    session = {
      id: `ses_${Date.now()}`,
      packId: packObj.id,
      packName: customLabel || packObj.name,
      mode: setupState.mode,
      instantCheck: setupState.mode === 'practice',
      studentName: nameVal,
      timeLimitSec: setupState.timeLimitMin * 60,
      startedAt: Date.now(),
      elapsedSec: 0,
      finished: false,
      currentIndex: 0,
      streak: 0,
      maxStreak: 0,
      questions: pool,
      answers: pool.map(() => ''),
      checked: pool.map(() => false),
      results: pool.map(() => null),
      flagged: pool.map(() => false),
      manualOverrides: pool.map(() => false)
    };

    $('activePackTitle').textContent = session.packName;
    syncInstantModeUI();

    showView('active');
  }

  function syncInstantModeUI() {
    if (!session) return;
    const isInstant = Boolean(session.instantCheck);
    $('instantCheckToggle').checked = isInstant;
    $('activeModeBadge').textContent = isInstant ? 'Trả lời & xem ngay' : 'Thi giấu đáp án';
    $('streakDisplay').classList.toggle('hidden', !isInstant);
    document.querySelectorAll('.practice-only').forEach((el) => el.classList.toggle('hidden', !isInstant));
    $('shortcutTip').innerHTML = isInstant
      ? 'Nhấn <strong>Enter</strong> để trả lời &amp; xem kết quả ngay (nhấn <strong>Enter</strong> lần nữa để sang câu tiếp) • <strong>Ctrl + ← / →</strong> để chuyển câu'
      : 'Nhấn <strong>Enter</strong> để lưu &amp; sang câu tiếp (bật <strong>Enter chấm ngay</strong> ở góc trên nếu muốn xem kết quả tức thì) • <strong>Ctrl + ← / →</strong> để chuyển câu';
  }

  function startTimer() {
    stopTimer();
    updateTimerDisplay();
    timerInterval = setInterval(() => {
      if (!session || session.finished) return;
      session.elapsedSec += 1;
      updateTimerDisplay();
      if (session.timeLimitSec > 0 && session.elapsedSec >= session.timeLimitSec) {
        finishSession(true);
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function updateTimerDisplay() {
    if (!session) return;
    const pill = $('timerDisplay');
    if (session.timeLimitSec > 0) {
      const remaining = Math.max(0, session.timeLimitSec - session.elapsedSec);
      $('timerText').textContent = formatTime(remaining);
      pill.classList.toggle('warning', remaining <= 60);
    } else {
      $('timerText').textContent = formatTime(session.elapsedSec);
      pill.classList.remove('warning');
    }
  }

  function renderActiveQuestion() {
    if (!session) return;
    const idx = session.currentIndex;
    const q = session.questions[idx];
    const total = session.questions.length;
    const isInstant = Boolean(session.instantCheck);
    const isChecked = session.checked[idx];
    const res = session.results[idx];

    $('qNumberBadge').textContent = `Câu ${idx + 1} / ${total}`;
    $('qCategoryBadge').textContent = q.category || 'Truyền thống 22/12';

    const sourcesWrap = $('qSourcesWrap');
    sourcesWrap.innerHTML = (q.sources || [])
      .map((s) => {
        const extra = s.addedAnswer ? ' • Đã bổ sung ĐA' : '';
        const cls = s.addedAnswer ? 'pill pill-gold' : 'pill pill-muted';
        return `<span class="${cls}">${escapeHtml(s.label + extra)}</span>`;
      })
      .join('');

    const flagBtn = $('flagQuestionBtn');
    flagBtn.classList.toggle('flagged', session.flagged[idx]);
    flagBtn.querySelector('span').textContent = session.flagged[idx] ? 'Đã đánh dấu' : 'Xem lại';

    $('qPromptText').textContent = q.prompt;
    const quoteEl = $('qQuoteText');
    if (q.quote) {
      quoteEl.textContent = q.quote;
      quoteEl.classList.remove('hidden');
    } else {
      quoteEl.classList.add('hidden');
    }

    const input = $('answerInput');
    input.value = session.answers[idx];
    input.classList.remove('input-correct', 'input-wrong');
    $('clearInputBtn').classList.toggle('hidden', !input.value);

    $('prevQuestionBtn').disabled = idx === 0;
    $('nextQuestionBtn').disabled = idx === total - 1;

    // Feedback panel handling
    const fb = $('feedbackPanel');
    const nextPracticeBtn = $('practiceNextBtn');
    const checkBtn = $('checkAnswerBtn');

    if (isInstant && isChecked && res) {
      const effectiveCorrect = res.correct || session.manualOverrides[idx];
      input.classList.add(effectiveCorrect ? 'input-correct' : 'input-wrong');

      fb.classList.remove('hidden', 'is-correct', 'is-fuzzy', 'is-wrong');
      if (effectiveCorrect) {
        fb.classList.add(res.matchQuality === 'exact' || session.manualOverrides[idx] ? 'is-correct' : 'is-fuzzy');
      } else {
        fb.classList.add('is-wrong');
      }

      let statusText = res.label;
      if (session.manualOverrides[idx] && !res.correct) {
        statusText = '✓ Đã ghi nhận đúng (thủ công)';
      } else if (effectiveCorrect) {
        statusText = `✓ ${res.label}`;
      } else {
        statusText = `✕ ${res.label}`;
      }
      $('feedbackStatus').textContent = statusText;

      const overrideBtn = $('practiceOverrideBtn');
      if (!res.correct && !res.empty) {
        overrideBtn.classList.remove('hidden');
        overrideBtn.textContent = session.manualOverrides[idx] ? 'Hoàn tác ghi nhận' : 'Ghi nhận đúng (thủ công)';
      } else {
        overrideBtn.classList.add('hidden');
      }

      const fbHint = $('feedbackHint');
      if (!effectiveCorrect && res.hint) {
        fbHint.textContent = `Gợi ý: ${res.hint}`;
        fbHint.classList.remove('hidden');
      } else {
        fbHint.classList.add('hidden');
      }

      $('feedbackCanonical').textContent = q.displayAnswer;
      $('feedbackExplanation').textContent = q.explanation || '';

      checkBtn.classList.add('hidden');
      nextPracticeBtn.classList.remove('hidden');
      nextPracticeBtn.textContent = idx === total - 1 ? 'Xem kết quả cuối cùng ↵' : 'Câu tiếp theo ↵';
    } else {
      fb.classList.add('hidden');
      nextPracticeBtn.classList.add('hidden');
      checkBtn.classList.remove('hidden');
      checkBtn.textContent = isInstant
        ? 'Trả lời ngay ↵'
        : idx === total - 1
          ? 'Lưu & Nộp bài ↵'
          : 'Lưu & Câu tiếp ↵';
    }

    updateProgressStats();
    input.focus();
  }

  function updateProgressStats() {
    if (!session) return;
    const total = session.questions.length;
    const filled = session.answers.filter((a) => a.trim().length > 0).length;
    const pct = total ? Math.round((filled / total) * 100) : 0;

    $('examProgressFill').style.width = `${pct}%`;
    $('examProgressText').textContent = `${filled} / ${total} câu đã điền`;
    $('navAnsweredSummary').textContent = `${filled}/${total}`;
    $('streakText').textContent = session.streak;
  }

  function renderNavigator() {
    if (!session) return;
    const grid = $('questionNavGrid');
    grid.innerHTML = '';
    const isInstant = Boolean(session.instantCheck);

    session.questions.forEach((_, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-num';
      btn.textContent = idx + 1;

      if (idx === session.currentIndex) btn.classList.add('current');
      if (session.flagged[idx]) btn.classList.add('flagged');

      if (isInstant && session.checked[idx] && session.results[idx]) {
        const ok = session.results[idx].correct || session.manualOverrides[idx];
        btn.classList.add(ok ? 'correct' : 'wrong');
      } else if (session.answers[idx].trim()) {
        btn.classList.add('answered');
      }

      btn.addEventListener('click', () => {
        saveCurrentInput();
        session.currentIndex = idx;
        renderActiveQuestion();
        renderNavigator();
      });
      grid.appendChild(btn);
    });
  }

  function saveCurrentInput() {
    if (!session) return;
    const idx = session.currentIndex;
    const val = $('answerInput').value;
    if (session.answers[idx] !== val) {
      session.answers[idx] = val;
      // If user edits answer after checking, reset checked flag so Enter re-checks immediately
      if (session.instantCheck && session.checked[idx]) {
        session.checked[idx] = false;
        session.results[idx] = null;
        session.manualOverrides[idx] = false;
        $('feedbackPanel').classList.add('hidden');
        $('practiceNextBtn').classList.add('hidden');
        $('checkAnswerBtn').classList.remove('hidden');
        $('checkAnswerBtn').textContent = 'Trả lời ngay ↵';
        $('answerInput').classList.remove('input-correct', 'input-wrong');
      }
    }
  }

  function advanceToNextQuestion() {
    if (!session) return;
    if (session.currentIndex < session.questions.length - 1) {
      session.currentIndex += 1;
      renderActiveQuestion();
      renderNavigator();
    } else {
      finishSession(true);
    }
  }

  function handleAnswerSubmit(e) {
    if (e) e.preventDefault();
    if (!session) return;
    const idx = session.currentIndex;
    const val = $('answerInput').value;
    session.answers[idx] = val;

    if (session.instantCheck) {
      // If already checked and unchanged: 2nd Enter advances (with 350ms guard so accidental double-Enter never skips!)
      if (session.checked[idx]) {
        if (Date.now() - lastCheckedAt < 350) return;
        advanceToNextQuestion();
        return;
      }

      const res = grade(val, session.questions[idx]);
      session.checked[idx] = true;
      session.results[idx] = res;
      lastCheckedAt = Date.now();

      if (res.correct) {
        session.streak += 1;
        session.maxStreak = Math.max(session.maxStreak, session.streak);
      } else {
        session.streak = 0;
      }

      renderActiveQuestion();
      renderNavigator();
    } else {
      // Blind exam mode: move next or prompt finish on last question
      if (idx < session.questions.length - 1) {
        session.currentIndex += 1;
        renderActiveQuestion();
        renderNavigator();
      } else {
        requestFinishExam();
      }
    }
  }

  function requestFinishExam() {
    if (!session) return;
    saveCurrentInput();
    const emptyCount = session.answers.filter((a) => !a.trim()).length;
    if (emptyCount > 0) {
      openConfirmModal(
        `Bạn còn <strong>${emptyCount} câu chưa điền đáp án</strong>. Bạn có chắc chắn muốn nộp bài và chấm điểm ngay không?`,
        () => finishSession(true)
      );
    } else {
      finishSession(true);
    }
  }

  function finishSession(saveToHistory) {
    if (!session) return;
    stopTimer();
    session.finished = true;

    // Grade every question
    session.questions.forEach((q, idx) => {
      session.results[idx] = grade(session.answers[idx], q);
      session.checked[idx] = true;
    });

    const summary = computeSessionSummary();
    if (saveToHistory) {
      const record = {
        id: session.id,
        timestamp: Date.now(),
        studentName: session.studentName || 'Thí sinh',
        packId: session.packId,
        packName: session.packName,
        mode: session.mode,
        elapsedSec: session.elapsedSec,
        total: summary.total,
        correct: summary.correctTotal,
        score10: summary.score10,
        wrongIds: summary.wrongIds
      };
      historyRecords = [record, ...historyRecords].slice(0, 30);
      saveJSON(STORAGE_HISTORY_KEY, historyRecords);
      updateGlobalCounts();
    }

    reviewFilter = 'all';
    showView('result');
    renderResultView();
  }

  function computeSessionSummary() {
    let exact = 0;
    let flex = 0;
    let wrong = 0;
    let empty = 0;
    const wrongIds = [];

    session.questions.forEach((q, idx) => {
      const r = session.results[idx];
      const overridden = session.manualOverrides[idx];
      if (overridden || r.correct) {
        if (r.matchQuality === 'exact' && !overridden) exact++;
        else flex++;
      } else if (r.empty) {
        empty++;
        wrongIds.push(q.id);
      } else {
        wrong++;
        wrongIds.push(q.id);
      }
    });

    const total = session.questions.length;
    const correctTotal = exact + flex;
    const score10 = total ? Number(((correctTotal / total) * 10).toFixed(1)) : 0;
    const pct = total ? Math.round((correctTotal / total) * 100) : 0;

    return { total, exact, flex, wrong, empty, correctTotal, score10, pct, wrongIds };
  }

  function renderResultView() {
    if (!session) return;
    const s = computeSessionSummary();

    $('resultScore10').textContent = s.score10.toFixed(1);
    const circumference = 2 * Math.PI * 52;
    const offset = circumference * (1 - s.pct / 100);
    const ring = $('resultRingCircle');
    ring.style.strokeDasharray = `${circumference}`;
    ring.style.strokeDashoffset = `${offset}`;
    ring.style.stroke = s.pct >= 80 ? '#15803d' : s.pct >= 50 ? '#c68d17' : '#a61c1c';

    let rank = 'Cần ôn luyện thêm';
    if (s.pct === 100) rank = 'Rung Chuông Vàng — Xuất sắc tuyệt đối!';
    else if (s.pct >= 90) rank = 'Xuất sắc';
    else if (s.pct >= 75) rank = 'Giỏi';
    else if (s.pct >= 50) rank = 'Đạt yêu cầu';

    $('resultRankPill').textContent = rank;
    const who = session.studentName ? `${session.studentName} • ` : '';
    $('resultMetaTxt').textContent = `${who}${session.packName} • ${s.correctTotal}/${s.total} câu đúng (${s.pct}%) • Thời gian: ${formatTime(session.elapsedSec)}`;

    $('resCorrectExact').textContent = s.exact;
    $('resCorrectFlex').textContent = s.flex;
    $('resWrong').textContent = s.wrong;
    $('resEmpty').textContent = s.empty;

    const retryBtn = $('retryWrongBtn');
    if (s.wrongIds.length > 0) {
      retryBtn.textContent = `Làm lại ${s.wrongIds.length} câu chưa đúng`;
      retryBtn.classList.remove('hidden');
    } else {
      retryBtn.classList.add('hidden');
    }

    document.querySelectorAll('#reviewFilters .filter-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === reviewFilter);
    });

    renderReviewList();
  }

  function renderReviewList() {
    if (!session) return;
    const list = $('reviewList');
    list.innerHTML = '';

    let shown = 0;
    session.questions.forEach((q, idx) => {
      const r = session.results[idx];
      const overridden = session.manualOverrides[idx];
      const effectiveCorrect = r.correct || overridden;

      let statusType = 'wrong';
      if (effectiveCorrect) {
        statusType = r.matchQuality === 'exact' && !overridden ? 'exact' : 'flex';
      } else if (r.empty) {
        statusType = 'empty';
      }

      if (reviewFilter === 'wrong' && effectiveCorrect) return;
      if (reviewFilter === 'flex' && statusType !== 'flex') return;
      if (reviewFilter === 'exact' && statusType !== 'exact') return;

      shown++;
      const badgeMap = {
        exact: '<span class="pill pill-green">✓ Chính xác tuyệt đối</span>',
        flex: overridden && !r.correct
          ? '<span class="pill pill-green">✓ Ghi nhận đúng (thủ công)</span>'
          : `<span class="pill pill-amber">✓ ${escapeHtml(r.label)}</span>`,
        wrong: '<span class="pill pill-red">✕ Chưa chính xác</span>',
        empty: '<span class="pill pill-muted">— Bỏ trống</span>'
      };

      const item = document.createElement('div');
      item.className = `review-item status-${statusType}`;
      item.innerHTML = `
        <div class="review-item-top">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>Câu ${idx + 1}</strong>
            ${badgeMap[statusType]}
            ${hasAddedAnswer(q) ? '<span class="pill pill-gold">Đã bổ sung ĐA</span>' : ''}
          </div>
          ${!r.correct && !r.empty ? `
            <button type="button" class="btn btn-xs btn-outline js-override" data-idx="${idx}">
              ${overridden ? 'Hoàn tác ghi nhận' : 'Ghi nhận đúng'}
            </button>` : ''}
        </div>
        <p class="review-prompt">${escapeHtml(q.prompt)}</p>
        ${q.quote ? `<blockquote class="q-quote">${escapeHtml(q.quote)}</blockquote>` : ''}
        <div class="review-compare">
          <div class="rc-box">
            <small>Câu trả lời của bạn</small>
            <strong>${r.empty ? '<em style="color:var(--ink-muted)">Không nhập</em>' : escapeHtml(session.answers[idx])}</strong>
            ${!effectiveCorrect && r.hint ? `<div style="margin-top:4px;font-size:0.8rem;color:var(--amber)">${escapeHtml(r.hint)}</div>` : ''}
          </div>
          <div class="rc-box">
            <small>Đáp án chuẩn</small>
            <strong style="color:var(--green)">${escapeHtml(q.displayAnswer)}</strong>
          </div>
        </div>
        ${q.explanation ? `<p class="review-exp">${escapeHtml(q.explanation)}</p>` : ''}
      `;
      list.appendChild(item);
    });

    if (shown === 0) {
      list.innerHTML = '<div class="history-empty">Không có câu hỏi nào thuộc bộ lọc này.</div>';
    }

    list.querySelectorAll('.js-override').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        session.manualOverrides[idx] = !session.manualOverrides[idx];
        // Update most recent history record if it belongs to this session
        const histIdx = historyRecords.findIndex((h) => h.id === session.id);
        if (histIdx !== -1) {
          const s = computeSessionSummary();
          historyRecords[histIdx].correct = s.correctTotal;
          historyRecords[histIdx].score10 = s.score10;
          historyRecords[histIdx].wrongIds = s.wrongIds;
          saveJSON(STORAGE_HISTORY_KEY, historyRecords);
        }
        renderResultView();
      });
    });
  }

  // ==================== QUESTION BANK ====================
  function renderBankView() {
    renderMediaNotes();
    populateSandboxSelect();
    renderBankList();
  }

  function renderMediaNotes() {
    const wrap = $('mediaNotesList');
    wrap.innerHTML = MEDIA_NOTES.map(
      (m) => `
      <div class="media-note-row">
        <strong>${escapeHtml(m.ref)}:</strong> <em>${escapeHtml(m.raw)}</em>
        <div style="color:var(--ink-muted);margin-top:2px;">→ ${escapeHtml(m.note)}</div>
      </div>`
    ).join('');
  }

  function populateSandboxSelect() {
    const select = $('sandboxQuestionSelect');
    const prev = select.value;
    const list = getPackQuestions('all');
    select.innerHTML = list
      .map((q, i) => `<option value="${q.id}">${i + 1}. ${escapeHtml(q.prompt.slice(0, 78))}${q.prompt.length > 78 ? '…' : ''} [${escapeHtml(q.displayAnswer)}]</option>`)
      .join('');
    if (prev && list.some((q) => q.id === prev)) select.value = prev;
    runSandboxTest();
  }

  function runSandboxTest() {
    const qId = $('sandboxQuestionSelect').value;
    const val = $('sandboxTestInput').value;
    const out = $('sandboxOutput');
    const q = getAllQuestions().find((item) => item.id === qId);
    if (!q || !val.trim()) {
      out.className = 'sandbox-output';
      out.innerHTML = q
        ? `Đáp án chuẩn của câu đang chọn: <strong>${escapeHtml(q.displayAnswer)}</strong>. Hãy nhập thử biến thể ngày/tháng, không dấu hoặc lỗi gõ chữ ở trên!`
        : 'Hãy chọn một câu hỏi và nhập thử.';
      return;
    }

    const r = grade(val, q);
    if (r.correct) {
      out.className = `sandbox-output ${r.matchQuality === 'exact' ? 'ok' : 'fuzzy'}`;
      out.innerHTML = `<strong>✓ ĐƯỢC CHẤP NHẬN</strong> — ${escapeHtml(r.label)} (Đáp án chuẩn: <strong>${escapeHtml(q.displayAnswer)}</strong>)`;
    } else {
      out.className = 'sandbox-output bad';
      const extraHint = r.hint ? `<br/>Gợi ý: ${escapeHtml(r.hint)}` : '';
      out.innerHTML = `<strong>✕ CHƯA KHỚP</strong> — ${escapeHtml(r.label)} (Đáp án chuẩn: <strong>${escapeHtml(q.displayAnswer)}</strong>)${extraHint}`;
    }
  }

  function renderBankList() {
    let items;
    if (bankSourceFilter === 'added') {
      items = getPackQuestions('all').filter(hasAddedAnswer);
    } else {
      items = getPackQuestions(bankSourceFilter);
    }

    const qLower = window.AnswerGrader.cleanAscii(bankSearchQuery);
    if (qLower) {
      items = items.filter((q) => {
        const hay = window.AnswerGrader.cleanAscii(
          `${q.prompt} ${q.quote || ''} ${q.displayAnswer} ${q.explanation || ''} ${q.category || ''}`
        );
        return hay.includes(qLower);
      });
    }

    $('bankCountLine').textContent = `Hiển thị ${items.length} câu hỏi`;

    const list = $('bankList');
    if (items.length === 0) {
      list.innerHTML = '<div class="card history-empty">Không tìm thấy câu hỏi nào phù hợp với từ khóa.</div>';
      return;
    }

    list.innerHTML = items
      .map((q, idx) => {
        const sourcePills = (q.sources || [])
          .map((s) => `<span class="pill ${s.addedAnswer ? 'pill-gold' : 'pill-muted'}">${escapeHtml(s.label)}${s.addedAnswer ? ' • Mới bổ sung ĐA' : ''}</span>`)
          .join('');
        return `
          <article class="bank-item">
            <div class="bank-item-meta">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                <span class="pill pill-red">Câu ${idx + 1}</span>
                <span class="pill pill-olive">${escapeHtml(q.category || 'Truyền thống 22/12')}</span>
                ${sourcePills}
              </div>
              ${q.isCustom ? `<button type="button" class="btn btn-xs btn-ghost js-delete-custom" data-id="${q.id}">Xóa</button>` : ''}
            </div>
            <p class="bank-item-q">${escapeHtml(q.prompt)}</p>
            ${q.quote ? `<blockquote class="q-quote">${escapeHtml(q.quote)}</blockquote>` : ''}
            <div class="bank-answer-box${hideBankAnswers ? ' blurred' : ''}" title="${hideBankAnswers ? 'Di chuột để xem nhanh đáp án' : ''}">
              <strong>Đáp án:</strong> ${escapeHtml(q.displayAnswer)}
            </div>
            ${q.explanation ? `<p class="bank-exp">${escapeHtml(q.explanation)}</p>` : ''}
          </article>
        `;
      })
      .join('');

    list.querySelectorAll('.js-delete-custom').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        customQuestions = customQuestions.filter((c) => c.id !== id);
        saveJSON(STORAGE_CUSTOM_Q_KEY, customQuestions);
        updateGlobalCounts();
        renderPackCards();
        renderBankView();
      });
    });
  }

  function exportBankCSV() {
    const items = getPackQuestions('all');
    const escapeCsv = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = [
      ['STT', 'Nguồn', 'Bổ sung đáp án', 'Chủ đề', 'Câu hỏi', 'Đáp án chuẩn', 'Giải thích'].map(escapeCsv).join(',')
    ];
    items.forEach((q, idx) => {
      const src = (q.sources || []).map((s) => s.label).join(' | ');
      const added = hasAddedAnswer(q) ? 'Đã bổ sung' : 'Có sẵn';
      const promptFull = q.quote ? `${q.prompt}\n${q.quote}` : q.prompt;
      rows.push([idx + 1, src, added, q.category, promptFull, q.displayAnswer, q.explanation].map(escapeCsv).join(','));
    });

    const bom = '\uFEFF';
    const blob = new Blob([bom + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Bo_Cau_Hoi_Dap_An_22_12_Day_Du.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // ==================== HISTORY VIEW ====================
  function renderHistoryView() {
    const wrap = $('historyList');
    if (historyRecords.length === 0) {
      wrap.innerHTML = '<div class="history-empty">Chưa có lượt thi nào được lưu. Hãy bắt đầu bài thi đầu tiên của bạn!</div>';
      return;
    }

    wrap.innerHTML = historyRecords
      .map(
        (h) => `
      <div class="history-item">
        <div class="history-left">
          <div class="history-score">${Number(h.score10).toFixed(1)}</div>
          <div>
            <div class="history-title">${escapeHtml(h.packName)}</div>
            <div class="history-meta">
              ${escapeHtml(h.studentName)} • ${h.mode === 'practice' ? 'Luyện tập' : 'Thi thử'} •
              Đúng <strong>${h.correct}/${h.total}</strong> • ${formatTime(h.elapsedSec)} • ${formatDateTime(h.timestamp)}
            </div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${h.wrongIds && h.wrongIds.length > 0
            ? `<button type="button" class="btn btn-sm btn-primary js-retry-history" data-id="${h.id}">Ôn ${h.wrongIds.length} câu sai</button>`
            : '<span class="pill pill-green">Hoàn hảo 100%</span>'}
        </div>
      </div>`
      )
      .join('');

    wrap.querySelectorAll('.js-retry-history').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rec = historyRecords.find((h) => h.id === btn.dataset.id);
        if (!rec) return;
        const allMap = new Map(getAllQuestions().map((q) => [q.id, q]));
        const subset = (rec.wrongIds || []).map((id) => allMap.get(id)).filter(Boolean);
        if (subset.length > 0) {
          setupState.mode = 'practice';
          startSession(subset, `Ôn câu sai — ${rec.packName}`);
        }
      });
    });
  }

  // ==================== MODALS ====================
  function openConfirmModal(htmlMessage, onConfirm) {
    $('confirmModalMessage').innerHTML = htmlMessage;
    confirmCallback = onConfirm;
    $('confirmModal').classList.remove('hidden');
  }

  function closeConfirmModal() {
    $('confirmModal').classList.add('hidden');
    confirmCallback = null;
  }

  function openCustomQModal() {
    $('customQForm').reset();
    $('customQModal').classList.remove('hidden');
    $('customPrompt').focus();
  }

  function closeCustomQModal() {
    $('customQModal').classList.add('hidden');
  }

  // ==================== EVENT BINDING ====================
  function bindEvents() {
    // Topbar tabs
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.view;
        if (target === 'exam') {
          if (session && !session.finished) {
            showView('active');
          } else {
            showView('setup');
          }
        } else if (target === 'bank') {
          showView('bank');
        } else if (target === 'history') {
          showView('history');
        }
      });
    });

    $('brandHomeBtn').addEventListener('click', () => {
      if (session && !session.finished) {
        openConfirmModal('Bạn đang làm bài thi dở. Thoát về trang chủ?', () => {
          stopTimer();
          session = null;
          showView('setup');
        });
      } else {
        showView('setup');
      }
    });

    // Setup controls
    document.querySelectorAll('.mode-card').forEach((card) => {
      card.addEventListener('click', () => {
        setupState.mode = card.dataset.mode;
        document.querySelectorAll('.mode-card').forEach((c) => c.classList.toggle('active', c === card));
      });
    });

    $('questionCountSelect').addEventListener('change', (e) => {
      setupState.count = e.target.value;
    });

    $('timeLimitSelect').addEventListener('change', (e) => {
      setupState.timeLimitMin = parseInt(e.target.value, 10) || 0;
    });

    $('shuffleToggle').addEventListener('change', (e) => {
      setupState.shuffle = e.target.checked;
    });

    $('studentNameInput').value = setupState.studentName;

    $('startExamBtn').addEventListener('click', () => startSession());
    $('resumeExamBtn').addEventListener('click', () => {
      if (session && !session.finished) showView('active');
    });

    // Active exam controls
    $('answerForm').addEventListener('submit', handleAnswerSubmit);

    // Prevent IME composition Enter from submitting prematurely while typing Vietnamese
    $('answerInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.isComposing) {
        e.preventDefault();
      }
    });

    $('instantCheckToggle').addEventListener('change', (e) => {
      if (!session) return;
      session.instantCheck = e.target.checked;
      session.mode = session.instantCheck ? 'practice' : 'exam';
      syncInstantModeUI();
      renderActiveQuestion();
      renderNavigator();
    });

    $('answerInput').addEventListener('input', (e) => {
      $('clearInputBtn').classList.toggle('hidden', !e.target.value);
      saveCurrentInput();
      updateProgressStats();
      renderNavigator();
    });

    $('clearInputBtn').addEventListener('click', () => {
      const inp = $('answerInput');
      inp.value = '';
      $('clearInputBtn').classList.add('hidden');
      saveCurrentInput();
      renderActiveQuestion();
      renderNavigator();
      inp.focus();
    });

    $('prevQuestionBtn').addEventListener('click', () => {
      if (!session || session.currentIndex === 0) return;
      saveCurrentInput();
      session.currentIndex -= 1;
      renderActiveQuestion();
      renderNavigator();
    });

    $('nextQuestionBtn').addEventListener('click', () => {
      if (!session || session.currentIndex >= session.questions.length - 1) return;
      saveCurrentInput();
      session.currentIndex += 1;
      renderActiveQuestion();
      renderNavigator();
    });

    $('practiceNextBtn').addEventListener('click', () => {
      if (!session) return;
      if (session.currentIndex < session.questions.length - 1) {
        session.currentIndex += 1;
        renderActiveQuestion();
        renderNavigator();
      } else {
        finishSession(true);
      }
    });

    $('practiceOverrideBtn').addEventListener('click', () => {
      if (!session) return;
      const idx = session.currentIndex;
      session.manualOverrides[idx] = !session.manualOverrides[idx];
      renderActiveQuestion();
      renderNavigator();
    });

    $('flagQuestionBtn').addEventListener('click', () => {
      if (!session) return;
      const idx = session.currentIndex;
      session.flagged[idx] = !session.flagged[idx];
      renderActiveQuestion();
      renderNavigator();
    });

    $('finishExamBtn').addEventListener('click', requestFinishExam);

    // On-page Back buttons
    $('activeBackBtn').addEventListener('click', () => {
      saveCurrentInput();
      goBack();
    });
    $('resultBackBtn').addEventListener('click', goBack);
    $('bankBackBtn').addEventListener('click', goBack);
    $('historyBackBtn').addEventListener('click', goBack);

    // Keyboard shortcuts during exam (never hijack browser Alt+Left Back shortcut!)
    document.addEventListener('keydown', (e) => {
      const modalOpen =
        !$('confirmModal').classList.contains('hidden') ||
        !$('customQModal').classList.contains('hidden');

      if (e.key === 'Escape' && modalOpen) {
        closeConfirmModal();
        closeCustomQModal();
        return;
      }

      if (!session || session.finished || !views.active.classList.contains('active') || modalOpen) return;

      if (e.ctrlKey && e.key === 'ArrowRight') {
        e.preventDefault();
        $('nextQuestionBtn').click();
      } else if (e.ctrlKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        $('prevQuestionBtn').click();
      } else if (e.key === 'Enter' && !e.isComposing) {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        // If focus isn't on the input or another button, Enter submits/checks or advances!
        if (document.activeElement !== $('answerInput') && tag !== 'BUTTON' && tag !== 'A' && tag !== 'TEXTAREA') {
          e.preventDefault();
          handleAnswerSubmit();
        }
      }
    });

    // Result actions
    document.querySelectorAll('#reviewFilters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        reviewFilter = btn.dataset.filter;
        document.querySelectorAll('#reviewFilters .filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
        renderReviewList();
      });
    });

    $('retryWrongBtn').addEventListener('click', () => {
      if (!session) return;
      const s = computeSessionSummary();
      const wrongQs = session.questions.filter((q) => s.wrongIds.includes(q.id));
      if (wrongQs.length > 0) {
        startSession(wrongQs, `Ôn lại ${wrongQs.length} câu sai`);
      }
    });

    $('retakeSameBtn').addEventListener('click', () => {
      if (!session) return;
      setupState.packId = session.packId;
      startSession();
    });

    $('backToSetupBtn').addEventListener('click', () => {
      session = null;
      showView('setup');
    });

    // Bank controls
    $('bankSearchInput').addEventListener('input', (e) => {
      bankSearchQuery = e.target.value;
      renderBankList();
    });

    document.querySelectorAll('#bankSourceFilters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        bankSourceFilter = btn.dataset.source;
        document.querySelectorAll('#bankSourceFilters .filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
        renderBankList();
      });
    });

    $('toggleAnswersBtn').addEventListener('click', () => {
      hideBankAnswers = !hideBankAnswers;
      $('toggleAnswersBtn').textContent = hideBankAnswers ? 'Hiện lại tất cả đáp án' : 'Ẩn đáp án để tự nhẩm';
      renderBankList();
    });

    $('exportCsvBtn').addEventListener('click', exportBankCSV);
    $('addCustomQBtn').addEventListener('click', openCustomQModal);

    $('sandboxQuestionSelect').addEventListener('change', runSandboxTest);
    $('sandboxTestInput').addEventListener('input', runSandboxTest);

    // Custom question modal
    $('closeCustomQModal').addEventListener('click', closeCustomQModal);
    $('cancelCustomQBtn').addEventListener('click', closeCustomQModal);
    $('customQModal').addEventListener('click', (e) => {
      if (e.target === $('customQModal')) closeCustomQModal();
    });

    $('customQForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const prompt = $('customPrompt').value.trim();
      const answer = $('customAnswer').value.trim();
      if (!prompt || !answer) return;

      const aliases = $('customAliases')
        .value.split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const explanation = $('customExplanation').value.trim();

      const newQ = {
        id: `custom_${Date.now()}`,
        isCustom: true,
        packs: ['all', 'word1'],
        sources: [{ pack: 'word1', label: 'Tự bổ sung', addedAnswer: true }],
        category: 'Câu hỏi tự thêm',
        prompt,
        displayAnswer: answer,
        explanation,
        grading: { type: 'text', answers: [answer, ...aliases] }
      };

      customQuestions.push(newQ);
      saveJSON(STORAGE_CUSTOM_Q_KEY, customQuestions);
      closeCustomQModal();
      updateGlobalCounts();
      renderPackCards();
      renderBankView();
    });

    // History clear
    $('clearHistoryBtn').addEventListener('click', () => {
      if (historyRecords.length === 0) return;
      openConfirmModal('Xóa toàn bộ lịch sử thi đã lưu trên trình duyệt này?', () => {
        historyRecords = [];
        saveJSON(STORAGE_HISTORY_KEY, historyRecords);
        updateGlobalCounts();
        renderHistoryView();
      });
    });

    // Confirm modal
    $('closeConfirmModal').addEventListener('click', closeConfirmModal);
    $('confirmCancelBtn').addEventListener('click', closeConfirmModal);
    $('confirmModal').addEventListener('click', (e) => {
      if (e.target === $('confirmModal')) closeConfirmModal();
    });
    $('confirmOkBtn').addEventListener('click', () => {
      const cb = confirmCallback;
      closeConfirmModal();
      if (cb) cb();
    });
  }

  // ==================== INIT ====================
  function init() {
    updateGlobalCounts();
    renderPackCards();
    bindEvents();
    const initialHash = (window.location.hash || '').replace(/^#/, '');
    const initialView = initialHash === 'bank' || initialHash === 'history' ? initialHash : 'setup';
    showView(initialView, { replace: true });
  }

  init();
})();
