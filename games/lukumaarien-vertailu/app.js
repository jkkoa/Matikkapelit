/* Vertailu — Game Engine (Audio-Free, Pure Relational Signs, Zero Pop-In, 0ms Pointerdown) */
(() => {
  const { MatikkaUI, MatikkaHubIcons, MatikkaScheduler, MatikkaQuantities } = window;

  MatikkaUI.registerSW('../../sw.js');

  /* ========================================================================
     CONFIG OPTIONS (Short 1-word labels + inline monochrome glyphs)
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
    { id: 'tenframe', label: 'Ruudukko' },
    { id: 'fingers', label: 'Sormet' },
    { id: 'dice', label: 'Nopat' },
    { id: 'numeral', label: 'Numerot' }
  ];

  const TASKS = [
    { id: 'symbol', label: '> = <' },
    { id: 'more', label: 'Enemmän' },
    { id: 'less', label: 'Vähemmän' }
  ];

  const MODES = [
    { id: 'player', label: 'iPad' },
    { id: 'teacher', label: 'Taulu' }
  ];

  // Sensible default quantity formats pre-selected so Aloita is ready immediately
  const config = {
    rangeId: '1-10',
    formats: new Set(['subgroups', 'dots', 'tenframe', 'fingers', 'dice']),
    taskId: 'symbol',
    modeId: 'player'
  };

  /* ========================================================================
     DOM ELEMENTS
     ======================================================================== */
  const el = {
    setupScreen: document.getElementById('setup-screen'),
    gameScreen: document.getElementById('game-screen'),
    setupHome: document.getElementById('btn-setup-home'),
    setupAsideArt: document.getElementById('setup-aside-art'),
    setupRange: document.getElementById('setup-range'),
    setupFormat: document.getElementById('setup-format'),
    setupTask: document.getElementById('setup-task'),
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
    endArtBadge: document.getElementById('end-art-badge'),
    btnEndSetup: document.getElementById('btn-end-setup'),
    btnEndAgain: document.getElementById('btn-end-again')
  };

  /* ========================================================================
     STATIC ICONS & EXIT MODAL
     ======================================================================== */
  el.setupHome.innerHTML = MatikkaUI.ICON_HOME;
  MatikkaUI.bindFastLink(el.setupHome);
  if (el.setupAsideArt && MatikkaHubIcons) {
    el.setupAsideArt.innerHTML = MatikkaHubIcons.render('lukumaarien-vertailu');
  }
  el.btnNext.innerHTML = MatikkaUI.ICON_ARROW_RIGHT;
  el.btnGmNext.innerHTML = MatikkaUI.ICON_ARROW_RIGHT;
  if (el.endArtBadge) el.endArtBadge.innerHTML = MatikkaUI.END_BADGE;

  const exitModalCtrl = MatikkaUI.wireExitModal({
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
      dots += `<circle cx="${cx}" cy="${cy}" r="${dotR}" fill="var(--ink)" />`;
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
      MatikkaUI.bindFastTap(btn, () => {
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
      btn.className = 'seg-btn seg-tile';
      btn.dataset.val = opt.id;
      const glyph = MatikkaUI.FORMAT_ICONS[opt.id] || '';
      btn.innerHTML = `${glyph}<span>${opt.label}</span>`;
      MatikkaUI.bindFastTap(btn, () => {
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
    MatikkaUI.renderProgressDots(el.progressDots, session.progress());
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
    el.gameScreen.classList.toggle('is-card-tap', config.modeId === 'player' && config.taskId !== 'symbol');

    if (config.taskId === 'more') {
      el.taskPill.textContent = 'Enemmän';
      el.taskPill.classList.remove('hidden');
    } else if (config.taskId === 'less') {
      el.taskPill.textContent = 'Vähemmän';
      el.taskPill.classList.remove('hidden');
    } else {
      el.taskPill.classList.add('hidden');
    }

    prepareTurn();
  }

  function returnToSetup() {
    MatikkaUI.clearSwap([
      el.stimLeft, el.stimRight,
      el.badgeLeft, el.badgeRight,
      el.alignLeft, el.alignRight,
      el.slotStick
    ]);
    phase = 'idle';
    canAdvance = false;
    el.endScreen.classList.add('hidden');
    el.gameScreen.classList.add('hidden');
    el.setupScreen.classList.add('is-returning');
    el.setupScreen.classList.remove('hidden');
  }

  function resetSlotVisuals() {
    const isCardTapTask = config.taskId !== 'symbol';
    el.compareSlot.classList.remove('filled', 'teacher');
    el.compareSlot.classList.toggle('quiet', isCardTapTask);

    el.slotPlaceholder.classList.toggle('hidden', isCardTapTask);
    el.slotStick.classList.add('hidden');
  }

  function showSlotVisual(rel, isTeacher) {
    el.compareSlot.classList.remove('quiet');
    el.compareSlot.classList.add('filled');
    el.compareSlot.classList.toggle('teacher', isTeacher);

    el.slotPlaceholder.classList.add('hidden');
    el.slotStick.innerHTML = STICK_SVG[rel] || STICK_SVG.eq;
    el.slotStick.classList.remove('hidden');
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
      btn.classList.remove('wrong', 'pressed', 'is-chosen');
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

  function prepareTurn(animate = false) {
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

    // Fade-through: snapshot old quantities alongside solved badges/align strips/relation sign
    const swap = MatikkaUI.beginSwap([
      el.stimLeft, el.stimRight,
      el.badgeLeft, el.badgeRight,
      el.alignLeft, el.alignRight,
      el.slotStick
    ], { animate });
    renderProgress();
    resetTurnUI();

    el.stimLeft.innerHTML = MatikkaQuantities.render(leftVal, leftFmt);
    el.stimRight.innerHTML = MatikkaQuantities.render(rightVal, rightFmt);
    swap.commit();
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

    showSlotVisual(correctRel, isTeacher);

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

  function completeCorrectPlayerTurn(chosenBtn = null) {
    phase = 'verified';
    session.record({ correct: !hadMissThisTurn, assisted: false });
    renderProgress();

    for (const btn of el.symbolBtns) btn.disabled = true;
    MatikkaUI.markChosen(chosenBtn);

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
    if (MatikkaUI.isSwapping(el.stimLeft) || MatikkaUI.isSwapping(el.stimRight)) return;

    if (rel === correctRel) {
      completeCorrectPlayerTurn(btn);
    } else {
      handleMiss(btn);
    }
  }

  function handleCardTap(side, cardEl) {
    if (phase !== 'answering' && phase !== 'retry') return;
    if (config.modeId !== 'player' || config.taskId === 'symbol') return;
    if (MatikkaUI.isSwapping(el.stimLeft) || MatikkaUI.isSwapping(el.stimRight)) return;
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
    if (MatikkaUI.isSwapping(el.stimLeft) || MatikkaUI.isSwapping(el.stimRight)) return;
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
      prepareTurn(true);
    }
  }

  function finishRound() {
    phase = 'idle';
    canAdvance = false;
    el.endScreen.classList.remove('hidden');
  }

  /* ========================================================================
     EVENT LISTENERS (0ms pointerdown + board/clicker keyboard shortcuts)
     ======================================================================== */
  MatikkaUI.bindFastTap(el.btnStart, startRound);

  for (const btn of el.symbolBtns) {
    MatikkaUI.bindFastTap(btn, () => {
      if (btn.disabled) return;
      handleSymbolTap(btn.dataset.rel, btn);
    });
  }

  // Ignore taps while a card's new quantity is still behind its fading ghost (never answer unseen)
  MatikkaUI.bindFastTap(el.cardLeft, () => handleCardTap('left', el.cardLeft), {
    guard: () => el.cardLeft.classList.contains('tappable') && !MatikkaUI.isSwapping(el.stimLeft)
  });
  MatikkaUI.bindFastTap(el.cardRight, () => handleCardTap('right', el.cardRight), {
    guard: () => el.cardRight.classList.contains('tappable') && !MatikkaUI.isSwapping(el.stimRight)
  });

  MatikkaUI.bindFastTap(el.btnNext, nextTurn);
  MatikkaUI.bindFastTap(el.btnGmReveal, revealForTeacher);
  MatikkaUI.bindFastTap(el.btnGmNext, nextTurn);

  MatikkaUI.bindFastTap(el.btnEndSetup, returnToSetup);
  MatikkaUI.bindFastTap(el.btnEndAgain, startRound);

  window.addEventListener('keydown', (e) => {
    if (el.gameScreen.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
      if (!el.endScreen.classList.contains('hidden')) return;
      if (el.exitModal.classList.contains('hidden')) {
        exitModalCtrl.open();
      } else {
        exitModalCtrl.close();
      }
      return;
    }
    if (el.exitModal && !el.exitModal.classList.contains('hidden')) return;
    if (!el.endScreen.classList.contains('hidden')) {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        startRound();
      }
      return;
    }
    if (phase === 'answering' || phase === 'retry') {
      if (config.modeId === 'teacher' && (e.code === 'Space' || e.key === 'Enter')) {
        e.preventDefault();
        revealForTeacher();
      } else if (config.modeId === 'player') {
        if (config.taskId === 'symbol') {
          const map = { '>': 'gt', '1': 'gt', '=': 'eq', '2': 'eq', '<': 'lt', '3': 'lt' };
          const rel = map[e.key];
          if (rel) {
            const btn = el.symbolBtns.find(b => b.dataset.rel === rel);
            if (btn && !btn.disabled) {
              e.preventDefault();
              handleSymbolTap(rel, btn);
            }
          }
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleCardTap('left', el.cardLeft);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleCardTap('right', el.cardRight);
        }
      }
    } else if (phase === 'verified') {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        nextTurn();
      }
    }
  });

  initSetup();
})();
