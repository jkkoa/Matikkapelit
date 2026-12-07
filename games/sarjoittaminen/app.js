/* Sarjoittaminen — Evidence-Based Patterning & 2D Visual Matrix Engine
 * Modes: Jatka (extend repeating by 2 slots),
 *        Puuttuva (internal missing-item interpolation),
 *        Parit (pattern abstraction across disjoint shape+color sets),
 *        Matriisi (2x2 & 3x3 Raven's-style visual pattern matrices).
 * Silent, 0ms tactile tap, concealed structural scaffolds, no-shame ochre retry, zero PII.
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
    { id: 'parit',    label: 'Parit' },
    { id: 'matriisi', label: 'Matriisi' }
  ];

  const TIERS = [
    { id: 'ab',  label: 'AB' },
    { id: 'tri', label: 'AAB · ABC' },
    { id: 'mix', label: 'AB–AABB' }
  ];

  const MATRIX_SIZES = [
    { id: '2x2',      label: '2×2' },
    { id: '3x3',      label: '3×3' },
    { id: 'sekoitus', label: 'Sekoitus' }
  ];

  const MODES = [
    { id: 'player',  label: 'iPad' },
    { id: 'teacher', label: 'Taulu' }
  ];

  const config = {
    taskId: 'jatka',
    tierId: 'tri',
    matrixSizeId: '2x2',
    modeId: 'player'
  };

  /* ========================================================================
     DUAL-CODED GEOMETRIC SHAPES & CVD-VERIFIED PALETTE (Non-State Colors)
     ======================================================================== */
  /* PALETTE_COLORS_START */
  const PALETTE_COLORS = [
    { id: 'navy',  hex: '#1F3A68', label: 'Tummansininen' },
    { id: 'sky',   hex: '#3F9BB8', label: 'Taivaansininen' },
    { id: 'coral', hex: '#CC5F33', label: 'Koralli' },
    { id: 'gold',  hex: '#D9B426', stroke: '#A68612', label: 'Keltainen' },
    { id: 'berry', hex: '#9E3A7A', label: 'Marja' },
    { id: 'stone', hex: '#5A6577', label: 'Harmaa' }
  ];
  /* PALETTE_COLORS_END */

  // 4-color core subset verified > ΔE 32 across normal, deuteranopia, protanopia & tritanopia
  const MATRIX_COLORS = PALETTE_COLORS.slice(0, 4);

  const SHAPES = [
    {
      id: 'circle',
      label: 'Ympyrä',
      colorObj: PALETTE_COLORS[0],
      render: (fill, strokeAttr) => `<circle cx="40" cy="40" r="32" fill="${fill}"${strokeAttr} />`
    },
    {
      id: 'square',
      label: 'Neliö',
      colorObj: PALETTE_COLORS[1],
      render: (fill, strokeAttr) => `<rect x="11" y="11" width="58" height="58" rx="13" fill="${fill}"${strokeAttr} />`
    },
    {
      id: 'triangle',
      label: 'Kolmio',
      colorObj: PALETTE_COLORS[2],
      render: (fill, strokeAttr) => `<path d="M40 9 C43.1 9 45.3 10.8 46.8 13.6 L71.2 58.8 C73.5 63.1 70.5 68 65.6 68 L14.4 68 C9.5 68 6.5 63.1 8.8 58.8 L33.2 13.6 C34.7 10.8 36.9 9 40 9 Z" fill="${fill}"${strokeAttr} />`
    },
    {
      id: 'star',
      label: 'Tähti',
      colorObj: PALETTE_COLORS[3],
      render: (fill, strokeAttr) => `<path d="M40 8 C42.5 8 47.6 23.1 50 25.4 C52.4 27.4 68.4 28.9 70.2 31.5 C71.7 33.9 59.7 44.4 58.8 47.6 C57.9 50.9 61.2 66.2 58.8 68.5 C56.4 70.3 43.2 62.1 40 62.1 C36.8 62.1 23.6 70.3 21.2 68.5 C18.8 66.2 22.1 50.9 21.2 47.6 C20.3 44.4 8.3 33.9 9.8 31.5 C11.6 28.9 27.6 27.4 30 25.4 C32.4 23.1 37.5 8 40 8 Z" fill="${fill}"${strokeAttr} />`
    },
    {
      id: 'diamond',
      label: 'Salmiakki',
      colorObj: PALETTE_COLORS[4],
      render: (fill, strokeAttr) => `<rect x="17" y="17" width="46" height="46" rx="9" fill="${fill}"${strokeAttr} transform="rotate(45 40 40)" />`
    },
    {
      id: 'heart',
      label: 'Sydän',
      colorObj: PALETTE_COLORS[5],
      render: (fill, strokeAttr) => `<path d="M40 70 C37.8 70 9 52.2 9 30.8 C9 19.4 17.6 11.5 27.6 11.5 C33.6 11.5 37.8 14.8 40 18.8 C42.2 14.8 46.4 11.5 52.4 11.5 C62.4 11.5 71 19.4 71 30.8 C71 52.2 42.2 70 40 70 Z" fill="${fill}"${strokeAttr} />`
    }
  ];

  function renderShapeSvg(shape, colorHex, opts = {}) {
    const { scale = 1, count = 1, stroke = '' } = opts;
    const strokeAttr = stroke ? ` stroke="${stroke}" stroke-width="2" stroke-linejoin="round"` : '';
    const inner = shape.render(colorHex, strokeAttr);

    if (count === 2) {
      const s = 0.44;
      return `<svg viewBox="0 0 80 80" aria-hidden="true">
        <g transform="translate(20 40) scale(${s}) translate(-40 -40)">${inner}</g>
        <g transform="translate(60 40) scale(${s}) translate(-40 -40)">${inner}</g>
      </svg>`;
    }

    if (count === 3) {
      const s = 0.39;
      return `<svg viewBox="0 0 80 80" aria-hidden="true">
        <g transform="translate(40 21) scale(${s}) translate(-40 -40)">${inner}</g>
        <g transform="translate(20 58) scale(${s}) translate(-40 -40)">${inner}</g>
        <g transform="translate(60 58) scale(${s}) translate(-40 -40)">${inner}</g>
      </svg>`;
    }

    if (scale !== 1) {
      return `<svg viewBox="0 0 80 80" aria-hidden="true">
        <g transform="translate(40 40) scale(${scale}) translate(-40 -40)">${inner}</g>
      </svg>`;
    }

    return `<svg viewBox="0 0 80 80" aria-hidden="true">${inner}</svg>`;
  }

  // Dual-coded 1D symbols (distinct shape + distinct color)
  const SYMBOLS = SHAPES.map(shape => ({
    id: shape.id,
    label: shape.label,
    color: shape.colorObj.hex,
    colorObj: shape.colorObj,
    shape,
    svg: renderShapeSvg(shape, shape.colorObj.hex, { stroke: shape.colorObj.stroke || '' })
  }));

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
      missingLen: 6,             // 2 full cycles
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
      missingLen: 6,             // 2 full cycles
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
      missingLen: 8,             // 2 full cycles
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
      missingLen: 8,             // 2 full cycles
      sameLen: 8,
      sameDistractors: [
        [0, 1, 1, 2, 0, 1, 1, 2],// ABBC (3 symbols)
        [0, 0, 1, 2, 0, 0, 1, 2] // AABC (3 symbols)
      ]
    }
  };

  /* ========================================================================
     DOM ELEMENTS
     ======================================================================== */
  const el = {
    setupScreen: document.getElementById('setup-screen'),
    gameScreen: document.getElementById('game-screen'),
    setupHome: document.getElementById('btn-setup-home'),
    setupAsideArt: document.getElementById('setup-aside-art'),
    setupTask: document.getElementById('setup-task'),
    setupTierGroup: document.getElementById('setup-tier-group'),
    setupTier: document.getElementById('setup-tier'),
    setupMatrixGroup: document.getElementById('setup-matrix-group'),
    setupMatrix: document.getElementById('setup-matrix'),
    setupMode: document.getElementById('setup-mode'),
    btnStart: document.getElementById('btn-start'),

    progressDots: document.getElementById('progress-dots'),
    btnExit: document.getElementById('btn-exit'),

    stageCard: document.getElementById('stage-card'),
    stripWorkspace: document.getElementById('strip-workspace'),
    patternRow: document.getElementById('pattern-row'),
    unitBar: document.getElementById('unit-bar'),

    sameWorkspace: document.getElementById('same-workspace'),
    sameModelWrap: document.getElementById('same-model-wrap'),
    sameModelRow: document.getElementById('same-model-row'),
    sameModelUnits: document.getElementById('same-model-units'),
    sameChoices: document.getElementById('same-choices'),

    matrixWorkspace: document.getElementById('matrix-workspace'),
    matrixGrid: document.getElementById('matrix-grid'),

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
  const setupButtons = { task: [], tier: [], matrix: [], mode: [] };

  function allowedTiersForTask(taskId) {
    if (taskId === 'parit') return new Set(['tri', 'mix']);
    return new Set(['ab', 'tri', 'mix']);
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
    const isMatrix = config.taskId === 'matriisi';
    el.setupTierGroup.classList.toggle('hidden', isMatrix);
    el.setupMatrixGroup.classList.toggle('hidden', !isMatrix);

    const allowedTiers = allowedTiersForTask(config.taskId);
    if (!isMatrix && !allowedTiers.has(config.tierId)) {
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
    for (const b of setupButtons.matrix) {
      const on = b.dataset.val === config.matrixSizeId;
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
    setupButtons.matrix = buildSingleSelect(el.setupMatrix, MATRIX_SIZES, v => { config.matrixSizeId = v; });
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

  function pickSymbolSet(count, excludeIds = []) {
    const exclude = new Set(excludeIds);
    const pool = SYMBOLS.filter(s => !exclude.has(s.id));
    let picked = shuffle(pool).slice(0, count);
    if (excludeIds.length === 0 && picked[0].id === lastFirstSymId && pool.length > count) {
      picked = shuffle(pool).slice(0, count);
    }
    if (excludeIds.length === 0) {
      lastFirstSymId = picked[0].id;
    }
    return picked;
  }

  /* ========================================================================
     ITEM GENERATORS (Jatka, Puuttuva, Parit, Matriisi)
     ======================================================================== */
  function getPoolForConfig() {
    if (config.taskId === 'matriisi') {
      if (config.matrixSizeId === '2x2') return ['m2-color', 'm2-size', 'm2-count'];
      if (config.matrixSizeId === '3x3') return ['m3-color', 'm3-latin', 'm3-count'];
      return ['m2-color', 'm2-size', 'm2-count', 'm3-color', 'm3-latin', 'm3-count'];
    }
    if (config.tierId === 'ab') return ['AB:0', 'AB:1', 'AB:2', 'AB:3'];
    if (config.tierId === 'tri') return ['AAB', 'ABB', 'ABC'];
    return ['AB', 'AAB', 'ABB', 'ABC', 'AABB', 'ABBC', 'ABAC'];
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
      const candidates = [];
      for (let i = 1; i < totalLen - 1; i++) candidates.push(i);
      blankIndices = [pick(candidates)];
    }

    const patternIdx = expandCore(rule.core, totalLen);
    const tiles = patternIdx.map(symIdx => palette[symIdx]);

    const choices = shuffle(palette).map(sym => ({
      id: sym.id,
      label: sym.label,
      svg: sym.svg
    }));

    return {
      kind: 'strip',
      ruleId: rule.id,
      unitLen: rule.core.length,
      tiles,
      blankIndices,
      answers: blankIndices.map(idx => tiles[idx].id),
      choices
    };
  }

  function generateParitItem(ruleKey) {
    const ruleId = ruleKey.split(':')[0];
    const rule = REPEATING_RULES[ruleId] || REPEATING_RULES.AAB;

    const modelPalette = pickSymbolSet(rule.symCount);
    const choicePalette = pickSymbolSet(rule.symCount, modelPalette.map(s => s.id));

    const modelIdx = expandCore(rule.core, rule.sameLen);
    const modelCanon = canonicalPattern(modelIdx);
    const modelTiles = modelIdx.map(i => modelPalette[i]);

    const rawOptions = [
      { seq: modelIdx, isCorrect: true },
      ...rule.sameDistractors
        .filter(d => canonicalPattern(d) !== modelCanon)
        .slice(0, 2)
        .map(d => ({ seq: d, isCorrect: false }))
    ];

    const options = shuffle(rawOptions).map((opt, idx) => {
      const symMap = shuffle(choicePalette);
      return {
        id: `opt-${idx}`,
        isCorrect: opt.isCorrect,
        tiles: opt.seq.map(i => symMap[i])
      };
    });

    return {
      kind: 'parit',
      ruleId: rule.id,
      unitLen: rule.core.length,
      modelTiles,
      options
    };
  }

  function makeMatrixCell(shape, colorObj, opts = {}) {
    const { scale = 1, count = 1 } = opts;
    const sizeLabel = scale < 1 ? 'Pieni ' : '';
    const countLabel = count > 1 ? `${count} × ` : '';
    return {
      id: `${shape.id}:${colorObj.id}:${scale}:${count}`,
      label: `${countLabel}${sizeLabel}${colorObj.label} ${shape.label}`,
      svg: renderShapeSvg(shape, colorObj.hex, { scale, count, stroke: colorObj.stroke || '' })
    };
  }

  function generateMatrixItem(ruleKey) {
    const transpose = Math.random() < 0.5;

    if (ruleKey === 'm2-color') {
      const shapes = shuffle(SHAPES).slice(0, 2);
      const colors = shuffle(MATRIX_COLORS).slice(0, 2);
      const cells = [];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const s = transpose ? shapes[c] : shapes[r];
          const col = transpose ? colors[r] : colors[c];
          cells.push(makeMatrixCell(s, col));
        }
      }
      const target = cells[3];
      const choices = shuffle([
        makeMatrixCell(shapes[1], colors[1]),
        makeMatrixCell(shapes[1], colors[0]),
        makeMatrixCell(shapes[0], colors[1]),
        makeMatrixCell(shapes[0], colors[0])
      ]);
      return { kind: 'matrix', dim: 2, ruleId: ruleKey, cells, answer: target, choices };
    }

    if (ruleKey === 'm2-size') {
      const syms = pickSymbolSet(2);
      const colObjs = syms.map(s => s.colorObj);
      const scales = Math.random() < 0.5 ? [0.50, 1] : [1, 0.50];
      const cells = [];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const symIdx = transpose ? c : r;
          const sc = transpose ? scales[r] : scales[c];
          cells.push(makeMatrixCell(syms[symIdx].shape, colObjs[symIdx], { scale: sc }));
        }
      }
      const target = cells[3];
      const choices = shuffle([
        makeMatrixCell(syms[1].shape, colObjs[1], { scale: scales[1] }),
        makeMatrixCell(syms[1].shape, colObjs[1], { scale: scales[0] }),
        makeMatrixCell(syms[0].shape, colObjs[0], { scale: scales[1] }),
        makeMatrixCell(syms[0].shape, colObjs[0], { scale: scales[0] })
      ]);
      return { kind: 'matrix', dim: 2, ruleId: ruleKey, cells, answer: target, choices };
    }

    if (ruleKey === 'm2-count') {
      const syms = pickSymbolSet(2);
      const colObjs = syms.map(s => s.colorObj);
      const counts = Math.random() < 0.7 ? [1, 2] : [2, 1];
      const cells = [];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const symIdx = transpose ? c : r;
          const cnt = transpose ? counts[r] : counts[c];
          cells.push(makeMatrixCell(syms[symIdx].shape, colObjs[symIdx], { count: cnt }));
        }
      }
      const target = cells[3];
      const choices = shuffle([
        makeMatrixCell(syms[1].shape, colObjs[1], { count: counts[1] }),
        makeMatrixCell(syms[1].shape, colObjs[1], { count: counts[0] }),
        makeMatrixCell(syms[0].shape, colObjs[0], { count: counts[1] }),
        makeMatrixCell(syms[0].shape, colObjs[0], { count: counts[0] })
      ]);
      return { kind: 'matrix', dim: 2, ruleId: ruleKey, cells, answer: target, choices };
    }

    if (ruleKey === 'm3-color') {
      const shapes = shuffle(SHAPES).slice(0, 3);
      const colors = shuffle(MATRIX_COLORS).slice(0, 3);
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const s = transpose ? shapes[c] : shapes[r];
          const col = transpose ? colors[r] : colors[c];
          cells.push(makeMatrixCell(s, col));
        }
      }
      const target = cells[8];
      const dCol = Math.random() < 0.5 ? colors[0] : colors[1];
      const dShape = Math.random() < 0.5 ? shapes[0] : shapes[1];
      const otherCol = dCol === colors[0] ? colors[1] : colors[0];
      const otherShape = dShape === shapes[0] ? shapes[1] : shapes[0];
      const choices = shuffle([
        makeMatrixCell(shapes[2], colors[2]),
        makeMatrixCell(shapes[2], dCol),
        makeMatrixCell(dShape, colors[2]),
        makeMatrixCell(otherShape, otherCol)
      ]);
      return { kind: 'matrix', dim: 3, ruleId: ruleKey, cells, answer: target, choices };
    }

    if (ruleKey === 'm3-latin') {
      const syms = pickSymbolSet(3);
      const colObjs = syms.map(s => PALETTE_COLORS.find(c => c.hex === s.color) || PALETTE_COLORS[0]);
      const shift = Math.random() < 0.5 ? 1 : 2;
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const idx = (r * shift + c) % 3;
          cells.push(makeMatrixCell(syms[idx].shape, colObjs[idx]));
        }
      }
      const target = cells[8];
      const choices = shuffle([0, 1, 2].map(i => makeMatrixCell(syms[i].shape, colObjs[i])));
      return { kind: 'matrix', dim: 3, ruleId: ruleKey, cells, answer: target, choices };
    }

    // m3-count: 3 distinct symbols × subitizable counts [1, 2, 3]
    const syms = pickSymbolSet(3);
    const colObjs = syms.map(s => PALETTE_COLORS.find(c => c.hex === s.color) || PALETTE_COLORS[0]);
    const counts = [1, 2, 3];
    const cells = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const symIdx = transpose ? c : r;
        const cnt = transpose ? counts[r] : counts[c];
        cells.push(makeMatrixCell(syms[symIdx].shape, colObjs[symIdx], { count: cnt }));
      }
    }
    const target = cells[8];
    const choices = shuffle([
      makeMatrixCell(syms[2].shape, colObjs[2], { count: 3 }),
      makeMatrixCell(syms[2].shape, colObjs[2], { count: 2 }),
      makeMatrixCell(syms[1].shape, colObjs[1], { count: 3 }),
      makeMatrixCell(syms[0].shape, colObjs[0], { count: 2 })
    ]);
    return { kind: 'matrix', dim: 3, ruleId: ruleKey, cells, answer: target, choices };
  }

  function generateItem(key) {
    if (config.taskId === 'parit') return generateParitItem(key);
    if (config.taskId === 'matriisi') return generateMatrixItem(key);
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
    solved: false
  };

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
     SHARED DOCK CHOICE PAD (Jatka, Puuttuva & Matriisi)
     ======================================================================== */
  function renderChoicePad(choices, onPick) {
    el.choicePad.className = `choice-pad choices-${choices.length}`;
    const frag = document.createDocumentFragment();

    choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.dataset.choiceId = choice.id;
      btn.dataset.keyIdx = String(idx);
      btn.setAttribute('aria-label', choice.label);
      btn.innerHTML = choice.svg;
      MatikkaUI.bindFastTap(btn, () => onPick(btn, choice.id));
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

  /* ========================================================================
     RENDERING — STRIP WORKSPACE (Jatka & Puuttuva)
     ======================================================================== */
  function renderStripWorkspace(item) {
    el.sameWorkspace.classList.add('hidden');
    el.matrixWorkspace.classList.add('hidden');
    el.stripWorkspace.classList.remove('hidden');

    const total = item.tiles.length;
    el.patternRow.style.setProperty('--cols', String(total));

    const isTeacher = config.modeId === 'teacher';
    const rowMax = isTeacher
      ? (total <= 6 ? '1060px' : '1240px')
      : (total <= 6 ? '740px' : '850px');
    el.patternRow.style.setProperty('--row-max', rowMax);
    el.unitBar.style.setProperty('--row-max', rowMax);

    const frag = document.createDocumentFragment();
    const blankSet = new Set(item.blankIndices);

    item.tiles.forEach((tile, idx) => {
      const cell = document.createElement('div');
      cell.className = 'pat-tile';
      cell.dataset.idx = String(idx);

      if (blankSet.has(idx)) {
        const blankOrder = item.blankIndices.indexOf(idx);
        cell.classList.add(blankOrder === 0 ? 'is-active-slot' : 'is-queued-slot');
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
      renderChoicePad(item.choices, handleStripChoice);
    }
  }

  function disableChoicePad() {
    el.choicePad.querySelectorAll('.choice-btn').forEach(b => {
      b.disabled = true;
    });
  }

  let canAdvance = false;
  function enableAdvanceNextFrame() {
    canAdvance = false;
    requestAnimationFrame(() => {
      if (turnState.solved) canAdvance = true;
    });
  }

  function handleStripChoice(btn, choiceId) {
    if (!currentItem || currentItem.kind !== 'strip' || turnState.solved || isTeacherMode()) return;
    if (MatikkaUI.isSwapping(el.stripWorkspace)) return;
    if (btn.disabled) return;

    const slotPos = turnState.activeSlotPos;
    const expectedId = currentItem.answers[slotPos];
    const tileIdx = currentItem.blankIndices[slotPos];
    const targetTile = el.patternRow.children[tileIdx];

    if (choiceId === expectedId) {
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
        el.unitBar.classList.remove('is-concealed');

        session.record({ correct: !turnState.hadMistake });
        updateProgress();

        disableChoicePad();
        MatikkaUI.markChosen(btn);
        el.choicePad.classList.add('hidden');
        el.nextBar.classList.remove('hidden');
        enableAdvanceNextFrame();
      }
    } else {
      turnState.hadMistake = true;
      btn.disabled = true;
      btn.classList.add('wrong');
      el.stageCard.classList.add('state-retry');
      el.unitBar.classList.remove('is-concealed');
    }
  }

  /* ========================================================================
     RENDERING — PARIT WORKSPACE (De-boxed Pattern Abstraction)
     ======================================================================== */
  function renderParitWorkspace(item) {
    el.stripWorkspace.classList.add('hidden');
    el.matrixWorkspace.classList.add('hidden');
    el.sameWorkspace.classList.remove('hidden');

    const total = item.modelTiles.length;
    const isTeacher = config.modeId === 'teacher';
    const sameMax = isTeacher
      ? (total <= 6 ? '960px' : '1100px')
      : (total <= 6 ? '700px' : '800px');

    el.sameModelWrap.style.setProperty('--cols', String(total));
    el.sameModelWrap.style.setProperty('--same-max', sameMax);
    el.sameChoices.style.setProperty('--cols', String(total));
    el.sameChoices.style.setProperty('--same-max', sameMax);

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
        MatikkaUI.bindFastTap(btn, () => handleParitChoice(btn, opt));
      }
      choicesFrag.appendChild(btn);
    });
    el.sameChoices.replaceChildren(choicesFrag);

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

  function handleParitChoice(btn, opt) {
    if (!currentItem || currentItem.kind !== 'parit' || turnState.solved || isTeacherMode()) return;
    if (MatikkaUI.isSwapping(el.sameWorkspace)) return;
    if (btn.disabled) return;

    if (opt.isCorrect) {
      turnState.solved = true;
      el.stageCard.classList.remove('state-retry');
      el.stageCard.classList.add('state-correct');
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
      enableAdvanceNextFrame();
    } else {
      turnState.hadMistake = true;
      btn.disabled = true;
      btn.classList.add('wrong');
      el.stageCard.classList.add('state-retry');
      el.sameModelUnits.classList.remove('is-concealed');
    }
  }

  /* ========================================================================
     RENDERING — MATRIISI WORKSPACE (2x2 & 3x3 Visual Pattern Matrix)
     ======================================================================== */
  function renderMatrixWorkspace(item) {
    el.stripWorkspace.classList.add('hidden');
    el.sameWorkspace.classList.add('hidden');
    el.matrixWorkspace.classList.remove('hidden');

    const dim = item.dim;
    const total = dim * dim;
    const targetIdx = total - 1;

    el.matrixGrid.className = dim === 3 ? 'matrix-grid dim-3' : 'matrix-grid';

    const frag = document.createDocumentFragment();
    item.cells.forEach((cellData, idx) => {
      const r = Math.floor(idx / dim);
      const c = idx % dim;
      const tile = document.createElement('div');
      tile.className = 'mat-tile';
      tile.dataset.idx = String(idx);

      if (idx === targetIdx) {
        tile.classList.add('is-active-slot');
        tile.innerHTML = `<span class="pat-q" aria-label="Puuttuva">?</span>`;
      } else {
        if (r === dim - 1 || c === dim - 1) {
          tile.classList.add('is-axis-hint');
        }
        tile.innerHTML = cellData.svg;
        tile.setAttribute('aria-label', cellData.label);
      }
      frag.appendChild(tile);
    });

    el.matrixGrid.replaceChildren(frag);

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
      renderChoicePad(item.choices, handleMatrixChoice);
    }
  }

  function handleMatrixChoice(btn, choiceId) {
    if (!currentItem || currentItem.kind !== 'matrix' || turnState.solved || isTeacherMode()) return;
    if (MatikkaUI.isSwapping(el.matrixWorkspace)) return;
    if (btn.disabled) return;

    const targetIdx = currentItem.dim * currentItem.dim - 1;
    const targetTile = el.matrixGrid.children[targetIdx];

    if (choiceId === currentItem.answer.id) {
      turnState.solved = true;
      targetTile.classList.remove('is-active-slot');
      targetTile.classList.add('is-verified');
      targetTile.innerHTML = currentItem.answer.svg;
      targetTile.setAttribute('aria-label', currentItem.answer.label);
      const svgEl = targetTile.querySelector('svg');
      if (svgEl) svgEl.classList.add('reveal-pop');

      el.stageCard.classList.remove('state-retry');
      el.stageCard.classList.add('state-correct');

      session.record({ correct: !turnState.hadMistake });
      updateProgress();

      disableChoicePad();
      MatikkaUI.markChosen(btn);
      el.choicePad.classList.add('hidden');
      el.nextBar.classList.remove('hidden');
      enableAdvanceNextFrame();
    } else {
      turnState.hadMistake = true;
      btn.disabled = true;
      btn.classList.add('wrong');
      el.stageCard.classList.add('state-retry');
    }
  }

  /* ========================================================================
     TAULU (TEACHER) REVEAL
     ======================================================================== */
  function revealTeacherAnswer() {
    if (!currentItem || turnState.solved || !isTeacherMode()) return;
    if (MatikkaUI.isSwapping(getActiveWorkspace())) return;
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
      el.unitBar.classList.remove('is-concealed');
    } else if (currentItem.kind === 'parit') {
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
    } else {
      const targetIdx = currentItem.dim * currentItem.dim - 1;
      const targetTile = el.matrixGrid.children[targetIdx];
      if (targetTile) {
        targetTile.classList.remove('is-active-slot');
        targetTile.classList.add('is-teacher-verified');
        targetTile.innerHTML = currentItem.answer.svg;
        targetTile.setAttribute('aria-label', currentItem.answer.label);
        const svgEl = targetTile.querySelector('svg');
        if (svgEl) svgEl.classList.add('reveal-pop');
      }
    }

    el.btnGmReveal.classList.add('hidden');
    el.btnGmNext.classList.remove('hidden');
    enableAdvanceNextFrame();
  }

  /* ========================================================================
     TURN LIFECYCLE
     ======================================================================== */
  function getActiveWorkspace() {
    if (config.taskId === 'parit') return el.sameWorkspace;
    if (config.taskId === 'matriisi') return el.matrixWorkspace;
    return el.stripWorkspace;
  }

  function loadNextTurn(animate = false) {
    const activeWorkspace = getActiveWorkspace();
    // Ignore instant double-taps or taps while a turn change is already fading through
    if (animate && (!canAdvance || MatikkaUI.isSwapping(activeWorkspace))) return;
    canAdvance = false;

    if (!isTeacherMode() && session.isDone()) {
      showEndScreen();
      return;
    }

    // Fade-through: old pattern fades out, new one fades in right after (synchronous mount)
    MatikkaUI.swapContent(activeWorkspace, () => {
      const key = isTeacherMode() ? nextTeacherKey() : session.current().key;
      currentItem = generateItem(key);
      turnState = {
        activeSlotPos: 0,
        hadMistake: false,
        solved: false
      };

      el.stageCard.classList.remove('state-correct', 'state-retry', 'state-teacher-focus');
      updateProgress();

      if (currentItem.kind === 'parit') {
        renderParitWorkspace(currentItem);
      } else if (currentItem.kind === 'matrix') {
        renderMatrixWorkspace(currentItem);
      } else {
        renderStripWorkspace(currentItem);
      }
    }, { animate });
  }

  function startSession() {
    canAdvance = false;
    el.endScreen.classList.add('hidden');
    if (exitModalCtrl) exitModalCtrl.close({ immediate: true });
    el.setupScreen.classList.add('hidden');
    el.gameScreen.classList.remove('hidden');
    el.gameScreen.classList.toggle('mode-teacher', isTeacherMode());
    el.gameScreen.classList.toggle('is-parit-mode', config.taskId === 'parit');

    lastFirstSymId = null;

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
    MatikkaUI.clearSwap([el.stripWorkspace, el.sameWorkspace, el.matrixWorkspace]);
    canAdvance = false;
    el.endScreen.classList.add('hidden');
    if (exitModalCtrl) exitModalCtrl.close({ immediate: true });
    el.gameScreen.classList.add('hidden');
    el.setupScreen.classList.add('is-returning');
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
      } else if (currentItem && currentItem.kind === 'matrix') {
        const btn = el.choicePad.children[idx];
        if (btn && !btn.disabled) {
          handleMatrixChoice(btn, btn.dataset.choiceId);
        }
      } else if (currentItem && currentItem.kind === 'parit') {
        const btn = el.sameChoices.children[idx];
        const opt = currentItem.options[idx];
        if (btn && opt && !btn.disabled) {
          handleParitChoice(btn, opt);
        }
      }
    }
  });

  initSetup();
})();
