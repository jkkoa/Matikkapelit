/* Sarjoittaminen — Evidence-Based Patterning & Early Algebra Engine
 * Modes: Jatka (extend repeating by 2 slots / growing by 1),
 *        Puuttuva (internal missing-item interpolation),
 *        Sama (pattern abstraction across disjoint shape+color sets).
 * Silent, 0ms tactile tap, concealed unit-of-repeat scaffold, no-shame ochre retry, zero PII.
 */
(() => {
  const { MatikkaUI, MatikkaHubIcons, MatikkaScheduler } = window;

  MatikkaUI.registerSW('../../sw.js');

  /* ========================================================================
     CONFIG OPTIONS (Short 1-word / compact Finnish labels matching Matikkapelit)
     ======================================================================== */
  const ROUND_LENGTH = 10;

  const TASKS = [
    { id: 'jatka',    label: 'Jatka' },
    { id: 'puuttuva', label: 'Puuttuva' },
    { id: 'sama',     label: 'Sama' }
  ];

  const TIERS = [
    { id: 'ab',      label: 'AB' },
    { id: 'tri',     label: 'AAB · ABC' },
    { id: 'mix',     label: 'AB–AABB' },
    { id: 'kasvava', label: 'Kasvava' }
  ];

  const MODES = [
    { id: 'player',  label: 'iPad' },
    { id: 'teacher', label: 'Taulu' }
  ];

  const config = {
    taskId: 'jatka',
    tierId: 'tri',
    modeId: 'player'
  };

  /* ========================================================================
     DUAL-CODED GEOMETRIC SYMBOLS (Colorblind-Safe, Calm Nordic Palette)
     6 distinct silhouettes × 6 distinct calm colors — guarantees 0 surface
     overlap between Model and Choices in Sama even for 3-symbol patterns.
     ======================================================================== */
  const SYMBOLS = [
    {
      id: 'circle',
      label: 'Ympyrä',
      color: '#6B5CA5',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="28" fill="#6B5CA5" />
      </svg>`
    },
    {
      id: 'square',
      label: 'Neliö',
      color: '#2E72A8',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <rect x="14" y="14" width="52" height="52" rx="12" fill="#2E72A8" />
      </svg>`
    },
    {
      id: 'triangle',
      label: 'Kolmio',
      color: '#C7684B',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <path d="M40 12 C42.8 12 44.8 13.6 46.2 16.2 L68.4 57.5 C70.5 61.4 67.8 66 63.3 66 L16.7 66 C12.2 66 9.5 61.4 11.6 57.5 L33.8 16.2 C35.2 13.6 37.2 12 40 12 Z" fill="#C7684B" />
      </svg>`
    },
    {
      id: 'star',
      label: 'Tähti',
      color: '#258278',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <path d="M40 11 C42.3 11 46.9 24.7 49.1 26.8 C51.3 28.6 65.8 30 67.4 32.3 C68.8 34.5 57.9 44 57.1 46.9 C56.3 49.9 59.3 63.8 57.1 65.9 C54.9 67.5 42.9 60.1 40 60.1 C37.1 60.1 25.1 67.5 22.9 65.9 C20.7 63.8 23.7 49.9 22.9 46.9 C22.1 44 11.2 34.5 12.6 32.3 C14.2 30 28.7 28.6 30.9 26.8 C33.1 24.7 37.7 11 40 11 Z" fill="#258278" />
      </svg>`
    },
    {
      id: 'diamond',
      label: 'Salmiakki',
      color: '#334155',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <rect x="19" y="19" width="42" height="42" rx="9" fill="#334155" transform="rotate(45 40 40)" />
      </svg>`
    },
    {
      id: 'heart',
      label: 'Sydän',
      color: '#965282',
      svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
        <path d="M40 67 C38 67 12 50.8 12 31.5 C12 21.2 19.8 14 28.8 14 C34.2 14 38 17 40 20.6 C42 17 45.8 14 51.2 14 C60.2 14 68 21.2 68 31.5 C68 50.8 42 67 40 67 Z" fill="#965282" />
      </svg>`
    }
  ];

  /* ========================================================================
     REPEATING PATTERN RULES & NON-ISOMORPHIC DISTRACTORS
     ======================================================================== */
  const REPEATING_RULES = {
    AB: {
      id: 'AB',
      core: [0, 1],
      symCount: 2,
      extendShown: [4, 5],       // 6 or 7 tiles total (both >= 2 full cycles, varies slot 1)
      missingLen: 6,             // 3 full cycles
      sameLen: 6,
      sameDistractors: [
        [0, 0, 1, 0, 0, 1],      // AAB (2 symbols)
        [0, 1, 1, 0, 1, 1]       // ABB (2 symbols)
      ]
    },
    AAB: {
      id: 'AAB',
      core: [0, 0, 1],
      symCount: 2,
      extendShown: [6, 5],       // 8 tiles (answers A,A) or 7 tiles (answers B,A)
      missingLen: 6,             // 2 full cycles
      sameLen: 6,
      sameDistractors: [
        [0, 1, 1, 0, 1, 1],      // ABB (2 symbols)
        [0, 1, 0, 1, 0, 1]       // AB  (2 symbols)
      ]
    },
    ABB: {
      id: 'ABB',
      core: [0, 1, 1],
      symCount: 2,
      extendShown: [6, 5],       // 8 tiles (answers A,B) or 7 tiles (answers B,A)
      missingLen: 6,
      sameLen: 6,
      sameDistractors: [
        [0, 0, 1, 0, 0, 1],      // AAB (2 symbols)
        [0, 1, 0, 1, 0, 1]       // AB  (2 symbols)
      ]
    },
    ABC: {
      id: 'ABC',
      core: [0, 1, 2],
      symCount: 3,
      extendShown: [6, 5],       // 8 tiles (answers A,B) or 7 tiles (answers C,A)
      missingLen: 6,
      sameLen: 6,
      sameDistractors: [
        [0, 0, 1, 1, 2, 2],      // AABBCC (same 3 symbols, 2 each)
        [0, 1, 2, 2, 1, 0]       // ABCCBA (same 3 symbols, mirror)
      ]
    },
    AABB: {
      id: 'AABB',
      core: [0, 0, 1, 1],
      symCount: 2,
      extendShown: [6],          // A A B B A A [?] [?] -> B, B (8 tiles)
      missingLen: 8,             // 2 full cycles
      sameLen: 8,
      sameDistractors: [
        [0, 1, 0, 1, 0, 1, 0, 1],// ABAB (2 symbols)
        [0, 0, 0, 1, 0, 0, 0, 1] // AAAB (2 symbols)
      ]
    },
    ABBC: {
      id: 'ABBC',
      core: [0, 1, 1, 2],
      symCount: 3,
      extendShown: [6],          // A B B C A B [?] [?] -> B, C (8 tiles)
      missingLen: 8,
      sameLen: 8,
      sameDistractors: [
        [0, 1, 0, 2, 0, 1, 0, 2],// ABAC (3 symbols)
        [0, 0, 1, 2, 0, 0, 1, 2] // AABC (3 symbols)
      ]
    },
    ABAC: {
      id: 'ABAC',
      core: [0, 1, 0, 2],
      symCount: 3,
      extendShown: [6],          // A B A C A B [?] [?] -> A, C (8 tiles)
      missingLen: 8,
      sameLen: 8,
      sameDistractors: [
        [0, 1, 1, 2, 0, 1, 1, 2],// ABBC (3 symbols)
        [0, 0, 1, 2, 0, 0, 1, 2] // AABC (3 symbols)
      ]
    }
  };

  /* ========================================================================
     VISUAL GROWING FAMILIES (Subitizable <= 8 blocks, pure geometric growth)
     ======================================================================== */
  const GROWING_COLORS = ['#6B5CA5', '#2E72A8', '#258278', '#C7684B'];
  const ANCHOR_COLOR = '#334155';

  function renderGrowingFigure(family, value, color) {
    const blocks = [];
    const rx = 3.8;

    if (family === 'tower1') {
      // 1..6 stacked vertical blocks (bottom-aligned inside 6-slot vertical grid)
      const size = 14.2;
      const gap = 2.2;
      const x = (100 - size) / 2;
      const bottomY = 98;
      for (let i = 0; i < value; i++) {
        const y = bottomY - (i + 1) * size - i * gap;
        blocks.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${size}" height="${size}" rx="${rx}" fill="${color}" />`);
      }
    } else if (family === 'row1') {
      // 1..6 horizontal blocks (left-aligned inside 6-slot horizontal grid)
      const size = 14.2;
      const gap = 2.2;
      const startX = 2;
      const y = (100 - size) / 2;
      for (let i = 0; i < value; i++) {
        const x = startX + i * (size + gap);
        blocks.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${size}" height="${size}" rx="${rx}" fill="${color}" />`);
      }
    } else if (family === 'anchor1') {
      // Constant 1 slate anchor block + (value - 1) growing colored blocks (total 2..7)
      const size = 12.2;
      const gap = 2.0;
      const startX = 2;
      const y = (100 - size) / 2;
      blocks.push(`<rect x="${startX.toFixed(1)}" y="${y.toFixed(1)}" width="${size}" height="${size}" rx="${rx}" fill="${ANCHOR_COLOR}" />`);
      for (let i = 1; i < value; i++) {
        const x = startX + i * (size + gap);
        blocks.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${size}" height="${size}" rx="${rx}" fill="${color}" />`);
      }
    } else if (family === 'pairs2') {
      // Even pairs (value = 2, 4, 6, 8, or distractor 10 -> 1..5 twin rows bottom-aligned)
      const rows = Math.round(value / 2);
      const size = 16.4;
      const gap = 3.0;
      const leftX = 50 - size - gap / 2;
      const rightX = 50 + gap / 2;
      const bottomY = 97;
      for (let r = 0; r < rows; r++) {
        const y = bottomY - (r + 1) * size - r * gap;
        blocks.push(`<rect x="${leftX.toFixed(1)}" y="${y.toFixed(1)}" width="${size}" height="${size}" rx="${rx}" fill="${color}" />`);
        blocks.push(`<rect x="${rightX.toFixed(1)}" y="${y.toFixed(1)}" width="${size}" height="${size}" rx="${rx}" fill="${color}" />`);
      }
    } else if (family === 'lshape2') {
      // Growing L-shape (arm = 0..4 => value = 1, 3, 5, 7, 9 blocks)
      const arm = Math.max(0, Math.round((value - 1) / 2));
      const size = 16.0;
      const gap = 3.0;
      const baseX = 4;
      const baseY = 96 - size;
      // Corner block
      blocks.push(`<rect x="${baseX.toFixed(1)}" y="${baseY.toFixed(1)}" width="${size}" height="${size}" rx="${rx}" fill="${color}" />`);
      for (let k = 1; k <= arm; k++) {
        const xRight = baseX + k * (size + gap);
        const yUp = baseY - k * (size + gap);
        blocks.push(`<rect x="${xRight.toFixed(1)}" y="${baseY.toFixed(1)}" width="${size}" height="${size}" rx="${rx}" fill="${color}" />`);
        blocks.push(`<rect x="${baseX.toFixed(1)}" y="${yUp.toFixed(1)}" width="${size}" height="${size}" rx="${rx}" fill="${color}" />`);
      }
    }

    return `<svg viewBox="0 0 100 100" aria-hidden="true">${blocks.join('')}</svg>`;
  }

  /* ========================================================================
     DOM ELEMENTS
     ======================================================================== */
  const el = {
    setupScreen: document.getElementById('setup-screen'),
    gameScreen: document.getElementById('game-screen'),
    setupHome: document.getElementById('btn-setup-home'),
    setupAsideArt: document.getElementById('setup-aside-art'),
    setupTask: document.getElementById('setup-task'),
    setupTier: document.getElementById('setup-tier'),
    setupMode: document.getElementById('setup-mode'),
    btnStart: document.getElementById('btn-start'),

    progressDots: document.getElementById('progress-dots'),
    btnExit: document.getElementById('btn-exit'),

    stageCard: document.getElementById('stage-card'),
    stripWorkspace: document.getElementById('strip-workspace'),
    patternRow: document.getElementById('pattern-row'),
    unitBar: document.getElementById('unit-bar'),

    sameWorkspace: document.getElementById('same-workspace'),
    sameModelRow: document.getElementById('same-model-row'),
    sameModelUnits: document.getElementById('same-model-units'),
    sameChoices: document.getElementById('same-choices'),

    answerDock: document.getElementById('answer-dock'),
    choicePad: document.getElementById('choice-pad'),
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
    el.setupAsideArt.innerHTML = MatikkaHubIcons.render('sarjoittaminen');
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
     SETUP SCREEN — BUILT ONCE, TOGGLED IN PLACE
     ======================================================================== */
  const setupButtons = { task: [], tier: [], mode: [] };

  function allowedTiersForTask(taskId) {
    if (taskId === 'sama') return new Set(['tri', 'mix']);
    return new Set(['ab', 'tri', 'mix', 'kasvava']);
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
        if (btn.disabled) return;
        onPick(opt.id);
        syncSetupState();
      });
      btns.push(btn);
      frag.appendChild(btn);
    }
    container.appendChild(frag);
    return btns;
  }

  function syncSetupState() {
    const allowedTiers = allowedTiersForTask(config.taskId);
    if (!allowedTiers.has(config.tierId)) {
      config.tierId = 'tri';
    }

    for (const b of setupButtons.task) {
      const on = b.dataset.val === config.taskId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    for (const b of setupButtons.tier) {
      const allowed = allowedTiers.has(b.dataset.val);
      b.disabled = !allowed;
      const on = allowed && b.dataset.val === config.tierId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    for (const b of setupButtons.mode) {
      const on = b.dataset.val === config.modeId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
  }

  function initSetup() {
    setupButtons.task = buildSingleSelect(el.setupTask, TASKS, v => { config.taskId = v; });
    setupButtons.tier = buildSingleSelect(el.setupTier, TIERS, v => { config.tierId = v; });
    setupButtons.mode = buildSingleSelect(el.setupMode, MODES, v => { config.modeId = v; });
    syncSetupState();
  }

  /* ========================================================================
     UTILITIES
     ======================================================================== */
  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function canonicalPattern(seq) {
    const map = new Map();
    let next = 0;
    return seq.map(v => {
      if (!map.has(v)) map.set(v, next++);
      return map.get(v);
    }).join(',');
  }

  function expandCore(core, length) {
    const out = [];
    for (let i = 0; i < length; i++) {
      out.push(core[i % core.length]);
    }
    return out;
  }

  let lastFirstSymId = null;
  let lastGrowColor = null;

  function pickSymbolSet(count, excludeIds = []) {
    const exclude = new Set(excludeIds);
    const pool = SYMBOLS.filter(s => !exclude.has(s.id));
    let picked = shuffle(pool).slice(0, count);
    // Avoid repeating the exact same leading symbol back-to-back
    if (excludeIds.length === 0 && picked[0].id === lastFirstSymId && pool.length > count) {
      picked = shuffle(pool).slice(0, count);
    }
    if (excludeIds.length === 0) {
      lastFirstSymId = picked[0].id;
    }
    return picked;
  }

  function pickGrowingColor() {
    const pool = GROWING_COLORS.filter(c => c !== lastGrowColor);
    const color = pick(pool.length ? pool : GROWING_COLORS);
    lastGrowColor = color;
    return color;
  }

  /* ========================================================================
     ITEM GENERATORS (Jatka, Puuttuva, Sama × Repeating & Kasvava)
     ======================================================================== */
  function getPoolForConfig() {
    if (config.tierId === 'ab') return ['AB:0', 'AB:1', 'AB:2', 'AB:3'];
    if (config.tierId === 'tri') return ['AAB', 'ABB', 'ABC'];
    if (config.tierId === 'mix') return ['AB', 'AAB', 'ABB', 'ABC', 'AABB', 'ABBC', 'ABAC'];
    return ['tower1', 'row1', 'anchor1', 'pairs2', 'lshape2'];
  }

  function generateRepeatingStripItem(ruleKey, isExtend) {
    const ruleId = ruleKey.split(':')[0];
    const rule = REPEATING_RULES[ruleId] || REPEATING_RULES.AB;
    const palette = pickSymbolSet(rule.symCount);

    let totalLen;
    let blankIndices;

    if (isExtend) {
      const shown = pick(rule.extendShown);
      totalLen = shown + 2;
      blankIndices = [shown, shown + 1];
    } else {
      totalLen = rule.missingLen;
      // Internal slot only (never first or last, leaves at least one full unit intact)
      const candidates = [];
      for (let i = 1; i < totalLen - 1; i++) candidates.push(i);
      blankIndices = [pick(candidates)];
    }

    const patternIdx = expandCore(rule.core, totalLen);
    const tiles = patternIdx.map(symIdx => palette[symIdx]);

    // Choices: only the distinct symbols present in the pattern, shuffled
    const choices = shuffle(palette).map(sym => ({
      id: sym.id,
      label: sym.label,
      svg: sym.svg
    }));

    return {
      kind: 'strip',
      isGrowing: false,
      ruleId: rule.id,
      unitLen: rule.core.length,
      tiles,
      blankIndices,
      answers: blankIndices.map(idx => tiles[idx].id),
      choices
    };
  }

  function generateGrowingItem(family, isExtend) {
    const color = pickGrowingColor();
    let values;
    let distractorPool;

    if (family === 'tower1' || family === 'row1') {
      const start = Math.random() < 0.65 ? 1 : 2;
      values = [start, start + 1, start + 2, start + 3, start + 4];
      distractorPool = [1, 2, 3, 4, 5, 6];
    } else if (family === 'anchor1') {
      values = [2, 3, 4, 5, 6];
      distractorPool = [2, 3, 4, 5, 6, 7];
    } else if (family === 'pairs2') {
      values = [2, 4, 6, 8];
      distractorPool = [2, 4, 6, 8, 10];
    } else {
      // lshape2
      values = [1, 3, 5, 7];
      distractorPool = [1, 3, 5, 7, 9];
    }

    let missingIdx;
    if (isExtend) {
      missingIdx = values.length - 1;
    } else {
      const internal = [];
      for (let i = 1; i < values.length - 1; i++) internal.push(i);
      missingIdx = pick(internal);
    }

    const answerVal = values[missingIdx];
    const nearby = distractorPool
      .filter(v => v !== answerVal)
      .sort((a, b) => Math.abs(a - answerVal) - Math.abs(b - answerVal));

    const choiceVals = shuffle([answerVal, ...nearby.slice(0, 3)]);

    const tiles = values.map(v => ({
      id: String(v),
      label: String(v),
      svg: renderGrowingFigure(family, v, color)
    }));

    const choices = choiceVals.map(v => ({
      id: String(v),
      label: String(v),
      svg: renderGrowingFigure(family, v, color)
    }));

    return {
      kind: 'strip',
      isGrowing: true,
      ruleId: family,
      unitLen: 0,
      tiles,
      blankIndices: [missingIdx],
      answers: [String(answerVal)],
      choices
    };
  }

  function generateSameItem(ruleKey) {
    const ruleId = ruleKey.split(':')[0];
    const rule = REPEATING_RULES[ruleId] || REPEATING_RULES.AAB;

    const modelPalette = pickSymbolSet(rule.symCount);
    const choicePalette = pickSymbolSet(rule.symCount, modelPalette.map(s => s.id));

    const modelIdx = expandCore(rule.core, rule.sameLen);
    const modelCanon = canonicalPattern(modelIdx);
    const modelTiles = modelIdx.map(i => modelPalette[i]);

    // Build target + 2 guaranteed non-isomorphic distractors using disjoint Set 2
    const rawOptions = [
      { seq: modelIdx, isCorrect: true },
      ...rule.sameDistractors
        .filter(d => canonicalPattern(d) !== modelCanon)
        .slice(0, 2)
        .map(d => ({ seq: d, isCorrect: false }))
    ];

    const options = shuffle(rawOptions).map((opt, idx) => {
      // Fresh random bijection of Set 2 symbols per strip keeps shapes varied while preserving structure
      const symMap = shuffle(choicePalette);
      return {
        id: `opt-${idx}`,
        isCorrect: opt.isCorrect,
        tiles: opt.seq.map(i => symMap[i])
      };
    });

    return {
      kind: 'same',
      ruleId: rule.id,
      unitLen: rule.core.length,
      modelTiles,
      options
    };
  }

  function generateItem(key) {
    if (config.taskId === 'sama') {
      return generateSameItem(key);
    }
    if (config.tierId === 'kasvava') {
      return generateGrowingItem(key, config.taskId === 'jatka');
    }
    return generateRepeatingStripItem(key, config.taskId === 'jatka');
  }

  /* ========================================================================
     SESSION & TURN STATE
     ======================================================================== */
  let session = null;
  let teacherPool = [];
  let teacherCursor = 0;
  let currentItem = null;
  let turnState = {
    activeSlotPos: 0,
    hadMistake: false,
    solved: false,
    scaffoldShown: false
  };
  let swapTimer = 0;

  function isTeacherMode() {
    return config.modeId === 'teacher';
  }

  function nextTeacherKey() {
    if (teacherCursor >= teacherPool.length) {
      const prev = teacherPool[teacherPool.length - 1];
      teacherPool = shuffle(getPoolForConfig());
      if (teacherPool.length > 1 && teacherPool[0] === prev) {
        [teacherPool[0], teacherPool[1]] = [teacherPool[1], teacherPool[0]];
      }
      teacherCursor = 0;
    }
    return teacherPool[teacherCursor++];
  }

  function updateProgress() {
    if (isTeacherMode()) {
      MatikkaUI.renderProgressDots(el.progressDots, { completed: 0, total: 0, openEnded: true });
      return;
    }
    const p = session.progress();
    MatikkaUI.renderProgressDots(el.progressDots, {
      completed: p.completed,
      total: p.total,
      openEnded: false
    });
  }

  /* ========================================================================
     UNIT-OF-REPEAT SCAFFOLD RENDERER
     ======================================================================== */
  function renderUnitBar(container, totalCols, unitLen) {
    container.innerHTML = '';
    if (!unitLen || unitLen <= 0) {
      container.classList.add('is-hidden-bar');
      return;
    }
    container.classList.remove('is-hidden-bar');
    container.style.setProperty('--cols', String(totalCols));

    const frag = document.createDocumentFragment();
    let col = 0;
    while (col < totalCols) {
      const span = Math.min(unitLen, totalCols - col);
      const seg = document.createElement('span');
      seg.className = span < unitLen ? 'unit-seg is-partial' : 'unit-seg';
      seg.style.gridColumn = `span ${span}`;
      frag.appendChild(seg);
      col += span;
    }
    container.appendChild(frag);
  }

  /* ========================================================================
     RENDERING — STRIP WORKSPACE (Jatka & Puuttuva)
     ======================================================================== */
  function renderStripWorkspace(item) {
    el.sameWorkspace.classList.add('hidden');
    el.stripWorkspace.classList.remove('hidden');

    const total = item.tiles.length;
    el.patternRow.style.setProperty('--cols', String(total));
    el.patternRow.classList.toggle('is-growing-row', item.isGrowing);

    // Adjust max row width cleanly by tile count
    const rowMax = item.isGrowing
      ? (total <= 4 ? '720px' : '820px')
      : (total <= 6 ? '740px' : '850px');
    el.patternRow.style.setProperty('--row-max', rowMax);
    el.unitBar.style.setProperty('--row-max', rowMax);

    const frag = document.createDocumentFragment();
    const blankSet = new Set(item.blankIndices);

    item.tiles.forEach((tile, idx) => {
      const cell = document.createElement('div');
      cell.className = item.isGrowing ? 'pat-tile is-growing' : 'pat-tile';
      cell.dataset.idx = String(idx);

      if (blankSet.has(idx)) {
        const blankOrder = item.blankIndices.indexOf(idx);
        if (blankOrder === 0) {
          cell.classList.add('is-active-slot');
        } else {
          cell.classList.add('is-queued-slot');
        }
        cell.innerHTML = `<span class="pat-q" aria-label="Puuttuva">?</span>`;
      } else {
        cell.innerHTML = tile.svg;
        cell.setAttribute('aria-label', tile.label);
      }
      frag.appendChild(cell);
    });

    el.patternRow.replaceChildren(frag);

    renderUnitBar(el.unitBar, total, item.unitLen);
    el.unitBar.classList.add('is-concealed');

    // Render Dock
    if (isTeacherMode()) {
      el.choicePad.classList.add('hidden');
      el.nextBar.classList.add('hidden');
      el.teacherBar.classList.remove('hidden');
      el.btnGmReveal.classList.remove('hidden');
      el.btnGmNext.classList.add('hidden');
    } else {
      el.teacherBar.classList.add('hidden');
      el.nextBar.classList.add('hidden');
      el.choicePad.classList.remove('hidden');
      renderChoicePad(item);
    }
  }

  function renderChoicePad(item) {
    const count = item.choices.length;
    el.choicePad.className = `choice-pad choices-${count}`;

    const frag = document.createDocumentFragment();
    item.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = item.isGrowing ? 'choice-btn is-growing-choice' : 'choice-btn';
      btn.dataset.choiceId = choice.id;
      btn.dataset.keyIdx = String(idx);
      btn.setAttribute('aria-label', choice.label);
      btn.innerHTML = choice.svg;
      MatikkaUI.bindFastTap(btn, () => handleStripChoice(btn, choice.id));
      frag.appendChild(btn);
    });

    el.choicePad.replaceChildren(frag);
  }

  function resetChoicePadForNextSlot() {
    el.choicePad.querySelectorAll('.choice-btn').forEach(btn => {
      btn.disabled = false;
      btn.classList.remove('wrong');
    });
  }

  function handleStripChoice(btn, choiceId) {
    if (!currentItem || currentItem.kind !== 'strip' || turnState.solved || isTeacherMode()) return;
    if (btn.disabled) return;

    const slotPos = turnState.activeSlotPos;
    const expectedId = currentItem.answers[slotPos];
    const tileIdx = currentItem.blankIndices[slotPos];
    const targetTile = el.patternRow.children[tileIdx];

    if (choiceId === expectedId) {
      // Snap correct symbol into active slot
      targetTile.classList.remove('is-active-slot', 'is-queued-slot');
      targetTile.innerHTML = currentItem.tiles[tileIdx].svg;
      targetTile.setAttribute('aria-label', currentItem.tiles[tileIdx].label);
      const svgEl = targetTile.querySelector('svg');
      if (svgEl) svgEl.classList.add('reveal-pop');

      const hasMoreSlots = slotPos + 1 < currentItem.blankIndices.length;
      if (hasMoreSlots) {
        targetTile.classList.add('is-filled-slot');
        el.stageCard.classList.remove('state-retry');

        turnState.activeSlotPos = slotPos + 1;
        const nextTileIdx = currentItem.blankIndices[turnState.activeSlotPos];
        const nextTile = el.patternRow.children[nextTileIdx];
        if (nextTile) {
          nextTile.classList.remove('is-queued-slot');
          nextTile.classList.add('is-active-slot');
        }
        resetChoicePadForNextSlot();
      } else {
        // Turn complete!
        turnState.solved = true;
        currentItem.blankIndices.forEach(idx => {
          const t = el.patternRow.children[idx];
          if (t) {
            t.classList.remove('is-active-slot', 'is-queued-slot', 'is-filled-slot');
            t.classList.add('is-verified');
          }
        });
        el.stageCard.classList.remove('state-retry');
        el.stageCard.classList.add('state-correct');

        if (currentItem.unitLen > 0) {
          el.unitBar.classList.remove('is-concealed');
        }

        session.record({ correct: !turnState.hadMistake });
        updateProgress();

        el.choicePad.classList.add('hidden');
        el.nextBar.classList.remove('hidden');
      }
    } else {
      // No-shame ochre retry + reveal unit-of-repeat scaffold
      turnState.hadMistake = true;
      btn.disabled = true;
      btn.classList.add('wrong');
      el.stageCard.classList.add('state-retry');

      if (currentItem.unitLen > 0) {
        turnState.scaffoldShown = true;
        el.unitBar.classList.remove('is-concealed');
      }
    }
  }

  /* ========================================================================
     RENDERING — SAMA WORKSPACE (Pattern Abstraction)
     ======================================================================== */
  function renderSameWorkspace(item) {
    el.stripWorkspace.classList.add('hidden');
    el.sameWorkspace.classList.remove('hidden');

    const total = item.modelTiles.length;
    const sameMax = total <= 6 ? '640px' : '740px';

    const modelWrap = el.sameModelRow.parentElement;
    modelWrap.style.setProperty('--cols', String(total));
    modelWrap.style.setProperty('--same-max', sameMax);
    el.sameChoices.style.setProperty('--cols', String(total));
    el.sameChoices.style.setProperty('--same-max', sameMax);

    // Model row
    const modelFrag = document.createDocumentFragment();
    item.modelTiles.forEach(sym => {
      const cell = document.createElement('div');
      cell.className = 'same-cell';
      cell.innerHTML = sym.svg;
      modelFrag.appendChild(cell);
    });
    el.sameModelRow.replaceChildren(modelFrag);

    renderUnitBar(el.sameModelUnits, total, item.unitLen);
    el.sameModelUnits.classList.add('is-concealed');

    // 3 vertically aligned choice strips
    const choicesFrag = document.createDocumentFragment();
    item.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isTeacherMode() ? 'same-choice-btn is-teacher-card' : 'same-choice-btn';
      btn.dataset.optIdx = String(idx);
      btn.dataset.correct = String(opt.isCorrect);
      btn.setAttribute('aria-label', `Vaihtoehto ${idx + 1}`);
      if (isTeacherMode()) btn.disabled = true;

      const row = document.createElement('div');
      row.className = 'same-choice-row';
      opt.tiles.forEach(sym => {
        const cell = document.createElement('div');
        cell.className = 'same-cell';
        cell.innerHTML = sym.svg;
        row.appendChild(cell);
      });

      const unitEl = document.createElement('div');
      unitEl.className = 'unit-bar unit-bar--compact is-concealed';
      unitEl.setAttribute('aria-hidden', 'true');
      renderUnitBar(unitEl, total, item.unitLen);

      btn.appendChild(row);
      btn.appendChild(unitEl);

      if (!isTeacherMode()) {
        MatikkaUI.bindFastTap(btn, () => handleSameChoice(btn, opt));
      }
      choicesFrag.appendChild(btn);
    });
    el.sameChoices.replaceChildren(choicesFrag);

    // Dock: empty while choosing in iPad mode (choices live vertically inside stage card)
    el.choicePad.classList.add('hidden');
    el.nextBar.classList.add('hidden');
    if (isTeacherMode()) {
      el.teacherBar.classList.remove('hidden');
      el.btnGmReveal.classList.remove('hidden');
      el.btnGmNext.classList.add('hidden');
    } else {
      el.teacherBar.classList.add('hidden');
    }
  }

  function handleSameChoice(btn, opt) {
    if (!currentItem || currentItem.kind !== 'same' || turnState.solved || isTeacherMode()) return;
    if (btn.disabled) return;

    if (opt.isCorrect) {
      turnState.solved = true;
      el.stageCard.classList.remove('state-retry');
      el.stageCard.classList.add('state-correct');

      // Show matching unit-of-repeat bars on model & winning strip
      el.sameModelUnits.classList.remove('is-concealed');

      el.sameChoices.querySelectorAll('.same-choice-btn').forEach(b => {
        b.disabled = true;
        if (b === btn) {
          b.classList.add('is-correct');
          const ub = b.querySelector('.unit-bar');
          if (ub) ub.classList.remove('is-concealed');
        } else {
          b.classList.add('is-dimmed');
        }
      });

      session.record({ correct: !turnState.hadMistake });
      updateProgress();
      el.nextBar.classList.remove('hidden');
    } else {
      turnState.hadMistake = true;
      btn.disabled = true;
      btn.classList.add('wrong');
      el.stageCard.classList.add('state-retry');

      // Reveal unit-of-repeat grouping on model strip as gentle structural scaffold
      el.sameModelUnits.classList.remove('is-concealed');
    }
  }

  /* ========================================================================
     TAULU (TEACHER) REVEAL
     ======================================================================== */
  function revealTeacherAnswer() {
    if (!currentItem || turnState.solved || !isTeacherMode()) return;
    turnState.solved = true;
    el.stageCard.classList.add('state-teacher-focus');

    if (currentItem.kind === 'strip') {
      currentItem.blankIndices.forEach(idx => {
        const tile = el.patternRow.children[idx];
        if (!tile) return;
        tile.classList.remove('is-active-slot', 'is-queued-slot');
        tile.classList.add('is-teacher-verified');
        tile.innerHTML = currentItem.tiles[idx].svg;
        tile.setAttribute('aria-label', currentItem.tiles[idx].label);
        const svgEl = tile.querySelector('svg');
        if (svgEl) svgEl.classList.add('reveal-pop');
      });
      if (currentItem.unitLen > 0) {
        el.unitBar.classList.remove('is-concealed');
      }
    } else {
      el.sameModelUnits.classList.remove('is-concealed');
      el.sameChoices.querySelectorAll('.same-choice-btn').forEach(b => {
        if (b.dataset.correct === 'true') {
          b.classList.add('is-teacher-correct');
          const ub = b.querySelector('.unit-bar');
          if (ub) ub.classList.remove('is-concealed');
        } else {
          b.classList.add('is-dimmed');
        }
      });
    }

    el.btnGmReveal.classList.add('hidden');
    el.btnGmNext.classList.remove('hidden');
  }

  /* ========================================================================
     TURN LIFECYCLE
     ======================================================================== */
  function loadNextTurn(animate = false) {
    clearTimeout(swapTimer);

    if (!isTeacherMode() && session.isDone()) {
      showEndScreen();
      return;
    }

    const activeWorkspace = config.taskId === 'sama' ? el.sameWorkspace : el.stripWorkspace;

    const mount = () => {
      const key = isTeacherMode() ? nextTeacherKey() : session.current().key;
      currentItem = generateItem(key);
      turnState = {
        activeSlotPos: 0,
        hadMistake: false,
        solved: false,
        scaffoldShown: false
      };

      el.stageCard.classList.remove('state-correct', 'state-retry', 'state-teacher-focus');
      updateProgress();

      if (currentItem.kind === 'same') {
        renderSameWorkspace(currentItem);
      } else {
        renderStripWorkspace(currentItem);
      }

      if (animate) {
        activeWorkspace.classList.remove('is-swapping');
      }
    };

    if (animate) {
      activeWorkspace.classList.add('is-swapping');
      swapTimer = setTimeout(mount, 130);
    } else {
      mount();
    }
  }

  function startSession() {
    el.endScreen.classList.add('hidden');
    el.exitModal.classList.add('hidden');
    el.setupScreen.classList.add('hidden');
    el.gameScreen.classList.remove('hidden');
    el.gameScreen.classList.toggle('mode-teacher', isTeacherMode());

    lastFirstSymId = null;
    lastGrowColor = null;

    if (isTeacherMode()) {
      session = null;
      teacherPool = shuffle(getPoolForConfig());
      teacherCursor = 0;
    } else {
      session = MatikkaScheduler.createSession({
        pool: getPoolForConfig(),
        roundLength: ROUND_LENGTH,
        maxExtraTurns: 4,
        maxRequeuesPerKey: 2
      });
    }

    loadNextTurn(false);
  }

  function showEndScreen() {
    el.endScreen.classList.remove('hidden');
  }

  function returnToSetup() {
    clearTimeout(swapTimer);
    el.endScreen.classList.add('hidden');
    el.exitModal.classList.add('hidden');
    el.gameScreen.classList.add('hidden');
    el.setupScreen.classList.remove('hidden');
    syncSetupState();
  }

  /* ========================================================================
     BUTTON BINDINGS & KEYBOARD SHORTCUTS
     ======================================================================== */
  MatikkaUI.bindFastTap(el.btnStart, startSession);
  MatikkaUI.bindFastTap(el.btnNext, () => loadNextTurn(true));
  MatikkaUI.bindFastTap(el.btnGmReveal, revealTeacherAnswer);
  MatikkaUI.bindFastTap(el.btnGmNext, () => loadNextTurn(true));
  MatikkaUI.bindFastTap(el.btnEndSetup, returnToSetup);
  MatikkaUI.bindFastTap(el.btnEndAgain, startSession);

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

    if (!el.exitModal.classList.contains('hidden')) return;

    if (!el.endScreen.classList.contains('hidden')) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startSession();
      }
      return;
    }

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (isTeacherMode()) {
        if (!turnState.solved) {
          revealTeacherAnswer();
        } else {
          loadNextTurn(true);
        }
      } else if (turnState.solved) {
        loadNextTurn(true);
      }
      return;
    }

    if (!isTeacherMode() && !turnState.solved && /^[1-4]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (currentItem && currentItem.kind === 'strip') {
        const btn = el.choicePad.children[idx];
        if (btn && !btn.disabled) {
          handleStripChoice(btn, btn.dataset.choiceId);
        }
      } else if (currentItem && currentItem.kind === 'same') {
        const btn = el.sameChoices.children[idx];
        const opt = currentItem.options[idx];
        if (btn && opt && !btn.disabled) {
          handleSameChoice(btn, opt);
        }
      }
    }
  });

  initSetup();
})();
