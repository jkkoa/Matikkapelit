/* Subitisaatio — Game Engine (Audio-Free, Fast Persistent Setup DOM, 0ms Pointerdown) */
(() => {
  const { MatikkaUI, MatikkaHubIcons, MatikkaScheduler, MatikkaQuantities } = window;

  MatikkaUI.registerSW('../../sw.js');

  /* ========================================================================
     CONFIG OPTIONS (Short 1-word labels + inline monochrome glyphs)
     ======================================================================== */
  const ROUND_LENGTH = 10;

  const RANGES = [
    { id: '1-5', label: '1–5', min: 1, max: 5 },
    { id: '1-10', label: '1–10', min: 1, max: 10 },
    { id: '5-10', label: '5–10', min: 5, max: 10 }
  ];

  const FORMATS = [
    { id: 'subgroups', label: 'Pisteet' },
    { id: 'dots', label: 'Lautaset' },
    { id: 'tenframe', label: 'Ruudukko' },
    { id: 'fingers', label: 'Sormet' },
    { id: 'dice', label: 'Nopat' }
  ];

  const SPEEDS = [
    { id: 'slow', label: '2 s', ms: 2000 },
    { id: 'normal', label: '1,5 s', ms: 1500 },
    { id: 'fast', label: '1 s', ms: 1000 }
  ];

  const MODES = [
    { id: 'player', label: 'iPad' },
    { id: 'teacher', label: 'Taulu' }
  ];

  const config = {
    rangeId: '1-10',
    formats: new Set(FORMATS.map(f => f.id)),
    speedId: 'normal',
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
    setupSpeed: document.getElementById('setup-speed'),
    setupMode: document.getElementById('setup-mode'),
    btnStart: document.getElementById('btn-start'),

    progressDots: document.getElementById('progress-dots'),
    btnPeek: document.getElementById('btn-peek'),
    btnExit: document.getElementById('btn-exit'),

    stageCard: document.getElementById('stage-card'),
    stimulusLayer: document.getElementById('stimulus-layer'),
    revealBadge: document.getElementById('reveal-badge'),
    flashBar: document.getElementById('flash-bar'),
    flashBarFill: document.getElementById('flash-bar-fill'),
    curtain: document.getElementById('curtain'),
    btnCurtainLook: document.getElementById('btn-curtain-look'),
    curtainQuestion: document.getElementById('curtain-question'),

    answerDock: document.querySelector('.answer-dock'),
    keypad: document.getElementById('keypad'),
    nextBar: document.getElementById('next-bar'),
    btnNext: document.getElementById('btn-next'),
    teacherBar: document.getElementById('teacher-bar'),
    btnGmPeek: document.getElementById('btn-gm-peek'),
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
    el.setupAsideArt.innerHTML = MatikkaHubIcons.render('subitisaatio');
  }
  el.btnPeek.innerHTML = MatikkaUI.ICON_EYE;
  el.btnCurtainLook.innerHTML = MatikkaUI.ICON_EYE;
  el.btnNext.innerHTML = MatikkaUI.ICON_ARROW_RIGHT;
  el.btnGmPeek.innerHTML = MatikkaUI.ICON_EYE;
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
     SETUP SCREEN — BUILT ONCE, TOGGLED IN PLACE (ZERO DOM REBUILD)
     ======================================================================== */
  const setupButtons = {
    range: [],
    format: [],
    speed: [],
    mode: []
  };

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
    for (const b of setupButtons.range) {
      const on = b.dataset.val === config.rangeId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    for (const b of setupButtons.format) {
      const on = config.formats.has(b.dataset.val);
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    for (const b of setupButtons.speed) {
      const on = b.dataset.val === config.speedId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    for (const b of setupButtons.mode) {
      const on = b.dataset.val === config.modeId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    el.btnStart.disabled = config.formats.size === 0;
  }

  function initSetup() {
    setupButtons.range = buildSingleSelect(el.setupRange, RANGES, v => { config.rangeId = v; });
    setupButtons.format = buildMultiSelect(el.setupFormat, FORMATS, config.formats);
    setupButtons.speed = buildSingleSelect(el.setupSpeed, SPEEDS, v => { config.speedId = v; });
    setupButtons.mode = buildSingleSelect(el.setupMode, MODES, v => { config.modeId = v; });
    syncSetupState();
  }

  /* ========================================================================
     GAME STATE
     ======================================================================== */
  let session = null;
  let phase = 'idle'; // 'ready' | 'flashing' | 'answering' | 'retry' | 'verified'
  let currentValue = 1;
  let currentFormat = 'subgroups';
  let hadMissThisTurn = false;
  let usedPeekThisTurn = false;
  let flashTimer = null;
  let flashRaf1 = null;
  let flashRaf2 = null;
  let canAdvance = false;

  function getRange() {
    return RANGES.find(r => r.id === config.rangeId) || RANGES[1];
  }

  function getFlashMs() {
    return (SPEEDS.find(s => s.id === config.speedId) || SPEEDS[1]).ms;
  }

  function clearFlashTimers() {
    if (flashTimer) {
      clearTimeout(flashTimer);
      flashTimer = null;
    }
    if (flashRaf1) {
      cancelAnimationFrame(flashRaf1);
      flashRaf1 = null;
    }
    if (flashRaf2) {
      cancelAnimationFrame(flashRaf2);
      flashRaf2 = null;
    }
    el.flashBar.classList.remove('active');
    el.flashBarFill.style.transition = 'none';
    el.flashBarFill.style.transform = 'scaleX(0)';
  }

  function chooseFormatForTurn() {
    const active = Array.from(config.formats);
    if (active.length === 0) return 'subgroups';
    return active[Math.floor(Math.random() * active.length)];
  }

  let keypadBtns = [];

  function buildKeypad() {
    const range = getRange();
    const isSmall = range.max <= 5;
    const maxBtn = isSmall ? 5 : 10;

    el.answerDock.classList.toggle('compact', isSmall || config.modeId === 'teacher');

    const btns = [];
    const frag = document.createDocumentFragment();
    for (let n = 1; n <= maxBtn; n++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'num-btn';
      btn.dataset.num = String(n);
      btn.textContent = String(n);
      btn.disabled = true;
      MatikkaUI.bindFastTap(btn, () => {
        if (btn.disabled) return;
        handleAnswerTap(n, btn);
      });
      btns.push(btn);
      frag.appendChild(btn);
    }
    keypadBtns = btns;
    el.keypad.replaceChildren(frag);
  }

  function setKeypadEnabled(enabled) {
    for (let i = 0; i < keypadBtns.length; i++) {
      const btn = keypadBtns[i];
      btn.disabled = btn.classList.contains('wrong') ? true : !enabled;
    }
  }

  function resetKeypadVisuals() {
    for (let i = 0; i < keypadBtns.length; i++) {
      const btn = keypadBtns[i];
      btn.classList.remove('wrong', 'pressed', 'is-chosen');
      btn.disabled = true;
    }
  }

  function renderProgress() {
    MatikkaUI.renderProgressDots(el.progressDots, session.progress());
  }

  function startRound() {
    if (config.formats.size === 0) return;
    clearFlashTimers();

    const range = getRange();
    const pool = [];
    for (let n = range.min; n <= range.max; n++) pool.push(n);

    session = MatikkaScheduler.createSession({
      pool,
      roundLength: ROUND_LENGTH,
      maxExtraTurns: config.modeId === 'teacher' ? 0 : 4,
      maxRequeuesPerKey: 2
    });

    el.endScreen.classList.add('hidden');
    el.setupScreen.classList.add('hidden');
    el.gameScreen.classList.remove('hidden');
    el.gameScreen.classList.toggle('mode-teacher', config.modeId === 'teacher');

    buildKeypad();
    if (config.modeId === 'teacher') {
      el.keypad.classList.add('hidden');
      el.nextBar.classList.add('hidden');
      el.teacherBar.classList.remove('hidden');
      el.btnPeek.classList.add('hidden');
    } else {
      el.keypad.classList.remove('hidden');
      el.nextBar.classList.add('hidden');
      el.teacherBar.classList.add('hidden');
      el.btnPeek.classList.remove('hidden');
    }

    prepareTurn();
  }

  function returnToSetup() {
    clearFlashTimers();
    phase = 'idle';
    canAdvance = false;
    el.endScreen.classList.add('hidden');
    el.gameScreen.classList.add('hidden');
    el.setupScreen.classList.add('is-returning');
    el.setupScreen.classList.remove('hidden');
  }

  let stimulusMounted = false;
  function ensureStimulusMounted() {
    if (stimulusMounted) return;
    el.stimulusLayer.innerHTML = MatikkaQuantities.render(currentValue, currentFormat);
    el.stimulusLayer.classList.remove('is-swapping');
    stimulusMounted = true;
  }

  function prepareTurn() {
    clearFlashTimers();
    const item = session.current();
    if (!item) {
      finishRound();
      return;
    }

    phase = 'ready';
    canAdvance = false;
    currentValue = item.key;
    currentFormat = chooseFormatForTurn();
    hadMissThisTurn = false;
    usedPeekThisTurn = false;
    stimulusMounted = false;

    renderProgress();

    // Fade out previous stimulus while curtain descends; never mount the next card until runFlash()
    el.stimulusLayer.classList.add('is-swapping');

    el.stageCard.classList.remove('state-correct', 'state-teacher-focus', 'state-retry');
    el.revealBadge.classList.add('hidden');
    el.revealBadge.classList.remove('teacher');

    el.curtain.classList.remove('open');
    el.btnCurtainLook.classList.remove('hidden');
    el.curtainQuestion.classList.add('hidden');

    if (config.modeId === 'player') {
      el.keypad.classList.remove('hidden');
      el.nextBar.classList.add('hidden');
      resetKeypadVisuals();
      el.btnPeek.disabled = true;
    } else {
      el.btnGmPeek.disabled = true;
      el.btnGmReveal.disabled = true;
      el.btnGmPeek.classList.remove('hidden');
      el.btnGmReveal.classList.remove('hidden');
      el.btnGmNext.classList.add('hidden');
    }
  }

  function runFlash(isPeek = false) {
    if (phase !== 'ready' && phase !== 'answering') return;
    clearFlashTimers();

    if (isPeek) {
      usedPeekThisTurn = true;
    }

    phase = 'flashing';
    const duration = getFlashMs();
    // Exposure starts once the curtain is fully out of the way (slide, or fade under reduced motion)
    const openMs = MatikkaUI.motionMs('--curtain-open', el.gameScreen);

    // Mount the target quantity while still concealed behind the closed curtain
    ensureStimulusMounted();

    el.btnCurtainLook.classList.add('hidden');
    el.curtainQuestion.classList.add('hidden');
    el.btnPeek.disabled = true;
    setKeypadEnabled(false);

    if (config.modeId === 'teacher') {
      el.btnGmPeek.disabled = true;
      el.btnGmReveal.disabled = true;
    }

    el.curtain.classList.add('open');

    // Start flash-bar sweep cleanly synced to the unobstructed exposure window
    if (!MatikkaUI.prefersReducedMotion()) {
      el.flashBar.classList.add('active');
      el.flashBarFill.style.transition = 'none';
      el.flashBarFill.style.transform = 'scaleX(1)';
      flashRaf1 = requestAnimationFrame(() => {
        flashRaf1 = null;
        flashRaf2 = requestAnimationFrame(() => {
          flashRaf2 = null;
          if (phase !== 'flashing') return;
          el.flashBarFill.style.transition = `transform ${duration + openMs}ms linear`;
          el.flashBarFill.style.transform = 'scaleX(0)';
        });
      });
    }

    flashTimer = setTimeout(() => {
      flashTimer = null;
      el.flashBar.classList.remove('active');
      el.curtain.classList.remove('open');
      el.curtainQuestion.classList.remove('hidden');

      phase = 'answering';
      if (config.modeId === 'player') {
        setKeypadEnabled(true);
        el.btnPeek.disabled = false;
      } else {
        el.btnGmPeek.disabled = false;
        el.btnGmReveal.disabled = false;
      }
    }, duration + openMs);
  }

  function enableAdvanceNextFrame() {
    canAdvance = false;
    requestAnimationFrame(() => {
      if (phase === 'verified') {
        canAdvance = true;
      }
    });
  }

  function handleAnswerTap(val, btn) {
    if (phase !== 'answering' && phase !== 'retry') return;

    if (val === currentValue) {
      phase = 'verified';

      session.record({ correct: !hadMissThisTurn, assisted: usedPeekThisTurn });
      renderProgress();

      setKeypadEnabled(false);
      MatikkaUI.markChosen(btn);
      el.btnPeek.disabled = true;

      el.curtain.classList.add('open');
      el.stageCard.classList.remove('state-retry');
      el.stageCard.classList.add('state-correct');

      el.revealBadge.textContent = String(currentValue);
      el.revealBadge.classList.remove('hidden');

      el.keypad.classList.add('hidden');
      el.nextBar.classList.remove('hidden');
      enableAdvanceNextFrame();
    } else {
      hadMissThisTurn = true;
      phase = 'retry';

      btn.classList.add('wrong');
      btn.disabled = true;
      el.btnPeek.disabled = true;

      el.curtain.classList.add('open');
      el.stageCard.classList.add('state-retry');
    }
  }

  function revealForTeacher() {
    if (phase !== 'answering') return;
    phase = 'verified';

    session.record({ correct: true, assisted: false });
    renderProgress();

    el.curtain.classList.add('open');
    el.stageCard.classList.add('state-teacher-focus');

    el.revealBadge.textContent = String(currentValue);
    el.revealBadge.classList.add('teacher');
    el.revealBadge.classList.remove('hidden');

    el.btnGmPeek.classList.add('hidden');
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
    clearFlashTimers();
    phase = 'idle';
    canAdvance = false;
    el.endScreen.classList.remove('hidden');
  }

  /* ========================================================================
     EVENT LISTENERS (0ms pointerdown + board/clicker keyboard shortcuts)
     ======================================================================== */
  MatikkaUI.bindFastTap(el.btnStart, startRound);

  MatikkaUI.bindFastTap(el.btnCurtainLook, (e) => {
    e.stopPropagation();
    runFlash(false);
  });

  MatikkaUI.bindFastTap(el.curtain, () => {
    if (phase === 'ready') {
      runFlash(false);
    }
  });

  MatikkaUI.bindFastTap(el.btnPeek, () => {
    if (phase === 'answering') {
      runFlash(true);
    }
  });

  MatikkaUI.bindFastTap(el.btnNext, nextTurn);
  MatikkaUI.bindFastTap(el.btnGmPeek, () => runFlash(true));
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
    if (phase === 'ready') {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        runFlash(false);
      }
    } else if (phase === 'answering' || phase === 'retry') {
      if (config.modeId === 'teacher' && (e.code === 'Space' || e.key === 'Enter')) {
        e.preventDefault();
        revealForTeacher();
      } else if (config.modeId === 'player' && /^[0-9]$/.test(e.key)) {
        const num = e.key === '0' ? 10 : Number(e.key);
        const btn = el.keypad.querySelector(`.num-btn[data-num="${num}"]`);
        if (btn && !btn.disabled) {
          e.preventDefault();
          handleAnswerTap(num, btn);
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
