/* Sarjoittaminen — Evidence-Based Patterning & 2D Visual Matrix Engine
 * Modes: Jatka (extend repeating & dual-rule patterns by 2 slots),
 *        Puuttuva (internal missing-item interpolation, 1 or 2 non-adjacent gaps),
 *        Parit (pattern & cross-attribute abstraction across disjoint sets),
 *        Matriisi (2x2, 3x3 & Haaste Raven's-style visual pattern matrices).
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
    { id: 'tri',  label: 'AAB · ABC' },
    { id: 'quad', label: 'AABB · ABCD' },
    { id: 'hard', label: 'Haaste' }
  ];

  const MATRIX_TIERS = [
    { id: '2x2',  label: '2×2' },
    { id: '3x3',  label: '3×3' },
    { id: 'hard', label: 'Haaste' }
  ];

  const MODES = [
    { id: 'player',  label: 'iPad' },
    { id: 'teacher', label: 'Taulu' }
  ];

  const config = {
    taskId: 'jatka',
    tierId: 'tri',
    matrixTierId: '2x2',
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

  // Unmistakably asymmetric directional shapes (0° points UP, rotates cleanly around 40,40)
  const DIR_SHAPES = [
    {
      id: 'arrow',
      label: 'Nuoli',
      render: (fill, strokeAttr) => `<path d="M40 9 C42.2 9 44.2 10 45.6 11.5 L67.6 34.8 C70.4 37.8 68.3 42.8 64.1 42.8 L52 42.8 L52 64.5 C52 68.1 49.1 71 45.5 71 L34.5 71 C30.9 71 28 68.1 28 64.5 L28 42.8 L15.9 42.8 C11.7 42.8 9.6 37.8 12.4 34.8 L34.4 11.5 C35.8 10 37.8 9 40 9 Z" fill="${fill}"${strokeAttr} />`
    },
    {
      id: 'half',
      label: 'Puoliympyrä',
      render: (fill, strokeAttr) => `<path d="M9 52 A31 31 0 0 1 71 52 C71 55.2 68.5 57.5 65.2 57.5 L14.8 57.5 C11.5 57.5 9 55.2 9 52 Z" fill="${fill}"${strokeAttr} />`
    },
    {
      id: 'drop',
      label: 'Pisara',
      render: (fill, strokeAttr) => `<path d="M40 8 C42.6 8 65 31.8 65 48 A25 25 0 1 1 15 48 C15 31.8 37.4 8 40 8 Z" fill="${fill}"${strokeAttr} />`
    }
  ];

  const ANGLE_LABELS = { 0: 'ylös', 90: 'oikealle', 180: 'alas', 270: 'vasemmalle' };

  function renderShapeSvg(shape, colorHex, opts = {}) {
    const { scale = 1, count = 1, rotate = 0, stroke = '' } = opts;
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

    const transforms = [];
    if (rotate) transforms.push(`rotate(${rotate} 40 40)`);
    if (scale !== 1) transforms.push(`translate(40 40) scale(${scale}) translate(-40 -40)`);

    if (transforms.length) {
      return `<svg viewBox="0 0 80 80" aria-hidden="true">
        <g transform="${transforms.join(' ')}">${inner}</g>
      </svg>`;
    }

    return `<svg viewBox="0 0 80 80" aria-hidden="true">${inner}</svg>`;
  }

  // 3-slot horizontal track with active shape at pos 0..2
  function renderPos3Svg(shape, colorObj, pos) {
    const strokeAttr = colorObj.stroke ? ` stroke="${colorObj.stroke}" stroke-width="2.5" stroke-linejoin="round"` : '';
    const inner = shape.render(colorObj.hex, strokeAttr);
    const wells = [0, 1, 2].map(i => {
      const x = 4 + i * 25;
      return `<rect x="${x}" y="27" width="22" height="26" rx="7" fill="#E8EFF6" stroke="#C5D3E3" stroke-width="1.6" />`;
    }).join('');
    const cx = 15 + pos * 25;
    return `<svg viewBox="0 0 80 80" aria-hidden="true">
      ${wells}
      <g transform="translate(${cx} 40) scale(0.27) translate(-40 -40)">${inner}</g>
    </svg>`;
  }

  // 2x2 mini-grid with active shape stepping clockwise around corners (0:TL, 1:TR, 2:BR, 3:BL)
  function renderCorner4Svg(shape, colorObj, corner) {
    const strokeAttr = colorObj.stroke ? ` stroke="${colorObj.stroke}" stroke-width="2.4" stroke-linejoin="round"` : '';
    const inner = shape.render(colorObj.hex, strokeAttr);
    const coords = [
      { wx: 8,  wy: 8,  cx: 22, cy: 22 },
      { wx: 44, wy: 8,  cx: 58, cy: 22 },
      { wx: 44, wy: 44, cx: 58, cy: 58 },
      { wx: 8,  wy: 44, cx: 22, cy: 58 }
    ];
    const wells = coords.map(pt =>
      `<rect x="${pt.wx}" y="${pt.wy}" width="28" height="28" rx="8" fill="#E8EFF6" stroke="#C5D3E3" stroke-width="1.6" />`
    ).join('');
    const act = coords[corner % 4];
    return `<svg viewBox="0 0 80 80" aria-hidden="true">
      ${wells}
      <g transform="translate(${act.cx} ${act.cy}) scale(0.32) translate(-40 -40)">${inner}</g>
    </svg>`;
  }

  // Dual-coded 1D symbols (distinct shape + distinct CVD-safe color)
  const SYMBOLS = SHAPES.map(shape => ({
    id: `${shape.id}:${shape.colorObj.id}:1:0`,
    baseId: shape.id,
    label: shape.label,
    color: shape.colorObj.hex,
    colorObj: shape.colorObj,
    shape,
    svg: renderShapeSvg(shape, shape.colorObj.hex, { stroke: shape.colorObj.stroke || '' })
  }));

  function makeTileToken(shape, colorObj, opts = {}) {
    const { scale = 1, rotate = 0, count = 1 } = opts;
    const sizeLabel = scale < 1 ? 'Pieni ' : '';
    const countLabel = count > 1 ? `${count} × ` : '';
    const rotLabel = rotate ? ` ${ANGLE_LABELS[rotate] || ''}` : '';
    return {
      id: `${shape.id}:${colorObj.id}:${scale}:${rotate}:${count}`,
      shape,
      colorObj,
      scale,
      rotate,
      count,
      label: `${countLabel}${sizeLabel}${colorObj.label} ${shape.label}${rotLabel}`.trim(),
      svg: renderShapeSvg(shape, colorObj.hex, { scale, rotate, count, stroke: colorObj.stroke || '' })
    };
  }

  /* ========================================================================
     REPEATING PATTERN RULES & NON-ISOMORPHIC DISTRACTORS
     ======================================================================== */
  const REPEATING_RULES = {
    AAB: {
      id: 'AAB',
      core: [0, 0, 1],
      symCount: 2,
      extendShown: [6, 5],       // 8 tiles (A,A) or 7 tiles (B,A)
      missingLen: 6,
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
      extendShown: [6, 5],       // 8 tiles (A,B) or 7 tiles (B,A)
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
      extendShown: [6, 5],       // 8 tiles (A,B) or 7 tiles (C,A)
      missingLen: 6,
      sameLen: 6,
      sameDistractors: [
        [0, 0, 1, 1, 2, 2],      // AABBCC (3 symbols, 2 each)
        [0, 1, 2, 2, 1, 0]       // ABCCBA (3 symbols, mirror)
      ]
    },
    AABB: {
      id: 'AABB',
      core: [0, 0, 1, 1],
      symCount: 2,
      extendShown: [6],          // A A B B A A [?] [?] -> B, B (8 tiles)
      missingLen: 8,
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
        [0, 1, 2, 1, 0, 1, 2, 1],// ABCB (3 symbols)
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
    },
    AABC: {
      id: 'AABC',
      core: [0, 0, 1, 2],
      symCount: 3,
      extendShown: [6],          // A A B C A A [?] [?] -> B, C (8 tiles)
      missingLen: 8,
      sameLen: 8,
      sameDistractors: [
        [0, 1, 1, 2, 0, 1, 1, 2],// ABBC (3 symbols)
        [0, 1, 2, 2, 0, 1, 2, 2] // ABCC (3 symbols)
      ]
    },
    ABCD: {
      id: 'ABCD',
      core: [0, 1, 2, 3],
      symCount: 4,
      extendShown: [6],          // A B C D A B [?] [?] -> C, D (8 tiles)
      missingLen: 8,
      sameLen: 8,
      sameDistractors: [
        [0, 0, 1, 1, 2, 2, 3, 3],// AABBCCDD (4 symbols, 2 each)
        [0, 1, 2, 3, 3, 2, 1, 0] // ABCDDCBA (4 symbols, mirror)
      ]
    },
    AABBC: {
      id: 'AABBC',
      core: [0, 0, 1, 1, 2],
      symCount: 3,
      extendShown: [7],          // A A B B C A A [?] [?] -> B, B (9 tiles)
      missingLen: 10
    },
    ABCCB: {
      id: 'ABCCB',
      core: [0, 1, 2, 2, 1],
      symCount: 3,
      extendShown: [7],          // A B C C B A B [?] [?] -> C, C (9 tiles)
      missingLen: 10
    },
    ABABC: {
      id: 'ABABC',
      core: [0, 1, 0, 1, 2],
      symCount: 3,
      extendShown: [7],          // A B A B C A B [?] [?] -> A, B (9 tiles)
      missingLen: 10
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
     SETUP SCREEN — BUILT ONCE, TOGGLED IN PLACE (ZERO DISABLED PILLS)
     ======================================================================== */
  const setupButtons = { task: [], tier: [], matrix: [], mode: [] };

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

    for (const b of setupButtons.task) {
      const on = b.dataset.val === config.taskId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    for (const b of setupButtons.tier) {
      b.disabled = false;
      const on = b.dataset.val === config.tierId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    for (const b of setupButtons.matrix) {
      const on = b.dataset.val === config.matrixTierId;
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
    setupButtons.matrix = buildSingleSelect(el.setupMatrix, MATRIX_TIERS, v => { config.matrixTierId = v; });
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

  function uniqueById(tokens) {
    const seen = new Set();
    const out = [];
    for (const t of tokens) {
      if (!seen.has(t.id)) {
        seen.add(t.id);
        out.push(t);
      }
    }
    return out;
  }

  let lastFirstSymId = null;

  function pickSymbolSet(count, excludeBaseIds = []) {
    const exclude = new Set(excludeBaseIds);
    const pool = SYMBOLS.filter(s => !exclude.has(s.baseId));
    let picked = shuffle(pool).slice(0, count);
    if (excludeBaseIds.length === 0 && picked[0].baseId === lastFirstSymId && pool.length > count) {
      picked = shuffle(pool).slice(0, count);
    }
    if (excludeBaseIds.length === 0) {
      lastFirstSymId = picked[0].baseId;
    }
    return picked;
  }

  function buildAttributePalette(attrMode, count, excludeShapeIds = [], excludeColorIds = []) {
    const exS = new Set(excludeShapeIds);
    const exC = new Set(excludeColorIds);
    const shapesPool = shuffle(SHAPES.filter(s => !exS.has(s.id)));
    const colorsPool = shuffle(MATRIX_COLORS.filter(c => !exC.has(c.id)));
    const fullColorsPool = shuffle(PALETTE_COLORS.filter(c => !exC.has(c.id)));
    const availColors = colorsPool.length >= 1 ? colorsPool : fullColorsPool;

    if (attrMode === 'shape') {
      // Same color, distinct shapes — kids must track shape alone
      const col = availColors[0];
      return shapesPool.slice(0, count).map(s => makeTileToken(s, col));
    }

    if (attrMode === 'size') {
      // Same shape & color, Small vs Big (2 tokens)
      const s = shapesPool[0];
      const col = availColors[0];
      const scales = Math.random() < 0.5 ? [0.46, 1] : [1, 0.46];
      return scales.map(sc => makeTileToken(s, col, { scale: sc }));
    }

    if (attrMode === 'rot') {
      // Single bold directional shape rotating in 90° steps
      const dirShape = pick(DIR_SHAPES);
      const col = availColors[0];
      const startDeg = pick([0, 90, 180, 270]);
      const step = Math.random() < 0.75 ? 90 : 270; // mostly clockwise, occasionally CCW
      const angles = [];
      for (let i = 0; i < count; i++) {
        angles.push((startDeg + i * step) % 360);
      }
      return angles.map(deg => makeTileToken(dirShape, col, { rotate: deg }));
    }

    // Default dual-coded symbols
    return pickSymbolSet(count, excludeShapeIds).map(sym => makeTileToken(sym.shape, sym.colorObj));
  }

  // Ensure strip dock always has 3-4 smart choices (zero 50/50 2-button guessing)
  function buildStripChoices(palette, attrMode, targetCount) {
    const desired = Math.max(targetCount, palette.length);
    const choices = palette.slice();

    if (choices.length < desired) {
      if (attrMode === 'dual') {
        // Plausible cross-color distractors (same shapes, swapped colors)
        const cross = [];
        for (let i = 0; i < palette.length; i++) {
          for (let j = 0; j < palette.length; j++) {
            if (i !== j) {
              cross.push(makeTileToken(palette[i].shape, palette[j].colorObj));
            }
          }
        }
        for (const c of shuffle(cross)) {
          if (choices.length >= desired) break;
          if (!choices.some(x => x.id === c.id)) choices.push(c);
        }
      } else if (attrMode === 'shape') {
        const col = palette[0].colorObj;
        const usedIds = new Set(palette.map(p => p.shape.id));
        const extra = shuffle(SHAPES.filter(s => !usedIds.has(s.id)));
        for (const s of extra) {
          if (choices.length >= desired) break;
          choices.push(makeTileToken(s, col));
        }
      } else if (attrMode === 'size') {
        // Add another shape in matching color at both/one scale for a clean 3rd/4th choice
        const col = palette[0].colorObj;
        const altShape = pick(SHAPES.filter(s => s.id !== palette[0].shape.id));
        choices.push(makeTileToken(altShape, col, { scale: 1 }));
        if (choices.length < desired) {
          choices.push(makeTileToken(altShape, col, { scale: 0.46 }));
        }
      } else if (attrMode === 'rot') {
        const dirShape = palette[0].shape;
        const col = palette[0].colorObj;
        for (const deg of shuffle([0, 90, 180, 270])) {
          if (choices.length >= desired) break;
          const tok = makeTileToken(dirShape, col, { rotate: deg });
          if (!choices.some(x => x.id === tok.id)) choices.push(tok);
        }
      }
    }

    return shuffle(uniqueById(choices).slice(0, desired));
  }

  /* ========================================================================
     ITEM GENERATORS — POOLS BY TASK & TIER
     ======================================================================== */
  function getPoolForConfig() {
    if (config.taskId === 'matriisi') {
      if (config.matrixTierId === '2x2') {
        return ['m2-color', 'm2-size', 'm2-count', 'm2-rotate'];
      }
      if (config.matrixTierId === '3x3') {
        return ['m3-color', 'm3-latin', 'm3-count', 'm3-rotate', 'm3-pos'];
      }
      return ['mh-dual-latin', 'mh-rot-latin', 'mh-count-latin', 'mh-corner', 'mh-pos-latin'];
    }

    if (config.taskId === 'parit') {
      if (config.tierId === 'tri') {
        return ['AAB', 'ABB', 'ABC'];
      }
      if (config.tierId === 'quad') {
        return ['AABB', 'ABBC', 'ABAC', 'AABC', 'ABCD'];
      }
      return [
        'XPARIT:AAB:size',
        'XPARIT:ABB:rot',
        'XPARIT:ABC:shape',
        'XPARIT:AABB:size',
        'XPARIT:ABBC:shape',
        'XPARIT:ABAC:rot',
        'XPARIT:ABCD:rot'
      ];
    }

    // Jatka & Puuttuva
    if (config.tierId === 'tri') {
      return ['AAB:dual', 'ABB:dual', 'ABC:dual'];
    }
    if (config.tierId === 'quad') {
      return [
        'AABB:dual',
        'ABBC:dual',
        'ABAC:shape',
        'AABC:dual',
        'ABCD:dual',
        'ABCD:shape',
        'AABB:size',
        'ABCD:rot'
      ];
    }

    // Haaste tier
    if (config.taskId === 'jatka') {
      return [
        'DUAL:sh2-co3',
        'DUAL:sh3-co2',
        'DUAL:sh3-sz2',
        'DUAL:rot4-co2',
        'FIVE:AABBC',
        'FIVE:ABCCB',
        'FIVE:ABABC'
      ];
    }

    // Puuttuva Haaste (2 non-adjacent gaps + dual-rule missing)
    return [
      'GAP2:AABB:dual',
      'GAP2:ABBC:dual',
      'GAP2:ABAC:shape',
      'GAP2:AABC:dual',
      'GAP2:ABCD:dual',
      'GAP2:ABCD:rot',
      'DUAL:sh2-co3',
      'DUAL:sh3-co2',
      'DUAL:sh3-sz2',
      'DUAL:rot4-co2'
    ];
  }

  /* ========================================================================
     1D STRIP GENERATORS (Jatka & Puuttuva)
     ======================================================================== */
  function generateStandardStrip(ruleId, attrMode, isExtend, twoGaps = false) {
    const rule = REPEATING_RULES[ruleId] || REPEATING_RULES.AAB;
    const palette = buildAttributePalette(attrMode, rule.symCount);

    let totalLen;
    let blankIndices;

    if (isExtend) {
      const shown = pick(rule.extendShown);
      totalLen = shown + 2;
      blankIndices = [shown, shown + 1];
    } else if (twoGaps && rule.missingLen === 8 && rule.core.length === 4) {
      totalLen = 8;
      // Pick 2 non-adjacent internal gaps at DIFFERENT offsets within the 4-item core
      // so every core position 0..3 remains visible in its intact counterpart cycle.
      const pairs = [];
      for (let i = 1; i <= 3; i++) {
        for (let j = 4; j <= 6; j++) {
          if (j - i >= 2 && (i % 4) !== (j % 4)) {
            pairs.push([i, j]);
          }
        }
      }
      blankIndices = pick(pairs);
    } else {
      totalLen = rule.missingLen;
      const candidates = [];
      for (let i = 1; i < totalLen - 1; i++) candidates.push(i);
      blankIndices = [pick(candidates)];
    }

    const patternIdx = expandCore(rule.core, totalLen);
    const tiles = patternIdx.map(symIdx => palette[symIdx]);

    const minChoices = config.tierId === 'tri' ? 3 : (attrMode === 'size' ? 3 : 4);
    const choices = buildStripChoices(palette, attrMode, minChoices);

    return {
      kind: 'strip',
      ruleId: `${rule.id}:${attrMode}`,
      unitLen: rule.core.length,
      tiles,
      blankIndices,
      answers: blankIndices.map(idx => tiles[idx].id),
      choices
    };
  }

  function generateDualRuleStrip(variant, isExtend) {
    const totalLen = 8;
    let tiles = [];
    let unitLen = 6;
    let distractorBuilder;

    if (variant === 'sh2-co3') {
      // Shape alternates AB (period 2), Color cycles ABC (period 3) => combined period 6
      const shapes = shuffle(SHAPES).slice(0, 2);
      const colors = shuffle(MATRIX_COLORS).slice(0, 3);
      for (let i = 0; i < totalLen; i++) {
        tiles.push(makeTileToken(shapes[i % 2], colors[i % 3]));
      }
      unitLen = 6;
      distractorBuilder = (t1, t2) => {
        const altC = colors.find(c => c.id !== t1.colorObj.id && c.id !== (t2 ? t2.colorObj.id : '')) || colors[2];
        const altS = shapes.find(s => s.id !== t1.shape.id) || shapes[1];
        if (t2) {
          return [
            t1,
            t2,
            makeTileToken(t1.shape, t2.colorObj),
            makeTileToken(t2.shape, t1.colorObj)
          ];
        }
        return [
          t1,
          makeTileToken(t1.shape, altC),
          makeTileToken(altS, t1.colorObj),
          makeTileToken(altS, altC)
        ];
      };
    } else if (variant === 'sh3-co2') {
      // Shape cycles ABC (period 3), Color alternates AB (period 2) => combined period 6
      const shapes = shuffle(SHAPES).slice(0, 3);
      const colors = shuffle(MATRIX_COLORS).slice(0, 2);
      for (let i = 0; i < totalLen; i++) {
        tiles.push(makeTileToken(shapes[i % 3], colors[i % 2]));
      }
      unitLen = 6;
      distractorBuilder = (t1, t2) => {
        const altC = colors.find(c => c.id !== t1.colorObj.id) || colors[1];
        const altS = shapes.find(s => s.id !== t1.shape.id && s.id !== (t2 ? t2.shape.id : '')) || shapes[2];
        if (t2) {
          return [
            t1,
            t2,
            makeTileToken(t1.shape, t2.colorObj),
            makeTileToken(t2.shape, t1.colorObj)
          ];
        }
        return [
          t1,
          makeTileToken(t1.shape, altC),
          makeTileToken(altS, t1.colorObj),
          makeTileToken(altS, altC)
        ];
      };
    } else if (variant === 'sh3-sz2') {
      // Shape cycles ABC (period 3), Size alternates Big/Small (period 2) => combined period 6
      const shapes = shuffle(SHAPES).slice(0, 3);
      const col = pick(MATRIX_COLORS);
      const scales = Math.random() < 0.5 ? [1, 0.46] : [0.46, 1];
      for (let i = 0; i < totalLen; i++) {
        tiles.push(makeTileToken(shapes[i % 3], col, { scale: scales[i % 2] }));
      }
      unitLen = 6;
      distractorBuilder = (t1, t2) => {
        const altSc = t1.scale === 1 ? 0.46 : 1;
        const altS = shapes.find(s => s.id !== t1.shape.id && s.id !== (t2 ? t2.shape.id : '')) || shapes[2];
        if (t2) {
          return [
            t1,
            t2,
            makeTileToken(t1.shape, col, { scale: t2.scale }),
            makeTileToken(t2.shape, col, { scale: t1.scale })
          ];
        }
        return [
          t1,
          makeTileToken(t1.shape, col, { scale: altSc }),
          makeTileToken(altS, col, { scale: t1.scale }),
          makeTileToken(altS, col, { scale: altSc })
        ];
      };
    } else {
      // rot4-co2: 90° Rotation cycle (period 4) + Color AB (period 2) => combined period 4
      const dirShape = pick(DIR_SHAPES);
      const colors = shuffle(MATRIX_COLORS).slice(0, 2);
      const startDeg = pick([0, 90, 180, 270]);
      const step = Math.random() < 0.75 ? 90 : 270;
      for (let i = 0; i < totalLen; i++) {
        const deg = (startDeg + i * step) % 360;
        tiles.push(makeTileToken(dirShape, colors[i % 2], { rotate: deg }));
      }
      unitLen = 4;
      distractorBuilder = (t1, t2) => {
        const altC = colors.find(c => c.id !== t1.colorObj.id) || colors[1];
        const altDeg = (t1.rotate + 90) % 360;
        if (t2) {
          return [
            t1,
            t2,
            makeTileToken(dirShape, t2.colorObj, { rotate: t1.rotate }),
            makeTileToken(dirShape, t1.colorObj, { rotate: t2.rotate })
          ];
        }
        return [
          t1,
          makeTileToken(dirShape, altC, { rotate: t1.rotate }),
          makeTileToken(dirShape, t1.colorObj, { rotate: altDeg }),
          makeTileToken(dirShape, altC, { rotate: altDeg })
        ];
      };
    }

    let blankIndices;
    if (isExtend) {
      blankIndices = [6, 7];
    } else {
      // Internal gap inside 2..6 so both sub-rules have rich visible context
      blankIndices = [pick([2, 3, 4, 5, 6])];
    }

    const t1 = tiles[blankIndices[0]];
    const t2 = blankIndices.length > 1 ? tiles[blankIndices[1]] : null;
    const choices = shuffle(uniqueById(distractorBuilder(t1, t2)));

    return {
      kind: 'strip',
      ruleId: `DUAL:${variant}`,
      unitLen,
      tiles,
      blankIndices,
      answers: blankIndices.map(idx => tiles[idx].id),
      choices
    };
  }

  /* ========================================================================
     PARIT GENERATOR (Standard + Cross-Attribute Abstraction)
     ======================================================================== */
  function generateParitItem(ruleKey) {
    let ruleId = ruleKey;
    let modelAttr = 'dual';
    let choiceAttr = 'dual';

    if (ruleKey.startsWith('XPARIT:')) {
      const parts = ruleKey.split(':');
      ruleId = parts[1];
      modelAttr = parts[2];
      // Choice strips use a completely different attribute channel!
      choiceAttr = modelAttr === 'shape' ? 'dual' : (modelAttr === 'size' ? 'dual' : 'shape');
    } else if (ruleKey === 'ABCD') {
      // 4-symbol ABCD: Model = 4 same-color shapes, Choices = 4 directional rotations in another color (0 overlap!)
      modelAttr = 'shape';
      choiceAttr = 'rot';
    }

    const rule = REPEATING_RULES[ruleId] || REPEATING_RULES.AAB;

    const modelPalette = buildAttributePalette(modelAttr, rule.symCount);
    const exShapes = modelPalette.map(t => t.shape.id);
    const exColors = modelPalette.map(t => t.colorObj.id);
    const choicePalette = buildAttributePalette(choiceAttr, rule.symCount, exShapes, exColors);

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
      ruleId: ruleKey,
      unitLen: rule.core.length,
      modelTiles,
      options
    };
  }

  /* ========================================================================
     MATRIISI GENERATOR (2x2, 3x3 & Haaste Raven's-Style Visual Matrices)
     ======================================================================== */
  function makeMatrixCell(shape, colorObj, opts = {}) {
    return makeTileToken(shape, colorObj, opts);
  }

  function makePos3Cell(shape, colorObj, pos) {
    const posLabels = ['vasemmalla', 'keskellä', 'oikealla'];
    return {
      id: `pos3:${shape.id}:${colorObj.id}:${pos}`,
      label: `${colorObj.label} ${shape.label} ${posLabels[pos]}`,
      svg: renderPos3Svg(shape, colorObj, pos)
    };
  }

  function makeCorner4Cell(shape, colorObj, corner) {
    const cornerLabels = ['ylävasen', 'yläoikea', 'alaoikea', 'alavasen'];
    return {
      id: `corner4:${shape.id}:${colorObj.id}:${corner}`,
      label: `${colorObj.label} ${shape.label} ${cornerLabels[corner % 4]}`,
      svg: renderCorner4Svg(shape, colorObj, corner)
    };
  }

  function pickHaasteTargetPos() {
    // 55% classic bottom-right (2,2), 45% internal/edge (1,1), (2,1), (1,2)
    return pick([[2, 2], [2, 2], [2, 2], [1, 1], [2, 1], [1, 2]]);
  }

  function generateMatrixItem(ruleKey) {
    const transpose = Math.random() < 0.5;

    /* ---- 2×2 RULES ---- */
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
      const choices = shuffle([
        makeMatrixCell(shapes[1], colors[1]),
        makeMatrixCell(shapes[1], colors[0]),
        makeMatrixCell(shapes[0], colors[1]),
        makeMatrixCell(shapes[0], colors[0])
      ]);
      return { kind: 'matrix', dim: 2, targetIdx: 3, ruleId: ruleKey, cells, answer: cells[3], choices };
    }

    if (ruleKey === 'm2-size') {
      const syms = pickSymbolSet(2);
      const scales = Math.random() < 0.5 ? [0.48, 1] : [1, 0.48];
      const cells = [];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const symIdx = transpose ? c : r;
          const sc = transpose ? scales[r] : scales[c];
          cells.push(makeMatrixCell(syms[symIdx].shape, syms[symIdx].colorObj, { scale: sc }));
        }
      }
      const choices = shuffle([
        makeMatrixCell(syms[1].shape, syms[1].colorObj, { scale: scales[1] }),
        makeMatrixCell(syms[1].shape, syms[1].colorObj, { scale: scales[0] }),
        makeMatrixCell(syms[0].shape, syms[0].colorObj, { scale: scales[1] }),
        makeMatrixCell(syms[0].shape, syms[0].colorObj, { scale: scales[0] })
      ]);
      return { kind: 'matrix', dim: 2, targetIdx: 3, ruleId: ruleKey, cells, answer: cells[3], choices };
    }

    if (ruleKey === 'm2-count') {
      const syms = pickSymbolSet(2);
      const counts = Math.random() < 0.7 ? [1, 2] : [2, 1];
      const cells = [];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const symIdx = transpose ? c : r;
          const cnt = transpose ? counts[r] : counts[c];
          cells.push(makeMatrixCell(syms[symIdx].shape, syms[symIdx].colorObj, { count: cnt }));
        }
      }
      const choices = shuffle([
        makeMatrixCell(syms[1].shape, syms[1].colorObj, { count: counts[1] }),
        makeMatrixCell(syms[1].shape, syms[1].colorObj, { count: counts[0] }),
        makeMatrixCell(syms[0].shape, syms[0].colorObj, { count: counts[1] }),
        makeMatrixCell(syms[0].shape, syms[0].colorObj, { count: counts[0] })
      ]);
      return { kind: 'matrix', dim: 2, targetIdx: 3, ruleId: ruleKey, cells, answer: cells[3], choices };
    }

    if (ruleKey === 'm2-rotate') {
      const dShapes = shuffle(DIR_SHAPES).slice(0, 2);
      const colors = shuffle(MATRIX_COLORS).slice(0, 2);
      const baseDeg = pick([0, 90, 180, 270]);
      const delta = pick([90, 180]);
      const angles = [baseDeg, (baseDeg + delta) % 360];
      const cells = [];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const idx = transpose ? c : r;
          const deg = transpose ? angles[r] : angles[c];
          cells.push(makeMatrixCell(dShapes[idx], colors[idx], { rotate: deg }));
        }
      }
      const choices = shuffle([
        makeMatrixCell(dShapes[1], colors[1], { rotate: angles[1] }),
        makeMatrixCell(dShapes[1], colors[1], { rotate: angles[0] }),
        makeMatrixCell(dShapes[0], colors[0], { rotate: angles[1] }),
        makeMatrixCell(dShapes[1], colors[1], { rotate: (angles[1] + 90) % 360 === angles[0] ? (angles[1] + 180) % 360 : (angles[1] + 90) % 360 })
      ]);
      return { kind: 'matrix', dim: 2, targetIdx: 3, ruleId: ruleKey, cells, answer: cells[3], choices };
    }

    /* ---- 3×3 STANDARD RULES ---- */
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
      return { kind: 'matrix', dim: 3, targetIdx: 8, ruleId: ruleKey, cells, answer: cells[8], choices };
    }

    if (ruleKey === 'm3-latin') {
      const syms = pickSymbolSet(3);
      const shift = Math.random() < 0.5 ? 1 : 2;
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const idx = (r * shift + c) % 3;
          cells.push(makeMatrixCell(syms[idx].shape, syms[idx].colorObj));
        }
      }
      const ansIdx = (2 * shift + 2) % 3;
      const otherIdx = (ansIdx + 1) % 3;
      // 4 choices: the 3 matrix symbols + 1 cross-color distractor (right shape, wrong color)
      const choices = shuffle([
        makeMatrixCell(syms[0].shape, syms[0].colorObj),
        makeMatrixCell(syms[1].shape, syms[1].colorObj),
        makeMatrixCell(syms[2].shape, syms[2].colorObj),
        makeMatrixCell(syms[ansIdx].shape, syms[otherIdx].colorObj)
      ]);
      return { kind: 'matrix', dim: 3, targetIdx: 8, ruleId: ruleKey, cells, answer: cells[8], choices };
    }

    if (ruleKey === 'm3-count') {
      const syms = pickSymbolSet(3);
      const counts = [1, 2, 3];
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const symIdx = transpose ? c : r;
          const cnt = transpose ? counts[r] : counts[c];
          cells.push(makeMatrixCell(syms[symIdx].shape, syms[symIdx].colorObj, { count: cnt }));
        }
      }
      const choices = shuffle([
        makeMatrixCell(syms[2].shape, syms[2].colorObj, { count: 3 }),
        makeMatrixCell(syms[2].shape, syms[2].colorObj, { count: 2 }),
        makeMatrixCell(syms[1].shape, syms[1].colorObj, { count: 3 }),
        makeMatrixCell(syms[0].shape, syms[0].colorObj, { count: 2 })
      ]);
      return { kind: 'matrix', dim: 3, targetIdx: 8, ruleId: ruleKey, cells, answer: cells[8], choices };
    }

    if (ruleKey === 'm3-rotate') {
      // 3×3: directional shape/color by row (or col) × 90° rotation step across the other axis
      const dShape = pick(DIR_SHAPES);
      const colors = shuffle(MATRIX_COLORS).slice(0, 3);
      const startDeg = pick([0, 90, 180, 270]);
      const step = Math.random() < 0.75 ? 90 : 270;
      const angles = [0, 1, 2].map(i => (startDeg + i * step) % 360);
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const col = transpose ? colors[c] : colors[r];
          const deg = transpose ? angles[r] : angles[c];
          cells.push(makeMatrixCell(dShape, col, { rotate: deg }));
        }
      }
      const wrongDeg = (angles[2] + step) % 360;
      const choices = shuffle([
        makeMatrixCell(dShape, colors[2], { rotate: angles[2] }),
        makeMatrixCell(dShape, colors[2], { rotate: angles[1] }),
        makeMatrixCell(dShape, colors[2], { rotate: wrongDeg }),
        makeMatrixCell(dShape, colors[1], { rotate: angles[2] })
      ]);
      return { kind: 'matrix', dim: 3, targetIdx: 8, ruleId: ruleKey, cells, answer: cells[8], choices };
    }

    if (ruleKey === 'm3-pos') {
      // 3×3: Horizontal 3-slot position shift (0 -> 1 -> 2) across cols × distinct shape/color per row
      const syms = pickSymbolSet(3);
      const order = Math.random() < 0.75 ? [0, 1, 2] : [2, 1, 0];
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const symIdx = transpose ? c : r;
          const pos = order[transpose ? r : c];
          cells.push(makePos3Cell(syms[symIdx].shape, syms[symIdx].colorObj, pos));
        }
      }
      const ansPos = order[2];
      const midPos = order[1];
      const firstPos = order[0];
      const choices = shuffle([
        makePos3Cell(syms[2].shape, syms[2].colorObj, ansPos),
        makePos3Cell(syms[2].shape, syms[2].colorObj, midPos),
        makePos3Cell(syms[2].shape, syms[2].colorObj, firstPos),
        makePos3Cell(syms[1].shape, syms[1].colorObj, ansPos)
      ]);
      return { kind: 'matrix', dim: 3, targetIdx: 8, ruleId: ruleKey, cells, answer: cells[8], choices };
    }

    /* ---- 3×3 HAASTE RULES (Dual-Rule & Progressive Raven's CPM + Non-Corner ?) ---- */
    const [tr, tc] = pickHaasteTargetPos();
    const targetIdx = tr * 3 + tc;

    if (ruleKey === 'mh-dual-latin') {
      // Shape shifts +1 per row AND Color shifts +2 per row (two independent Latin squares!)
      const shapes = shuffle(SHAPES).slice(0, 3);
      const colors = shuffle(MATRIX_COLORS).slice(0, 3);
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const s = shapes[(r + c) % 3];
          const col = colors[(2 * r + c) % 3];
          cells.push(makeMatrixCell(s, col));
        }
      }
      const ansS = shapes[(tr + tc) % 3];
      const ansC = colors[(2 * tr + tc) % 3];
      const altS = shapes[(tr + tc + 1) % 3];
      const altC = colors[(2 * tr + tc + 1) % 3];
      const altS2 = shapes[(tr + tc + 2) % 3];
      const choices = shuffle([
        makeMatrixCell(ansS, ansC),
        makeMatrixCell(ansS, altC),
        makeMatrixCell(altS, ansC),
        makeMatrixCell(altS2, altC)
      ]);
      return { kind: 'matrix', dim: 3, targetIdx, ruleId: ruleKey, cells, answer: cells[targetIdx], choices };
    }

    if (ruleKey === 'mh-rot-latin') {
      // Progressive diagonal +90° rotation across BOTH rows and cols, plus color per row
      const dShape = pick(DIR_SHAPES);
      const colors = shuffle(MATRIX_COLORS).slice(0, 3);
      const startDeg = pick([0, 90, 180, 270]);
      const step = Math.random() < 0.75 ? 90 : 270;
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const deg = (startDeg + (r + c) * step) % 360;
          const col = transpose ? colors[c] : colors[r];
          cells.push(makeMatrixCell(dShape, col, { rotate: deg }));
        }
      }
      const ansDeg = (startDeg + (tr + tc) * step) % 360;
      const ansCol = transpose ? colors[tc] : colors[tr];
      const wrongCol = colors.find(c => c.id !== ansCol.id) || colors[0];
      const choices = shuffle([
        makeMatrixCell(dShape, ansCol, { rotate: ansDeg }),
        makeMatrixCell(dShape, ansCol, { rotate: (ansDeg + 90) % 360 }),
        makeMatrixCell(dShape, ansCol, { rotate: (ansDeg + 180) % 360 }),
        makeMatrixCell(dShape, wrongCol, { rotate: ansDeg })
      ]);
      return { kind: 'matrix', dim: 3, targetIdx, ruleId: ruleKey, cells, answer: cells[targetIdx], choices };
    }

    if (ruleKey === 'mh-count-latin') {
      // Shape+color cycles Latin-square (r + c) % 3 AND Count cycles (2r + c) % 3 + 1!
      const syms = pickSymbolSet(3);
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const sym = syms[(r + c) % 3];
          const cnt = ((2 * r + c) % 3) + 1;
          cells.push(makeMatrixCell(sym.shape, sym.colorObj, { count: cnt }));
        }
      }
      const ansSym = syms[(tr + tc) % 3];
      const ansCnt = ((2 * tr + tc) % 3) + 1;
      const altSym = syms[(tr + tc + 1) % 3];
      const altCnt = (ansCnt % 3) + 1;
      const altCnt2 = ((ansCnt + 1) % 3) + 1;
      const choices = shuffle([
        makeMatrixCell(ansSym.shape, ansSym.colorObj, { count: ansCnt }),
        makeMatrixCell(ansSym.shape, ansSym.colorObj, { count: altCnt }),
        makeMatrixCell(altSym.shape, altSym.colorObj, { count: ansCnt }),
        makeMatrixCell(altSym.shape, altSym.colorObj, { count: altCnt2 })
      ]);
      return { kind: 'matrix', dim: 3, targetIdx, ruleId: ruleKey, cells, answer: cells[targetIdx], choices };
    }

    if (ruleKey === 'mh-corner') {
      // 2x2 mini-grid dot stepping clockwise +1 across cols AND +1 down rows, color per row
      const shape = pick(SHAPES.slice(0, 4));
      const colors = shuffle(MATRIX_COLORS).slice(0, 3);
      const startCorner = Math.floor(Math.random() * 4);
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const corner = (startCorner + r + c) % 4;
          const col = transpose ? colors[c] : colors[r];
          cells.push(makeCorner4Cell(shape, col, corner));
        }
      }
      const ansCorner = (startCorner + tr + tc) % 4;
      const ansCol = transpose ? colors[tc] : colors[tr];
      const wrongCol = colors.find(c => c.id !== ansCol.id) || colors[0];
      const choices = shuffle([
        makeCorner4Cell(shape, ansCol, ansCorner),
        makeCorner4Cell(shape, ansCol, (ansCorner + 1) % 4),
        makeCorner4Cell(shape, ansCol, (ansCorner + 2) % 4),
        makeCorner4Cell(shape, wrongCol, ansCorner)
      ]);
      return { kind: 'matrix', dim: 3, targetIdx, ruleId: ruleKey, cells, answer: cells[targetIdx], choices };
    }

    // mh-pos-latin: 3-slot position shifts diagonally (r + c) % 3 AND symbol shifts (2r + c) % 3
    const syms = pickSymbolSet(3);
    const cells = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const pos = (r + c) % 3;
        const sym = syms[(2 * r + c) % 3];
        cells.push(makePos3Cell(sym.shape, sym.colorObj, pos));
      }
    }
    const ansPos = (tr + tc) % 3;
    const ansSym = syms[(2 * tr + tc) % 3];
    const altSym = syms[(2 * tr + tc + 1) % 3];
    const altPos = (ansPos + 1) % 3;
    const altPos2 = (ansPos + 2) % 3;
    const choices = shuffle([
      makePos3Cell(ansSym.shape, ansSym.colorObj, ansPos),
      makePos3Cell(ansSym.shape, ansSym.colorObj, altPos),
      makePos3Cell(altSym.shape, altSym.colorObj, ansPos),
      makePos3Cell(altSym.shape, altSym.colorObj, altPos2)
    ]);
    return { kind: 'matrix', dim: 3, targetIdx, ruleId: ruleKey, cells, answer: cells[targetIdx], choices };
  }

  function generateItem(key) {
    if (config.taskId === 'parit') return generateParitItem(key);
    if (config.taskId === 'matriisi') return generateMatrixItem(key);

    const isExtend = config.taskId === 'jatka';

    if (key.startsWith('DUAL:')) {
      return generateDualRuleStrip(key.slice(5), isExtend);
    }
    if (key.startsWith('FIVE:')) {
      return generateStandardStrip(key.slice(5), 'dual', isExtend, false);
    }
    if (key.startsWith('GAP2:')) {
      const [, ruleId, attrMode] = key.split(':');
      return generateStandardStrip(ruleId, attrMode, false, true);
    }

    const [ruleId, attrMode = 'dual'] = key.split(':');
    return generateStandardStrip(ruleId, attrMode, isExtend, false);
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

    const isTeacher = isTeacherMode();
    const rowMax = isTeacher
      ? (total <= 6 ? '1060px' : (total >= 9 ? '1300px' : '1240px'))
      : (total <= 6 ? '740px' : (total >= 9 ? '890px' : '850px'));
    const tileGap = total >= 9 ? 'clamp(6px, 0.95vw, 10px)' : 'clamp(8px, 1.3vw, 14px)';

    el.patternRow.style.setProperty('--row-max', rowMax);
    el.patternRow.style.setProperty('--tile-gap', tileGap);
    el.unitBar.style.setProperty('--row-max', rowMax);
    el.unitBar.style.setProperty('--tile-gap', tileGap);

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

    if (isTeacher) {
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
    const isTeacher = isTeacherMode();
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
      btn.className = isTeacher ? 'same-choice-btn is-teacher-card' : 'same-choice-btn';
      btn.dataset.optIdx = String(idx);
      btn.dataset.correct = String(opt.isCorrect);
      btn.setAttribute('aria-label', `Vaihtoehto ${idx + 1}`);
      if (isTeacher) btn.disabled = true;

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

      if (!isTeacher) {
        MatikkaUI.bindFastTap(btn, () => handleParitChoice(btn, opt));
      }
      choicesFrag.appendChild(btn);
    });
    el.sameChoices.replaceChildren(choicesFrag);

    el.choicePad.classList.add('hidden');
    el.nextBar.classList.add('hidden');
    if (isTeacher) {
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
     RENDERING — MATRIISI WORKSPACE (2x2, 3x3 & Haaste Visual Pattern Matrix)
     ======================================================================== */
  function renderMatrixWorkspace(item) {
    el.stripWorkspace.classList.add('hidden');
    el.sameWorkspace.classList.add('hidden');
    el.matrixWorkspace.classList.remove('hidden');

    const dim = item.dim;
    const targetIdx = item.targetIdx;
    const tr = Math.floor(targetIdx / dim);
    const tc = targetIdx % dim;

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
        if (r === tr || c === tc) {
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

    const targetTile = el.matrixGrid.children[currentItem.targetIdx];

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
      const targetTile = el.matrixGrid.children[currentItem.targetIdx];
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
