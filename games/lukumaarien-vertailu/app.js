/* Lukumäärien vertailu — Game Engine (Audio-Free, Zero Pop-In, Instant Pointerdown) */
(() => {
  const { MatikkaUI, MatikkaScheduler, MatikkaQuantities } = window;

  MatikkaUI.registerSW('../../sw.js');

  /* ========================================================================
     CONFIG OPTIONS
     ======================================================================== */
  const ROUND_LENGTH = 10;

  const RANGES = [
    { id: '1-5', label: '1–5', min: 1, max: 5, numbersOnly: false },
    { id: '1-10', label: '1–10', min: 1, max: 10, numbersOnly: false },
    { id: '5-10', label: '5–10', min: 5, max: 10, numbersOnly: false },
    { id: '1-20', label: '1–20', min: 1, max: 20, numbersOnly: true }
  ];

  const FORMATS = [
    { id: 'subgroups', label: 'Pisteet' },
    { id: 'dots', label: 'Lautaset' },
    { id: 'tenframe', label: 'Kymppiruudukko' },
    { id: 'fingers', label: 'Sormet' },
    { id: 'dice', label: 'Nopat' },
    { id: 'numeral', label: 'Numerot' }
  ];

  const TASKS = [
    { id: 'symbol', label: '> = <' },
    { id: 'more', label: 'Enemmän' },
    { id: 'less', label: 'Vähemmän' }
  ];

  const CROC_OPTIONS = [
    { id: 'off', label: 'Ei' },
    { id: 'on', label: 'Kyllä' }
  ];

  const MODES = [
    { id: 'player', label: 'iPad' },
    { id: 'teacher', label: 'Taulu' }
  ];

  // Retain & decode WebP assets into GPU memory during setup so gameplay has 0 pop-in
  const PRELOADED_ASSETS = [];
  if (typeof Image !== 'undefined') {
    for (const src of [
      '../../img/croc/croc-open.webp',
      '../../img/croc/croc-equal.webp',
      '../../img/karhu-win.webp'
    ]) {
      const img = new Image();
      img.decoding = 'sync';
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
      PRELOADED_ASSETS.push(img);
    }
  }

  // Nothing checked in Kuvat by default
  const config = {
    rangeId: '1-10',
    formats: new Set(),
    taskId: 'symbol',
    crocId: 'off',
    modeId: 'player'
  };

  /* ========================================================================
     FAST INSTANT TAP HELPER (pointerdown for 0ms iPad feel + keyboard support)
     ======================================================================== */
  function bindFastTap(node, handler) {
    if (!node) return;
    let lastTouchTime = 0;

    node.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button > 0) return;
      if (node.disabled) return;
      lastTouchTime = performance.now();
      e.preventDefault();
      node.classList.add('pressed');
      handler(e);
      setTimeout(() => node.classList.remove('pressed'), 90);
    });

    // Fallback for keyboard Enter/Space activation or synthetic clicks
    node.addEventListener('click', (e) => {
      if (performance.now() - lastTouchTime < 450) return;
      if (node.disabled) return;
      handler(e);
    });
  }

  /* ========================================================================
     DOM ELEMENTS
     ======================================================================== */
  const el = {
    setupScreen: document.getElementById('setup-screen'),
    gameScreen: document.getElementById('game-screen'),
    setupHome: document.getElementById('btn-setup-home'),
    setupRange: document.getElementById('setup-range'),
    setupFormat: document.getElementById('setup-format'),
    setupTask: document.getElementById('setup-task'),
    setupCroc: document.getElementById('setup-croc'),
    setupMode: document.getElementById('setup-mode'),
    btnStart: document.getElementById('btn-start'),

    progressDots: document.getElementById('progress-dots'),
    taskPill: document.getElementById('task-pill'),
    btnExit: document.getElementById('btn-exit'),

    cardLeft: document.getElementById('card-left'),
    cardRight: document.getElementById('card-right'),
    stimLeft: document.getElementById('stim-left'),
    stimRight: document.getElementById('stim-right'),
    badgeLeft: document.getElementById('badge-left'),
    badgeRight: document.getElementById('badge-right'),
    alignLeft: document.getElementById('align-left'),
    alignRight: document.getElementById('align-right'),

    compareSlot: document.getElementById('compare-slot'),
    slotPlaceholder: document.getElementById('slot-placeholder'),
    slotStick: document.getElementById('slot-stick'),
    slotCrocOpen: document.getElementById('slot-croc-open'),
    slotCrocEqual: document.getElementById('slot-croc-equal'),

    symbolBar: document.getElementById('symbol-bar'),
    symbolBtns: Array.from(document.querySelectorAll('#symbol-bar .sym-btn')),
    nextBar: document.getElementById('next-bar'),
    btnNext: document.getElementById('btn-next'),
    teacherBar: document.getElementById('teacher-bar'),
    btnGmReveal: document.getElementById('btn-gm-reveal'),
    btnGmNext: document.getElementById('btn-gm-next'),

    exitModal: document.getElementById('exit-modal'),
    btnModalCancel: document.getElementById('btn-modal-cancel'),
    btnModalConfirm: document.getElementById('btn-modal-confirm'),

    endScreen: document.getElementById('end-screen'),
    btnEndSetup: document.getElementById('btn-end-setup'),
    btnEndAgain: document.getElementById('btn-end-again')
  };

  /* ========================================================================
     STATIC ICONS & EXIT MODAL
     ======================================================================== */
  el.setupHome.innerHTML = MatikkaUI.ICON_HOME;
  el.btnNext.innerHTML = MatikkaUI.ICON_ARROW_RIGHT;
  el.btnGmNext.innerHTML = MatikkaUI.ICON_ARROW_RIGHT;

  MatikkaUI.wireExitModal({
    triggerBtn: el.btnExit,
    modal: el.exitModal,
    cancelBtn: el.btnModalCancel,
    confirmBtn: el.btnModalConfirm,
    onConfirm: returnToSetup
  });

  /* ========================================================================
     SYMBOL & SCAFFOLD RENDERERS
     ======================================================================== */
  const STICK_SVG = {
    gt: `<svg viewBox="0 0 100 100" class="rel-svg" aria-hidden="true"><polyline points="24,20 76,50 24,80"></polyline></svg>`,
    eq: `<svg viewBox="0 0 100 100" class="rel-svg" aria-hidden="true"><line x1="20" y1="36" x2="80" y2="36"></line><line x1="20" y1="64" x2="80" y2="64"></line></svg>`,
    lt: `<svg viewBox="0 0 100 100" class="rel-svg" aria-hidden="true"><polyline points="76,20 24,50 76,80"></polyline></svg>`
  };

  /* ThinkMath OT 7 1-to-1 aligned dot strip (> = < mode retry scaffold only) */
  function renderAlignStrip(n, maxRange) {
    const twoRows = maxRange > 10;
    const perRow = 10;
    const dotR = 7.5;
    const step = 22;
    const groupGap = 14;
    const padX = 12;
    const rowY1 = twoRows ? 14 : 16;
    const rowY2 = 38;
    const W = padX * 2 + (perRow - 1) * step + groupGap;
    const H = twoRows ? 52 : 32;

    let dots = '';
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const cx = padX + col * step + (col >= 5 ? groupGap : 0);
      const cy = row === 0 ? rowY1 : rowY2;
      dots += `<circle cx="${cx}" cy="${cy}" r="${dotR}" fill="#262A2F" />`;
    }

    return `<svg viewBox="0 0 ${W} ${H}" class="align-svg${twoRows ? ' two-row' : ''}" aria-hidden="true">${dots}</svg>`;
  }

  /* ========================================================================
     SETUP SCREEN — BUILT ONCE, TOGGLED IN PLACE (ZERO DOM REBUILD)
     ======================================================================== */
  const setupButtons = {
    range: [],
    format: [],
    task: [],
    croc: [],
    mode: []
  };

  function getRange() {
    return RANGES.find(r => r.id === config.rangeId) || RANGES[1];
  }

  function getActiveFormats() {
    const range = getRange();
    if (range.numbersOnly) {
      return ['numeral'];
    }
    return Array.from(config.formats);
  }

  function buildSingleSelect(container, options, onPick) {
    const btns = [];
    const frag = document.createDocumentFragment();
    for (const opt of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn';
      btn.dataset.val = opt.id;
      btn.textContent = opt.label;
      bindFastTap(btn, () => {
        onPick(opt.id);
        syncSetupState();
      });
      btns.push(btn);
      frag.appendChild(btn);
    }
    container.appendChild(frag);
    return btns;
  }

  function buildMultiSelect(container, options, setRef) {
    const btns = [];
    const frag = document.createDocumentFragment();
    for (const opt of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn';
      btn.dataset.val = opt.id;
      btn.textContent = opt.label;
      bindFastTap(btn, () => {
        if (btn.disabled || getRange().numbersOnly) return;
        if (setRef.has(opt.id)) {
          setRef.delete(opt.id);
        } else {
          setRef.add(opt.id);
        }
        syncSetupState();
      });
      btns.push(btn);
      frag.appendChild(btn);
    }
    container.appendChild(frag);
    return btns;
  }

  function syncSetupState() {
    const range = getRange();
    const isNumbersOnly = range.numbersOnly;

    for (const b of setupButtons.range) {
      const on = b.dataset.val === config.rangeId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }

    for (const b of setupButtons.format) {
      const val = b.dataset.val;
      const lockedOut = isNumbersOnly && val !== 'numeral';
      b.disabled = lockedOut;
      const on = isNumbersOnly ? (val === 'numeral') : config.formats.has(val);
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }

    for (const b of setupButtons.task) {
      const on = b.dataset.val === config.taskId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }

    for (const b of setupButtons.croc) {
      const on = b.dataset.val === config.crocId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }

    for (const b of setupButtons.mode) {
      const on = b.dataset.val === config.modeId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }

    el.btnStart.disabled = getActiveFormats().length === 0;
  }

  function initSetup() {
    setupButtons.range = buildSingleSelect(el.setupRange, RANGES, v => { config.rangeId = v; });
    setupButtons.format = buildMultiSelect(el.setupFormat, FORMATS, config.formats);
    setupButtons.task = buildSingleSelect(el.setupTask, TASKS, v => { config.taskId = v; });
    setupButtons.croc = buildSingleSelect(el.setupCroc, CROC_OPTIONS, v => { config.crocId = v; });
    setupButtons.mode = buildSingleSelect(el.setupMode, MODES, v => { config.modeId = v; });
    syncSetupState();
  }

  /* ========================================================================
     BALANCED PAIR GENERATOR (Equal pairs only in > = < mode)
     ======================================================================== */
  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function buildPairPool(range, allowEqual) {
    const { min, max } = range;
    const span = max - min;
    const equals = [];
    const close = [];
    const wide = [];

    for (let a = min; a <= max; a++) {
      if (allowEqual) equals.push(`${a}-${a}`);
      for (let b = a + 1; b <= max; b++) {
        const diff = b - a;
        if (diff <= (span <= 5 ? 1 : 2)) {
          close.push(`${a}-${b}`);
        } else {
          wide.push(`${a}-${b}`);
        }
      }
    }

    const picked = [];
    const addFrom = (src, count) => {
      const sh = shuffle(src);
      for (let i = 0; i < count && i < sh.length; i++) {
        picked.push(sh[i]);
      }
    };

    if (allowEqual) {
      // > = < mode: 2 equal (20%), 4 close (40%), 4 wider (40%)
      addFrom(equals, 2);
      addFrom(close, 4);
      addFrom(wide, 4);
    } else {
      // Enemmän / Vähemmän: strictly unequal pairs (5 close, 5 wider)
      addFrom(close, 5);
      addFrom(wide, 5);
    }

    const all = shuffle([...close, ...wide, ...(allowEqual ? equals : [])]);
    for (const k of all) {
      if (picked.length >= ROUND_LENGTH) break;
      if (!picked.includes(k)) picked.push(k);
    }

    return picked;
  }

  function pickFormatsForPair(active) {
    if (active.length <= 1) {
      const f = active[0] || 'numeral';
      return [f, f];
    }
    const left = active[Math.floor(Math.random() * active.length)];
    if (Math.random() < 0.68) {
      const others = active.filter(f => f !== left);
      const right = others[Math.floor(Math.random() * others.length)];
      return [left, right];
    }
    return [left, left];
  }

  /* ========================================================================
     GAME STATE
     ======================================================================== */
  let session = null;
  let phase = 'idle'; // 'answering' | 'retry' | 'verified'
  let leftVal = 1;
  let rightVal = 1;
  let leftFmt = 'numeral';
  let rightFmt = 'numeral';
  let correctRel = 'gt'; // 'gt' | 'eq' | 'lt'
  let hadMissThisTurn = false;
  let canAdvance = false;
  let lastSideBias = null;
  let sameSideStreak = 0;

  function pickSideLeftLarger() {
    let leftLarger = Math.random() < 0.5;
    if (sameSideStreak >= 2 && leftLarger === lastSideBias) {
      leftLarger = !leftLarger;
    }
    if (leftLarger === lastSideBias) {
      sameSideStreak += 1;
    } else {
      lastSideBias = leftLarger;
      sameSideStreak = 1;
    }
    return leftLarger;
  }

  function renderProgress() {
    const { completed, total } = session.progress();
    const dots = el.progressDots.children;
    if (dots.length !== total) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < total; i++) {
        const span = document.createElement('span');
        span.className = 'prog-dot';
        frag.appendChild(span);
      }
      el.progressDots.replaceChildren(frag);
    }
    for (let i = 0; i < total; i++) {
      const dot = el.progressDots.children[i];
      dot.classList.toggle('done', i < completed);
      dot.classList.toggle('current', i === completed);
    }
  }

  function syncDockVisualsForRound() {
    const useCroc = config.crocId === 'on';
    for (const btn of el.symbolBtns) {
      const stickEl = btn.querySelector('.sym-stick');
      const crocEl = btn.querySelector('.sym-croc');
      if (stickEl) stickEl.classList.toggle('hidden', useCroc);
      if (crocEl) crocEl.classList.toggle('hidden', !useCroc);
    }
  }

  function startRound() {
    const activeFormats = getActiveFormats();
    if (activeFormats.length === 0) return;

    const range = getRange();
    const allowEqual = config.taskId === 'symbol';
    const pool = buildPairPool(range, allowEqual);

    session = MatikkaScheduler.createSession({
      pool,
      roundLength: ROUND_LENGTH,
      maxExtraTurns: config.modeId === 'teacher' ? 0 : 4,
      maxRequeuesPerKey: 2
    });

    lastSideBias = null;
    sameSideStreak = 0;

    el.endScreen.classList.add('hidden');
    el.setupScreen.classList.add('hidden');
    el.gameScreen.classList.remove('hidden');
    el.gameScreen.classList.toggle('mode-teacher', config.modeId === 'teacher');

    if (config.taskId === 'more') {
      el.taskPill.textContent = 'Enemmän';
      el.taskPill.classList.remove('hidden');
    } else if (config.taskId === 'less') {
      el.taskPill.textContent = 'Vähemmän';
      el.taskPill.classList.remove('hidden');
    } else {
      el.taskPill.classList.add('hidden');
    }

    syncDockVisualsForRound();
    prepareTurn();
  }

  function returnToSetup() {
    phase = 'idle';
    canAdvance = false;
    el.endScreen.classList.add('hidden');
    el.gameScreen.classList.add('hidden');
    el.setupScreen.classList.remove('hidden');
  }

  function resetSlotVisuals() {
    const isCardTapTask = config.taskId !== 'symbol';
    el.compareSlot.classList.remove('filled', 'teacher', 'croc-filled');
    el.compareSlot.classList.toggle('quiet', isCardTapTask);

    el.slotPlaceholder.classList.toggle('hidden', isCardTapTask);
    el.slotStick.classList.add('hidden');
    el.slotCrocOpen.classList.add('hidden');
    el.slotCrocEqual.classList.add('hidden');
  }

  function showSlotVisual(rel, useCroc, isTeacher) {
    el.compareSlot.classList.remove('quiet');
    el.compareSlot.classList.add('filled');
    el.compareSlot.classList.toggle('teacher', isTeacher);
    el.compareSlot.classList.toggle('croc-filled', useCroc);

    el.slotPlaceholder.classList.add('hidden');
    el.slotStick.classList.add('hidden');
    el.slotCrocOpen.classList.add('hidden');
    el.slotCrocEqual.classList.add('hidden');

    if (!useCroc) {
      el.slotStick.innerHTML = STICK_SVG[rel] || STICK_SVG.eq;
      el.slotStick.classList.remove('hidden');
      return;
    }

    if (rel === 'eq') {
      el.slotCrocEqual.classList.remove('hidden');
    } else {
      // croc-open.webp opens RIGHT (<); mirror horizontally for LEFT (>)
      el.slotCrocOpen.classList.toggle('mirror', rel === 'gt');
      el.slotCrocOpen.classList.remove('hidden');
    }
  }

  function resetTurnUI() {
    const isPlayer = config.modeId === 'player';
    const isCardTap = isPlayer && config.taskId !== 'symbol';

    el.cardLeft.classList.remove('state-correct', 'state-teacher-focus', 'state-retry', 'state-wrong', 'pressed');
    el.cardRight.classList.remove('state-correct', 'state-teacher-focus', 'state-retry', 'state-wrong', 'pressed');
    el.cardLeft.classList.toggle('tappable', isCardTap);
    el.cardRight.classList.toggle('tappable', isCardTap);

    el.badgeLeft.classList.add('hidden');
    el.badgeRight.classList.add('hidden');
    el.badgeLeft.classList.remove('neutral', 'teacher');
    el.badgeRight.classList.remove('neutral', 'teacher');

    el.alignLeft.classList.add('hidden');
    el.alignRight.classList.add('hidden');

    resetSlotVisuals();

    for (const btn of el.symbolBtns) {
      btn.classList.remove('wrong', 'pressed');
      btn.disabled = false;
    }

    el.nextBar.classList.add('hidden');

    if (!isPlayer) {
      el.symbolBar.classList.add('hidden');
      el.teacherBar.classList.remove('hidden');
      el.btnGmReveal.classList.remove('hidden');
      el.btnGmNext.classList.add('hidden');
    } else if (config.taskId === 'symbol') {
      el.symbolBar.classList.remove('hidden');
      el.teacherBar.classList.add('hidden');
    } else {
      // Enemmän / Vähemmän: tap the card only, nothing in the dock until verified
      el.symbolBar.classList.add('hidden');
      el.teacherBar.classList.add('hidden');
    }
  }

  function prepareTurn() {
    const item = session.current();
    if (!item) {
      finishRound();
      return;
    }

    phase = 'answering';
    canAdvance = false;
    hadMissThisTurn = false;

    const [aStr, bStr] = String(item.key).split('-');
    const a = Number(aStr);
    const b = Number(bStr);

    if (a === b) {
      leftVal = a;
      rightVal = b;
      correctRel = 'eq';
    } else if (pickSideLeftLarger()) {
      leftVal = b;
      rightVal = a;
      correctRel = 'gt';
    } else {
      leftVal = a;
      rightVal = b;
      correctRel = 'lt';
    }

    const activeFormats = getActiveFormats();
    [leftFmt, rightFmt] = pickFormatsForPair(activeFormats);

    renderProgress();
    resetTurnUI();

    el.stimLeft.innerHTML = MatikkaQuantities.render(leftVal, leftFmt);
    el.stimRight.innerHTML = MatikkaQuantities.render(rightVal, rightFmt);
  }

  function enableAdvanceNextFrame() {
    canAdvance = false;
    requestAnimationFrame(() => {
      if (phase === 'verified') {
        canAdvance = true;
      }
    });
  }

  function showAlignScaffold() {
    const maxRange = getRange().max;
    el.alignLeft.innerHTML = renderAlignStrip(leftVal, maxRange);
    el.alignRight.innerHTML = renderAlignStrip(rightVal, maxRange);
    el.alignLeft.classList.remove('hidden');
    el.alignRight.classList.remove('hidden');
  }

  function revealComparison(isTeacher) {
    const useCroc = config.crocId === 'on';
    const focusClass = isTeacher ? 'state-teacher-focus' : 'state-correct';

    el.cardLeft.classList.remove('tappable', 'state-retry', 'state-wrong');
    el.cardRight.classList.remove('tappable', 'state-retry', 'state-wrong');

    if (correctRel === 'eq') {
      el.cardLeft.classList.add(focusClass);
      el.cardRight.classList.add(focusClass);
    } else {
      const targetIsLeft = config.taskId === 'less'
        ? (leftVal < rightVal)
        : (leftVal > rightVal);
      (targetIsLeft ? el.cardLeft : el.cardRight).classList.add(focusClass);
    }

    showSlotVisual(correctRel, useCroc, isTeacher);

    const leftTarget = correctRel === 'eq' || (config.taskId === 'less' ? leftVal < rightVal : leftVal > rightVal);
    const rightTarget = correctRel === 'eq' || (config.taskId === 'less' ? rightVal < leftVal : rightVal > leftVal);

    if (leftFmt !== 'numeral') {
      el.badgeLeft.textContent = String(leftVal);
      el.badgeLeft.classList.toggle('teacher', isTeacher && leftTarget);
      el.badgeLeft.classList.toggle('neutral', !leftTarget);
      el.badgeLeft.classList.remove('hidden');
    }
    if (rightFmt !== 'numeral') {
      el.badgeRight.textContent = String(rightVal);
      el.badgeRight.classList.toggle('teacher', isTeacher && rightTarget);
      el.badgeRight.classList.toggle('neutral', !rightTarget);
      el.badgeRight.classList.remove('hidden');
    }
  }

  function completeCorrectPlayerTurn() {
    phase = 'verified';
    session.record({ correct: !hadMissThisTurn, assisted: false });
    renderProgress();

    for (const btn of el.symbolBtns) btn.disabled = true;

    revealComparison(false);

    el.symbolBar.classList.add('hidden');
    el.nextBar.classList.remove('hidden');
    enableAdvanceNextFrame();
  }

  function handleMiss(wrongTargetEl) {
    hadMissThisTurn = true;
    phase = 'retry';

    if (wrongTargetEl) {
      if (wrongTargetEl.classList.contains('compare-card')) {
        wrongTargetEl.classList.add('state-wrong');
        wrongTargetEl.classList.remove('tappable');
      } else {
        wrongTargetEl.classList.add('wrong');
        wrongTargetEl.disabled = true;
      }
    }

    if (!el.cardLeft.classList.contains('state-wrong')) {
      el.cardLeft.classList.add('state-retry');
    }
    if (!el.cardRight.classList.contains('state-wrong')) {
      el.cardRight.classList.add('state-retry');
    }

    // Only show 1-to-1 dot scaffold in > = < mode (Enemmän/Vähemmän stays pure card tap)
    if (config.taskId === 'symbol') {
      showAlignScaffold();
    }
  }

  function handleSymbolTap(rel, btn) {
    if (phase !== 'answering' && phase !== 'retry') return;
    if (config.modeId !== 'player' || config.taskId !== 'symbol') return;

    if (rel === correctRel) {
      completeCorrectPlayerTurn();
    } else {
      handleMiss(btn);
    }
  }

  function handleCardTap(side, cardEl) {
    if (phase !== 'answering' && phase !== 'retry') return;
    if (config.modeId !== 'player' || config.taskId === 'symbol') return;
    if (cardEl.classList.contains('state-wrong')) return;

    const isCorrect = config.taskId === 'more'
      ? (side === 'left' ? leftVal > rightVal : rightVal > leftVal)
      : (side === 'left' ? leftVal < rightVal : rightVal < leftVal);

    if (isCorrect) {
      completeCorrectPlayerTurn();
    } else {
      handleMiss(cardEl);
    }
  }

  function revealForTeacher() {
    if (phase !== 'answering') return;
    phase = 'verified';

    session.record({ correct: true, assisted: false });
    renderProgress();
    revealComparison(true);

    el.btnGmReveal.classList.add('hidden');
    el.btnGmNext.classList.remove('hidden');
    enableAdvanceNextFrame();
  }

  function nextTurn() {
    if (phase !== 'verified' || !canAdvance) return;
    canAdvance = false;
    if (session.isDone()) {
      finishRound();
    } else {
      prepareTurn();
    }
  }

  function finishRound() {
    phase = 'idle';
    canAdvance = false;
    el.endScreen.classList.remove('hidden');
  }

  /* ========================================================================
     EVENT LISTENERS (INSTANT POINTERDOWN)
     ======================================================================== */
  bindFastTap(el.btnStart, startRound);

  for (const btn of el.symbolBtns) {
    bindFastTap(btn, () => {
      if (btn.disabled) return;
      handleSymbolTap(btn.dataset.rel, btn);
    });
  }

  bindFastTap(el.cardLeft, () => handleCardTap('left', el.cardLeft));
  bindFastTap(el.cardRight, () => handleCardTap('right', el.cardRight));

  bindFastTap(el.btnNext, nextTurn);
  bindFastTap(el.btnGmReveal, revealForTeacher);
  bindFastTap(el.btnGmNext, nextTurn);

  bindFastTap(el.btnEndSetup, returnToSetup);
  bindFastTap(el.btnEndAgain, startRound);

  initSetup();
})();
