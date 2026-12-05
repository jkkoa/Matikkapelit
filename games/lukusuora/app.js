/* Lukusuora — Evidence-Based Mental Number Line Engine
 * Silent, 0ms tactile tap/drag, calibrated scale reveal, progressive retry benchmarks, zero PII.
 */
(() => {
  const { MatikkaUI, MatikkaHubIcons, MatikkaScheduler } = window;

  MatikkaUI.registerSW('../../sw.js');

  /* ========================================================================
     CONFIG OPTIONS (Short 1-word Finnish labels matching Matikkapelit)
     ======================================================================== */
  const ROUND_LENGTH = 10;

  const RANGES = [
    { id: '0-10',  label: '0–10',  min: 0,  max: 10,  mid: 5,  majorStep: 5,  unitStep: 1,  tolerance: 0.72, viivatTol: 0 },
    { id: '0-20',  label: '0–20',  min: 0,  max: 20,  mid: 10, majorStep: 5,  unitStep: 1,  tolerance: 1.35, viivatTol: 0 },
    { id: '10-20', label: '10–20', min: 10, max: 20,  mid: 15, majorStep: 5,  unitStep: 1,  tolerance: 0.72, viivatTol: 0 },
    { id: '0-100', label: '0–100', min: 0,  max: 100, mid: 50, majorStep: 10, unitStep: 10, tolerance: 6.0,  viivatTol: 3 }
  ];

  const SCALES = [
    { id: 'viivat',    label: 'Viivat' },
    { id: 'puolivali', label: 'Puoliväli' },
    { id: 'tyhja',     label: 'Tyhjä' }
  ];

  const TASKS = [
    { id: 'sijoita', label: 'Sijoita' },
    { id: 'arvioi',  label: 'Arvioi' },
    { id: 'hypyt',   label: 'Hypyt' }
  ];

  const MODES = [
    { id: 'player',  label: 'iPad' },
    { id: 'teacher', label: 'Taulu' }
  ];

  const config = {
    rangeId: '0-20',
    scaleId: 'puolivali',
    taskId: 'sijoita',
    modeId: 'player'
  };

  /* ========================================================================
     SVG GEOMETRY & PALETTE CONSTANTS (Synced with shared/palette.css)
     ======================================================================== */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const LINE_X1 = 68;
  const LINE_X2 = 852;
  const LINE_W = LINE_X2 - LINE_X1; // 784
  const LINE_Y = 148;
  const PIN_HEAD_Y = 50;

  const COLORS = {
    ink: '#1E293B',
    inkSoft: '#55657A',
    inkFaded: '#7C8593',
    tickMinor: '#94A3B8',
    surface: '#FFFFFF',
    brand: '#6B5CA5',
    brandDeep: '#534585',
    brandSoft: '#EFEDF6',
    sage: '#2F744B',
    sageDeep: '#225938',
    sageSoft: '#E8F4ED',
    ochreSoft: '#FBF3E4',
    ochreDeep: '#B8791E',
    ochreInk: '#7A4E0F',
    accent: '#2E6FB8',
    accentDeep: '#235894',
    accentSoft: '#E9F1FA'
  };

  const ICON_CHECK = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <polyline points="4.5 12.5 9.8 17.8 19.5 6.8"></polyline>
    </svg>`;

  /* ========================================================================
     DOM ELEMENTS
     ======================================================================== */
  const el = {
    setupScreen: document.getElementById('setup-screen'),
    gameScreen: document.getElementById('game-screen'),
    setupHome: document.getElementById('btn-setup-home'),
    setupAsideArt: document.getElementById('setup-aside-art'),
    setupRange: document.getElementById('setup-range'),
    setupScale: document.getElementById('setup-scale'),
    setupTask: document.getElementById('setup-task'),
    setupMode: document.getElementById('setup-mode'),
    btnStart: document.getElementById('btn-start'),

    progressDots: document.getElementById('progress-dots'),
    btnExit: document.getElementById('btn-exit'),

    stageCard: document.getElementById('stage-card'),
    promptRow: document.getElementById('prompt-row'),
    lineSvg: document.getElementById('line-svg'),
    layerRuler: document.getElementById('layer-ruler'),
    layerTrack: document.getElementById('layer-track'),
    layerArc: document.getElementById('layer-arc'),
    layerGhost: document.getElementById('layer-ghost'),
    layerAnchor: document.getElementById('layer-anchor'),
    layerTarget: document.getElementById('layer-target'),
    layerPin: document.getElementById('layer-pin'),
    hitZone: document.getElementById('hit-zone'),

    answerDock: document.getElementById('answer-dock'),
    confirmBar: document.getElementById('confirm-bar'),
    btnCheck: document.getElementById('btn-check'),
    keypad: document.getElementById('keypad'),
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
  if (el.setupAsideArt && MatikkaHubIcons) {
    el.setupAsideArt.innerHTML = MatikkaHubIcons.render('lukusuora');
  }
  el.btnCheck.innerHTML = ICON_CHECK;
  el.btnNext.innerHTML = MatikkaUI.ICON_ARROW_RIGHT;
  el.btnGmNext.innerHTML = MatikkaUI.ICON_ARROW_RIGHT;
  if (el.endArtBadge) el.endArtBadge.innerHTML = MatikkaUI.END_BADGE;

  MatikkaUI.wireExitModal({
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
    scale: [],
    task: [],
    mode: []
  };

  function getRange() {
    return RANGES.find(r => r.id === config.rangeId) || RANGES[1];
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

  function syncSetupState() {
    for (const b of setupButtons.range) {
      const on = b.dataset.val === config.rangeId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    for (const b of setupButtons.scale) {
      const on = b.dataset.val === config.scaleId;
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
  }

  function initSetup() {
    setupButtons.range = buildSingleSelect(el.setupRange, RANGES, v => { config.rangeId = v; });
    setupButtons.scale = buildSingleSelect(el.setupScale, SCALES, v => { config.scaleId = v; });
    setupButtons.task = buildSingleSelect(el.setupTask, TASKS, v => { config.taskId = v; });
    setupButtons.mode = buildSingleSelect(el.setupMode, MODES, v => { config.modeId = v; });
    syncSetupState();
  }

  /* ========================================================================
     UTILITIES & BALANCED TASK GENERATORS
     ======================================================================== */
  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function valToX(val, range) {
    const t = (val - range.min) / (range.max - range.min);
    return LINE_X1 + Math.max(0, Math.min(1, t)) * LINE_W;
  }

  function xToVal(svgX, range) {
    const t = Math.max(0, Math.min(1, (svgX - LINE_X1) / LINE_W));
    const raw = range.min + t * (range.max - range.min);

    if (config.scaleId === 'viivat') {
      if (range.id === '0-100') {
        // Multiples of 10 snap in Hypyt; integer precision in Sijoita
        if (config.taskId === 'hypyt') {
          return Math.round(raw / 10) * 10;
        }
        return Math.round(raw);
      }
      return Math.round(raw);
    }

    // Continuous smooth placement on Puoliväli / Tyhjä (no hidden tick snapping)
    return Math.round(raw * 20) / 20;
  }

  function buildNumberPool(range, taskId) {
    if (range.id === '0-10') {
      const interior = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      return shuffle(interior);
    }

    if (range.id === '10-20') {
      const interior = [11, 12, 13, 14, 15, 16, 17, 18, 19];
      return shuffle(interior);
    }

    if (range.id === '0-20') {
      // Weight upper decade (11-19) slightly higher where logarithmic compression occurs
      const lower = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
      const upper = shuffle([11, 12, 13, 14, 15, 16, 17, 18, 19]).slice(0, 5);
      return shuffle([...lower, 10, ...upper]);
    }

    // 0-100 smart split: any number in Sijoita, multiples of 10 in Arvioi
    if (taskId === 'arvioi') {
      return shuffle([10, 20, 30, 40, 50, 60, 70, 80, 90]);
    }

    // Stratified across all 10 decades (3..97), mixing rich non-round & occasional round numbers
    const roundDecades = new Set(shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2));
    const pool = [];
    for (let d = 0; d < 10; d++) {
      if (roundDecades.has(d)) {
        pool.push(d * 10);
      } else {
        const lo = d === 0 ? 3 : d * 10 + 1;
        const hi = d === 9 ? 97 : d * 10 + 9;
        pool.push(randInt(lo, hi));
      }
    }
    return shuffle(pool);
  }

  function buildJumpPool(range) {
    const plusCross = [];
    const plusSame = [];
    const minusCross = [];
    const minusSame = [];

    if (range.id === '0-100') {
      // Multiples of 10 (10..90), jumps ±10..±40, prioritizing crossings over 50
      for (let s = 10; s <= 90; s += 10) {
        for (const step of [10, 20, 30, 40]) {
          if (s + step <= 90) {
            const key = `${s}+${step}`;
            (s < 50 && s + step > 50 ? plusCross : plusSame).push(key);
          }
          if (s - step >= 10) {
            const key = `${s}-${step}`;
            (s > 50 && s - step < 50 ? minusCross : minusSame).push(key);
          }
        }
      }
    } else {
      const minStart = range.min + 1;
      const maxStart = range.max - 1;
      const minStep = range.id === '0-20' ? 2 : 1;
      const maxStep = range.id === '0-20' ? 8 : 5;
      const crossPoint = range.mid;

      for (let s = minStart; s <= maxStart; s++) {
        for (let step = minStep; step <= maxStep; step++) {
          const endPlus = s + step;
          if (endPlus <= range.max - 1) {
            const key = `${s}+${step}`;
            const crosses = s < crossPoint && endPlus > crossPoint;
            (crosses ? plusCross : plusSame).push(key);
          }
          const endMinus = s - step;
          if (endMinus >= range.min + 1) {
            const key = `${s}-${step}`;
            const crosses = s > crossPoint && endMinus < crossPoint;
            (crosses ? minusCross : minusSame).push(key);
          }
        }
      }
    }

    // Balanced 50% forward (+), 50% backward (−), favoring landmark crossings
    const picks = [];
    const take = (src, n) => {
      for (const k of shuffle(src)) {
        if (picks.length >= ROUND_LENGTH || n <= 0) break;
        if (!picks.includes(k)) {
          picks.push(k);
          n -= 1;
        }
      }
    };

    take(plusCross, 3);
    take(plusSame, 2);
    take(minusCross, 3);
    take(minusSame, 2);

    const fallback = shuffle([...plusCross, ...minusCross, ...plusSame, ...minusSame]);
    for (const k of fallback) {
      if (picks.length >= ROUND_LENGTH) break;
      if (!picks.includes(k)) picks.push(k);
    }

    return shuffle(picks);
  }

  function parseJumpKey(key) {
    const match = String(key).match(/^(\d+)([+-])(\d+)$/);
    if (!match) return { start: 5, delta: 3, target: 8 };
    const start = Number(match[1]);
    const sign = match[2] === '-' ? -1 : 1;
    const mag = Number(match[3]);
    return { start, delta: sign * mag, target: start + sign * mag };
  }

  /* Generate 5 visually distinguishable, neighborhood-biased SHUFFLED choices (gap >= 3) for 0–20 unmarked Arvioi */
  function buildSpacedChoices20(target) {
    const allNums = Array.from({ length: 19 }, (_, i) => i + 1);
    const nearby = allNums.filter(v => v !== target && Math.abs(v - target) <= 9);
    const far = allNums.filter(v => v !== target && Math.abs(v - target) > 9);

    for (let attempt = 0; attempt < 60; attempt++) {
      const picked = [target];
      // Prefer nearby plausible distractors first so elimination is non-trivial
      const candidates = [...shuffle(nearby), ...shuffle(far)];
      for (const c of candidates) {
        if (picked.length >= 5) break;
        if (picked.every(v => Math.abs(v - c) >= 3)) {
          picked.push(c);
        }
      }
      if (picked.length === 5) {
        return shuffle(picked);
      }
    }

    // Deterministic clean fallback spaced by 4, shuffled
    const mod = ((target - 1) % 4) + 1;
    const base = [];
    for (let v = mod; v <= 19; v += 4) base.push(v);
    if (!base.includes(target)) base.push(target);
    return shuffle(base.slice(0, 5));
  }

  /* ========================================================================
     GAME STATE
     ======================================================================== */
  let session = null;
  let phase = 'idle'; // 'answering' | 'retry' | 'verified'
  let targetVal = 10;
  let startVal = null;
  let jumpDelta = 0;
  let placedVal = null;
  let lastMissVal = null;
  let missCountThisTurn = 0;
  let hadMissThisTurn = false;
  let canAdvance = false;
  let isDragging = false;
  let activePointerId = null;
  let activeKeypadChoices = [];

  function isPlacementTask() {
    return config.taskId === 'sijoita' || config.taskId === 'hypyt';
  }

  function isLineInteractive() {
    if (phase !== 'answering' && phase !== 'retry') return false;
    return isPlacementTask();
  }

  function isUsingTwoRowKeypad() {
    if (config.modeId !== 'player' || config.taskId !== 'arvioi') return false;
    if (config.rangeId === '0-20' && config.scaleId !== 'viivat') return false;
    return true;
  }

  function isWithinTolerance(placed, target, range) {
    if (config.scaleId === 'viivat') {
      if (range.id === '0-100' && config.taskId === 'sijoita') {
        return Math.abs(placed - target) <= range.viivatTol;
      }
      return Math.round(placed) === target;
    }
    return Math.abs(placed - target) <= range.tolerance;
  }

  function renderProgress() {
    MatikkaUI.renderProgressDots(el.progressDots, session.progress());
  }

  /* ========================================================================
     SVG RENDERING LAYERS
     ======================================================================== */
  function renderTrackLayer(range) {
    const x1 = LINE_X1;
    const x2 = LINE_X2;
    el.layerTrack.innerHTML = `
      <line x1="${x1}" y1="${LINE_Y}" x2="${x2}" y2="${LINE_Y}"
            stroke="${COLORS.ink}" stroke-width="7" stroke-linecap="round" />
      <line x1="${x1}" y1="${LINE_Y - 21}" x2="${x1}" y2="${LINE_Y + 21}"
            stroke="${COLORS.ink}" stroke-width="6" stroke-linecap="round" />
      <line x1="${x2}" y1="${LINE_Y - 21}" x2="${x2}" y2="${LINE_Y + 21}"
            stroke="${COLORS.ink}" stroke-width="6" stroke-linecap="round" />
      <text class="svg-endpoint-label" x="${x1}" y="${LINE_Y + 60}">${range.min}</text>
      <text class="svg-endpoint-label" x="${x2}" y="${LINE_Y + 60}">${range.max}</text>
    `;
  }

  function renderRulerLayer(range, mode) {
    // mode: 'initial' | 'retry1' | 'retry2' | 'full'
    const isFull = mode === 'full';
    const showAllTicks = isFull || config.scaleId === 'viivat';
    const showMajorTicks = showAllTicks
      || (mode === 'retry2')
      || (mode === 'retry1' && config.scaleId === 'puolivali');
    const showMid = showAllTicks
      || showMajorTicks
      || config.scaleId === 'puolivali'
      || mode === 'retry1';

    let parts = [];

    if (showAllTicks) {
      for (let v = range.min + range.unitStep; v < range.max; v += range.unitStep) {
        const isMajor = (v - range.min) % range.majorStep === 0;
        if (isMajor) continue;
        const x = valToX(v, range);
        parts.push(
          `<line x1="${x.toFixed(1)}" y1="${LINE_Y - 10}" x2="${x.toFixed(1)}" y2="${LINE_Y + 10}"
                 stroke="${COLORS.tickMinor}" stroke-width="2.8" stroke-linecap="round" />`
        );
      }
    }

    if (showMajorTicks) {
      for (let v = range.min + range.majorStep; v < range.max; v += range.majorStep) {
        const x = valToX(v, range);
        const isMid = v === range.mid;
        const half = isMid ? 17 : 14;
        const sw = isMid ? 4.2 : 3.5;
        parts.push(
          `<line x1="${x.toFixed(1)}" y1="${LINE_Y - half}" x2="${x.toFixed(1)}" y2="${LINE_Y + half}"
                 stroke="${COLORS.inkSoft}" stroke-width="${sw}" stroke-linecap="round" />`
        );

        // Label major ticks on full reveal (or midpoint in Puoliväli / retry)
        const showLabel = isFull
          || (isMid && (config.scaleId === 'puolivali' || mode === 'retry1' || mode === 'retry2'));
        if (showLabel) {
          const cls = isMid ? 'svg-mid-label' : 'svg-sub-label';
          const yOff = isMid ? 56 : 54;
          parts.push(`<text class="${cls}" x="${x.toFixed(1)}" y="${LINE_Y + yOff}">${v}</text>`);
        }
      }
    } else if (showMid) {
      const mx = valToX(range.mid, range);
      parts.push(
        `<line x1="${mx.toFixed(1)}" y1="${LINE_Y - 17}" x2="${mx.toFixed(1)}" y2="${LINE_Y + 17}"
               stroke="${COLORS.inkSoft}" stroke-width="4.2" stroke-linecap="round" />`
      );
      parts.push(
        `<text class="svg-mid-label" x="${mx.toFixed(1)}" y="${LINE_Y + 56}">${range.mid}</text>`
      );
    }

    const cls = mode === 'initial' ? '' : ' class="reveal-fade"';
    el.layerRuler.innerHTML = parts.length ? `<g${cls}>${parts.join('')}</g>` : '';
  }

  function renderAnchorLayer(range) {
    if (config.taskId !== 'hypyt' || startVal === null) {
      el.layerAnchor.innerHTML = '';
      return;
    }
    const sx = valToX(startVal, range);
    el.layerAnchor.innerHTML = `
      <g>
        <circle cx="${sx.toFixed(1)}" cy="${LINE_Y}" r="19" fill="${COLORS.ink}" stroke="${COLORS.surface}" stroke-width="3.5" />
        <text class="svg-anchor-label" x="${sx.toFixed(1)}" y="${LINE_Y}">${startVal}</text>
      </g>
    `;
  }

  function renderJumpArc(range, toVal, style) {
    // style: 'draft' | 'correct' | 'teacher'
    if (config.taskId !== 'hypyt' || startVal === null || toVal === null) {
      el.layerArc.innerHTML = '';
      return;
    }
    const x1 = valToX(startVal, range);
    const x2 = valToX(toVal, range);
    if (Math.abs(x2 - x1) < 6) {
      el.layerArc.innerHTML = '';
      return;
    }

    const dir = x2 > x1 ? 1 : -1;
    const startX = x1 + dir * 10;
    const startY = LINE_Y - 17;
    const endX = x2 - dir * 5;
    const endY = LINE_Y - 12;
    const midX = (startX + endX) / 2;
    const dist = Math.abs(x2 - x1);
    const lift = Math.min(62, Math.max(34, dist * 0.28));
    const ctrlY = Math.max(82, LINE_Y - 22 - lift);

    const color = style === 'correct'
      ? COLORS.sage
      : (style === 'teacher' ? COLORS.accent : COLORS.brand);
    const dash = style === 'draft' ? ' stroke-dasharray="8 6"' : '';

    // Clean directional arrowhead near landing point
    const ax = endX;
    const ay = endY;
    const wing1X = ax - dir * 11;
    const wing1Y = ay - 9;
    const wing2X = ax - dir * 2;
    const wing2Y = ay - 13;

    let labelMarkup = '';
    if (style !== 'draft') {
      const signStr = jumpDelta > 0 ? `+${jumpDelta}` : `−${Math.abs(jumpDelta)}`;
      const pillBg = style === 'teacher' ? COLORS.accentSoft : COLORS.sageSoft;
      // Curve apex at t=0.5 of quadratic Bezier
      const apexY = 0.25 * startY + 0.5 * ctrlY + 0.25 * endY;
      const ly = Math.max(86, apexY - 2);
      labelMarkup = `
        <g class="reveal-fade">
          <rect x="${(midX - 28).toFixed(1)}" y="${(ly - 15).toFixed(1)}" width="56" height="30" rx="10"
                fill="${pillBg}" stroke="${color}" stroke-width="2" />
          <text class="svg-arc-label" x="${midX.toFixed(1)}" y="${ly.toFixed(1)}" fill="${color}">${signStr}</text>
        </g>
      `;
    }

    el.layerArc.innerHTML = `
      <g${style !== 'draft' ? ' class="reveal-fade"' : ''}>
        <path d="M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${midX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}"
              fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"${dash} />
        <polyline points="${wing1X.toFixed(1)},${wing1Y.toFixed(1)} ${ax.toFixed(1)},${ay.toFixed(1)} ${wing2X.toFixed(1)},${wing2Y.toFixed(1)}"
                  fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
        ${labelMarkup}
      </g>
    `;
  }

  function renderPinSvg(x, { fill, stroke, label, isDot = false, isDraggingPin = false, extraClass = '' }) {
    const headW = 58;
    const headH = 44;
    const headRx = 14;
    const inner = isDot
      ? `<circle cx="0" cy="0" r="7.5" fill="#FFFFFF" />`
      : `<text class="svg-pin-label" x="0" y="0">${label}</text>`;

    return `
      <g class="pin-group${isDraggingPin ? ' dragging' : ''}${extraClass ? ' ' + extraClass : ''}" transform="translate(${x.toFixed(1)} 0)">
        <line x1="0" y1="${PIN_HEAD_Y + headH / 2 - 1}" x2="0" y2="${LINE_Y - 7}"
              stroke="${fill}" stroke-width="4.5" stroke-linecap="round" />
        <circle cx="0" cy="${LINE_Y}" r="8.5" fill="${fill}" stroke="${COLORS.surface}" stroke-width="3" />
        <g transform="translate(0 ${PIN_HEAD_Y})">
          <g class="pin-head-wrap">
            <rect x="${-headW / 2}" y="${-headH / 2}" width="${headW}" height="${headH}" rx="${headRx}"
                  fill="${fill}" stroke="${stroke}" stroke-width="2.5" />
            ${inner}
          </g>
        </g>
      </g>
    `;
  }

  function renderGhostLayer(range) {
    if (lastMissVal === null || phase === 'verified') {
      el.layerGhost.innerHTML = '';
      return;
    }

    const gx = valToX(lastMissVal, range);
    const goRight = targetVal > lastMissVal;
    const arrowX = gx + (goRight ? 26 : -26);
    const arrowPts = goRight
      ? `${arrowX - 5},${LINE_Y - 56} ${arrowX + 4},${LINE_Y - 49} ${arrowX - 5},${LINE_Y - 42}`
      : `${arrowX + 5},${LINE_Y - 56} ${arrowX - 4},${LINE_Y - 49} ${arrowX + 5},${LINE_Y - 42}`;

    el.layerGhost.innerHTML = `
      <g class="reveal-fade">
        <line x1="${gx.toFixed(1)}" y1="${LINE_Y - 44}" x2="${gx.toFixed(1)}" y2="${LINE_Y - 7}"
              stroke="${COLORS.inkFaded}" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round" />
        <circle cx="${gx.toFixed(1)}" cy="${LINE_Y}" r="6.5" fill="${COLORS.inkFaded}" stroke="${COLORS.surface}" stroke-width="2.5" />
        <circle cx="${arrowX.toFixed(1)}" cy="${LINE_Y - 49}" r="14" fill="${COLORS.ochreSoft}" stroke="${COLORS.ochreDeep}" stroke-width="2.2" />
        <polyline points="${arrowPts}" fill="none" stroke="${COLORS.ochreInk}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    `;
  }

  function renderActivePin(range) {
    if (config.taskId === 'arvioi') {
      if (phase === 'verified') {
        el.layerPin.innerHTML = '';
        return;
      }
      const tx = valToX(targetVal, range);
      el.layerPin.innerHTML = renderPinSvg(tx, {
        fill: COLORS.brand,
        stroke: COLORS.brandDeep,
        label: '?'
      });
      return;
    }

    if (placedVal === null || phase === 'verified') {
      el.layerPin.innerHTML = '';
      return;
    }

    const px = valToX(placedVal, range);
    el.layerPin.innerHTML = renderPinSvg(px, {
      fill: COLORS.brand,
      stroke: COLORS.brandDeep,
      isDot: true,
      isDraggingPin: isDragging
    });

    if (config.taskId === 'hypyt') {
      renderJumpArc(range, placedVal, 'draft');
    }
  }

  function renderVerifiedTarget(range, isTeacher) {
    const tx = valToX(targetVal, range);
    const fill = isTeacher ? COLORS.accent : COLORS.sage;
    const stroke = isTeacher ? COLORS.accentDeep : COLORS.sageDeep;

    let calibrationMarkup = '';
    if (isPlacementTask() && placedVal !== null) {
      const px = valToX(placedVal, range);
      if (Math.abs(px - tx) > 4.5) {
        calibrationMarkup = `
          <line x1="${px.toFixed(1)}" y1="${LINE_Y}" x2="${tx.toFixed(1)}" y2="${LINE_Y}"
                stroke="${fill}" stroke-width="7" stroke-linecap="round" opacity="0.55" />
          <circle cx="${px.toFixed(1)}" cy="${LINE_Y}" r="6.5"
                  fill="${COLORS.inkFaded}" stroke="${COLORS.surface}" stroke-width="2.5" />
        `;
      }
    }

    el.layerPin.innerHTML = '';
    el.layerGhost.innerHTML = '';
    el.layerTarget.innerHTML = `
      <g class="reveal-fade">
        ${calibrationMarkup}
        ${renderPinSvg(tx, { fill, stroke, label: String(targetVal) })}
      </g>
    `;

    if (config.taskId === 'hypyt') {
      renderJumpArc(range, targetVal, isTeacher ? 'teacher' : 'correct');
    }
  }

  /* ========================================================================
     PROMPT ROW & ARVIOI KEYPAD
     ======================================================================== */
  function renderPrompt(verified, isTeacher) {
    const stateCls = verified ? (isTeacher ? ' state-teacher' : ' state-correct') : '';

    if (config.taskId === 'sijoita') {
      el.promptRow.classList.remove('hidden');
      el.promptRow.innerHTML = `<div class="target-chip${stateCls}">${targetVal}</div>`;
      return;
    }

    if (config.taskId === 'arvioi') {
      // Pin on the number line carries ? -> answer cleanly with zero duplicate box above
      el.promptRow.classList.add('hidden');
      el.promptRow.innerHTML = '';
      return;
    }

    // Hypyt: start + delta only (verified landing numeral appears once, on the number line)
    el.promptRow.classList.remove('hidden');
    const opStr = jumpDelta > 0 ? `+ ${jumpDelta}` : `− ${Math.abs(jumpDelta)}`;
    el.promptRow.innerHTML = `
      <div class="jump-expr">
        <div class="jump-start">${startVal}</div>
        <div class="jump-delta">${opStr}</div>
      </div>
    `;
  }

  function buildArvioiKeypad(range) {
    let values = [];
    let layoutClass = 'keypad-pad9';

    if (range.id === '0-10') {
      values = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      layoutClass = 'keypad-pad9';
    } else if (range.id === '10-20') {
      values = [11, 12, 13, 14, 15, 16, 17, 18, 19];
      layoutClass = 'keypad-pad9';
    } else if (range.id === '0-100') {
      values = [10, 20, 30, 40, 50, 60, 70, 80, 90];
      layoutClass = 'keypad-pad9';
    } else if (config.scaleId === 'viivat') {
      values = Array.from({ length: 19 }, (_, i) => i + 1);
      layoutClass = 'keypad-grid20';
    } else {
      values = buildSpacedChoices20(targetVal);
      layoutClass = 'keypad-choices';
    }

    activeKeypadChoices = values;
    el.keypad.className = `keypad ${layoutClass}`;

    const frag = document.createDocumentFragment();
    for (const n of values) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'num-btn';
      btn.dataset.num = String(n);
      btn.textContent = String(n);
      MatikkaUI.bindFastTap(btn, () => {
        if (btn.disabled) return;
        handleKeypadTap(n, btn);
      });
      frag.appendChild(btn);
    }
    el.keypad.replaceChildren(frag);
  }

  function setKeypadDisabled(disabled) {
    el.keypad.querySelectorAll('.num-btn').forEach(btn => {
      if (btn.classList.contains('wrong')) {
        btn.disabled = true;
      } else {
        btn.disabled = disabled;
      }
    });
  }

  /* ========================================================================
     ROUND & TURN LIFECYCLE
     ======================================================================== */
  function startRound() {
    const range = getRange();
    const pool = config.taskId === 'hypyt'
      ? buildJumpPool(range)
      : buildNumberPool(range, config.taskId);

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
    el.answerDock.classList.toggle('tall', isUsingTwoRowKeypad());

    prepareTurn();
  }

  function returnToSetup() {
    phase = 'idle';
    canAdvance = false;
    isDragging = false;
    activePointerId = null;
    el.endScreen.classList.add('hidden');
    el.gameScreen.classList.add('hidden');
    el.setupScreen.classList.remove('hidden');
  }

  function prepareTurn() {
    const item = session.current();
    if (!item) {
      finishRound();
      return;
    }

    const range = getRange();
    phase = 'answering';
    canAdvance = false;
    isDragging = false;
    activePointerId = null;
    placedVal = null;
    lastMissVal = null;
    missCountThisTurn = 0;
    hadMissThisTurn = false;

    if (config.taskId === 'hypyt') {
      const parsed = parseJumpKey(item.key);
      startVal = parsed.start;
      jumpDelta = parsed.delta;
      targetVal = parsed.target;
    } else {
      startVal = null;
      jumpDelta = 0;
      targetVal = Number(item.key);
    }

    renderProgress();

    el.stageCard.classList.remove('state-correct', 'state-teacher-focus', 'state-retry');
    el.lineSvg.classList.toggle('interactive', isLineInteractive());
    el.lineSvg.classList.remove('dragging');

    // Clear dynamic SVG layers
    el.layerArc.innerHTML = '';
    el.layerGhost.innerHTML = '';
    el.layerTarget.innerHTML = '';
    el.layerPin.innerHTML = '';

    renderTrackLayer(range);
    renderRulerLayer(range, 'initial');
    renderAnchorLayer(range);
    renderActivePin(range);

    el.promptRow.classList.add('is-swapping');
    renderPrompt(false, false);
    requestAnimationFrame(() => {
      el.promptRow.classList.remove('is-swapping');
    });

    // Configure bottom dock
    el.nextBar.classList.add('hidden');

    if (config.modeId === 'teacher') {
      el.confirmBar.classList.add('hidden');
      el.keypad.classList.add('hidden');
      el.teacherBar.classList.remove('hidden');
      el.btnGmReveal.classList.remove('hidden');
      el.btnGmNext.classList.add('hidden');
    } else if (config.taskId === 'arvioi') {
      el.teacherBar.classList.add('hidden');
      el.confirmBar.classList.add('hidden');
      el.keypad.classList.remove('hidden');
      buildArvioiKeypad(range);
    } else {
      el.teacherBar.classList.add('hidden');
      el.keypad.classList.add('hidden');
      el.confirmBar.classList.remove('hidden');
      el.btnCheck.disabled = true;
    }
  }

  function enableAdvanceNextFrame() {
    canAdvance = false;
    requestAnimationFrame(() => {
      if (phase === 'verified') {
        canAdvance = true;
      }
    });
  }

  function completeCorrectPlayerTurn() {
    const range = getRange();
    phase = 'verified';
    isDragging = false;
    activePointerId = null;

    session.record({ correct: !hadMissThisTurn, assisted: false });
    renderProgress();

    el.lineSvg.classList.remove('interactive', 'dragging');
    el.stageCard.classList.remove('state-retry');
    el.stageCard.classList.add('state-correct');

    renderPrompt(true, false);
    renderRulerLayer(range, 'full');
    renderVerifiedTarget(range, false);

    setKeypadDisabled(true);
    el.confirmBar.classList.add('hidden');
    el.keypad.classList.add('hidden');
    el.nextBar.classList.remove('hidden');
    enableAdvanceNextFrame();
  }

  function handlePlacementConfirm() {
    if (phase !== 'answering' && phase !== 'retry') return;
    if (config.modeId !== 'player' || !isPlacementTask()) return;
    if (placedVal === null) return;

    const range = getRange();
    if (isWithinTolerance(placedVal, targetVal, range)) {
      completeCorrectPlayerTurn();
      return;
    }

    // Outside tolerance: calm ochre retry + directional ghost + progressive landmarks
    hadMissThisTurn = true;
    missCountThisTurn += 1;
    phase = 'retry';
    lastMissVal = placedVal;
    placedVal = null;
    el.btnCheck.disabled = true;

    el.stageCard.classList.add('state-retry');
    el.layerArc.innerHTML = '';
    el.layerPin.innerHTML = '';
    renderRulerLayer(range, missCountThisTurn >= 2 ? 'retry2' : 'retry1');
    renderGhostLayer(range);
  }

  function handleKeypadTap(val, btn) {
    if (phase !== 'answering' && phase !== 'retry') return;
    if (config.modeId !== 'player' || config.taskId !== 'arvioi') return;

    if (val === targetVal) {
      completeCorrectPlayerTurn();
      return;
    }

    // Wrong choice: fade to muted neutral (never red) + reveal benchmark landmarks
    hadMissThisTurn = true;
    missCountThisTurn += 1;
    phase = 'retry';

    btn.classList.add('wrong');
    btn.disabled = true;
    el.stageCard.classList.add('state-retry');

    const range = getRange();
    renderRulerLayer(range, missCountThisTurn >= 2 ? 'retry2' : 'retry1');
  }

  function revealForTeacher() {
    if (phase !== 'answering' && phase !== 'retry') return;
    const range = getRange();
    phase = 'verified';
    isDragging = false;
    activePointerId = null;

    session.record({ correct: true, assisted: false });
    renderProgress();

    el.lineSvg.classList.remove('interactive', 'dragging');
    el.stageCard.classList.remove('state-retry');
    el.stageCard.classList.add('state-teacher-focus');

    renderPrompt(true, true);
    renderRulerLayer(range, 'full');
    renderVerifiedTarget(range, true);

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
    isDragging = false;
    activePointerId = null;
    el.endScreen.classList.remove('hidden');
  }

  /* ========================================================================
     TOUCH & POINTER INTERACTION (0ms Tap + 60fps Drag via getScreenCTM)
     ======================================================================== */
  function clientToSvgX(clientX, clientY) {
    const ctm = el.lineSvg.getScreenCTM && el.lineSvg.getScreenCTM();
    if (ctm) {
      const pt = el.lineSvg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      return pt.matrixTransform(ctm.inverse()).x;
    }
    const rect = el.lineSvg.getBoundingClientRect();
    return ((clientX - rect.left) / Math.max(1, rect.width)) * 920;
  }

  function updatePlacementFromClient(clientX, clientY) {
    const range = getRange();
    const svgX = clientToSvgX(clientX, clientY);
    placedVal = xToVal(svgX, range);
    renderActivePin(range);
    if (config.modeId === 'player') {
      el.btnCheck.disabled = false;
    }
  }

  el.lineSvg.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button > 0) return;
    if (!isLineInteractive()) return;
    e.preventDefault();
    isDragging = true;
    activePointerId = e.pointerId;
    el.lineSvg.classList.add('dragging');
    try {
      el.lineSvg.setPointerCapture(e.pointerId);
    } catch (_) {}
    updatePlacementFromClient(e.clientX, e.clientY);
  });

  el.lineSvg.addEventListener('pointermove', (e) => {
    if (!isDragging || e.pointerId !== activePointerId) return;
    e.preventDefault();
    updatePlacementFromClient(e.clientX, e.clientY);
  });

  function endDrag(e) {
    if (!isDragging || (e && e.pointerId !== activePointerId)) return;
    isDragging = false;
    activePointerId = null;
    el.lineSvg.classList.remove('dragging');
    if (e) {
      try {
        el.lineSvg.releasePointerCapture(e.pointerId);
      } catch (_) {}
    }
    if (phase === 'answering' || phase === 'retry') {
      renderActivePin(getRange());
    }
  }

  el.lineSvg.addEventListener('pointerup', endDrag);
  el.lineSvg.addEventListener('pointercancel', endDrag);

  /* ========================================================================
     EVENT LISTENERS & KEYBOARD SHORTCUTS (iPad + Clevertouch + Clicker)
     ======================================================================== */
  MatikkaUI.bindFastTap(el.btnStart, startRound);
  MatikkaUI.bindFastTap(el.btnCheck, handlePlacementConfirm);
  MatikkaUI.bindFastTap(el.btnNext, nextTurn);
  MatikkaUI.bindFastTap(el.btnGmReveal, revealForTeacher);
  MatikkaUI.bindFastTap(el.btnGmNext, nextTurn);
  MatikkaUI.bindFastTap(el.btnEndSetup, returnToSetup);
  MatikkaUI.bindFastTap(el.btnEndAgain, startRound);

  window.addEventListener('keydown', (e) => {
    if (el.exitModal && !el.exitModal.classList.contains('hidden')) {
      if (e.key === 'Escape') el.exitModal.classList.add('hidden');
      return;
    }

    if (phase === 'answering' || phase === 'retry') {
      if (config.modeId === 'teacher') {
        if (e.code === 'Space' || e.key === 'Enter') {
          e.preventDefault();
          revealForTeacher();
        }
        return;
      }

      if (isPlacementTask()) {
        const range = getRange();
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const baseStep = range.id === '0-100'
            ? (e.shiftKey ? 10 : (config.taskId === 'hypyt' && config.scaleId === 'viivat' ? 10 : 1))
            : (e.shiftKey ? 5 : 1);
          const seed = placedVal === null ? range.mid : placedVal;
          placedVal = Math.max(range.min, Math.min(range.max, seed + dir * baseStep));
          renderActivePin(range);
          el.btnCheck.disabled = false;
        } else if ((e.code === 'Space' || e.key === 'Enter') && placedVal !== null) {
          e.preventDefault();
          handlePlacementConfirm();
        }
      } else if (config.taskId === 'arvioi' && /^[1-9]$/.test(e.key)) {
        // Quick keyboard selection for 1-9 (0-10) or index 1..5 in spaced choices
        const digit = Number(e.key);
        let matchVal = null;
        if (config.rangeId === '0-10') {
          matchVal = digit;
        } else if (config.rangeId === '0-100') {
          matchVal = digit * 10;
        } else if (config.rangeId === '10-20') {
          matchVal = 10 + digit;
        } else if (digit <= activeKeypadChoices.length) {
          matchVal = activeKeypadChoices[digit - 1];
        }
        if (matchVal !== null) {
          const btn = el.keypad.querySelector(`.num-btn[data-num="${matchVal}"]`);
          if (btn && !btn.disabled) {
            e.preventDefault();
            handleKeypadTap(matchVal, btn);
          }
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
