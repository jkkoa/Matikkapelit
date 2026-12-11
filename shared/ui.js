/* Matikkapelit — Shared UI Utilities (Icons, Fast Tap, Progress, Exit Modal, PWA SW) */
window.MatikkaUI = (() => {
  const ICON_CLOSE = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>`;

  const ICON_HOME = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5"></path>
      <path d="M5.5 9.5V20h13V9.5"></path>
    </svg>`;

  const ICON_EYE = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>`;

  const ICON_ARROW_RIGHT = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="13 6 19 12 13 18"></polyline>
    </svg>`;

  const ICON_CHECK = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>`;

  /* Crisp monochrome mini-glyphs for Kuvat setup pills */
  const FORMAT_ICONS = {
    subgroups: `
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="6" cy="7" r="2.2" fill="currentColor" stroke="none"></circle>
        <circle cx="14" cy="7" r="2.2" fill="currentColor" stroke="none"></circle>
        <circle cx="10" cy="14" r="2.2" fill="currentColor" stroke="none"></circle>
      </svg>`,
    dots: `
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="7.5"></circle>
        <circle cx="7.4" cy="8.2" r="1.4" fill="currentColor" stroke="none"></circle>
        <circle cx="12.6" cy="8.6" r="1.4" fill="currentColor" stroke="none"></circle>
        <circle cx="10" cy="12.8" r="1.4" fill="currentColor" stroke="none"></circle>
      </svg>`,
    tenframe: `
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <rect x="2" y="5" width="16" height="10" rx="2"></rect>
        <line x1="2" y1="10" x2="18" y2="10"></line>
        <line x1="7.3" y1="5" x2="7.3" y2="15"></line>
        <line x1="12.7" y1="5" x2="12.7" y2="15"></line>
      </svg>`,
    fingers: `
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M6.5 11V5.5a1.2 1.2 0 0 1 2.4 0V10"></path>
        <path d="M8.9 9.8V4.2a1.2 1.2 0 0 1 2.4 0V10"></path>
        <path d="M11.3 10V5.8a1.2 1.2 0 0 1 2.4 0V13a4.5 4.5 0 0 1-4.5 4.5h-.8A4.2 4.2 0 0 1 4.2 13.3V10.5a1.2 1.2 0 0 1 2.3-.4"></path>
      </svg>`,
    dice: `
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <rect x="3" y="3" width="14" height="14" rx="3"></rect>
        <circle cx="7" cy="7" r="1.3" fill="currentColor" stroke="none"></circle>
        <circle cx="10" cy="10" r="1.3" fill="currentColor" stroke="none"></circle>
        <circle cx="13" cy="13" r="1.3" fill="currentColor" stroke="none"></circle>
      </svg>`,
    numeral: `
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <rect x="3" y="3" width="14" height="14" rx="3"></rect>
        <path d="M8.4 7.7 L10.3 6 V14"></path>
        <line x1="8.2" y1="14" x2="12.2" y2="14"></line>
      </svg>`
  };

  function registerSW(swPath = './sw.js') {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register(swPath).catch(() => {});
      });
    }
  }

  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  /* Motion tokens live in shared/palette.css; JS reads them so CSS and JS timing never drift */
  function motionMs(name, el = document.documentElement) {
    const raw = getComputedStyle(el).getPropertyValue(name).trim();
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return 0;
    return /ms$/i.test(raw) ? n : n * 1000;
  }

  let tokenCache = null;
  function motionTokens() {
    if (tokenCache) return tokenCache;
    const cs = getComputedStyle(document.documentElement);
    const motion = parseFloat(cs.getPropertyValue('--motion'));
    const motionVal = Number.isFinite(motion) ? motion : 1;
    tokenCache = {
      fast: motionMs('--dur-fast') || 100,
      quick: motionMs('--dur-quick') || 150,
      motion: motionVal,
      riseMd: 6 * motionVal,
      easeOut: cs.getPropertyValue('--ease-out').trim() || 'ease-out',
      easeIn: cs.getPropertyValue('--ease-in').trim() || 'ease-in'
    };
    return tokenCache;
  }
  if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', () => { tokenCache = null; });
  }

  /* FADE-THROUGH CONTENT SWAP (turn changes)
   * The outgoing content is snapshotted as an inert ghost that fades out (--dur-fast); the incoming
   * content then fades/rises in (--dur-quick). Two quantities are never superimposed, and the DOM
   * mutation itself stays synchronous, so game state and DOM never drift apart. */
  const swapStates = new WeakMap();

  function clearSwapNode(node) {
    if (!node) return;
    const prev = swapStates.get(node);
    if (!prev) return;
    swapStates.delete(node);
    clearTimeout(prev.timer);
    if (prev.ghostAnim) prev.ghostAnim.cancel();
    if (prev.ghost) prev.ghost.remove();
    if (prev.reveal) prev.reveal.cancel();
    node.style.removeProperty('opacity');
    node.style.removeProperty('pointer-events');
  }

  function clearSwap(target) {
    const nodes = (Array.isArray(target) ? target : [target]).filter(Boolean);
    for (const node of nodes) clearSwapNode(node);
  }

  function makeGhost(node) {
    if (!node.isConnected || node.getClientRects().length === 0) return null;
    // Bake state-driven looks (e.g. a dimmed, already-tried card) so the ghost fades from what was on screen
    const cs = getComputedStyle(node);
    const parsedOpacity = parseFloat(cs.opacity);
    const fromOpacity = Number.isFinite(parsedOpacity) ? parsedOpacity : 1;
    if (fromOpacity <= 0.01) return null;

    const ghost = node.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach((n) => {
      if (!n.closest('svg')) n.removeAttribute('id');
    });
    ghost.classList.add('swap-ghost');
    // Tag ancestor stage-card state in O(1) so ghosts keep their solved/retry palette while fading out
    const stageCard = node.closest('.stage-card');
    if (stageCard) {
      if (stageCard.classList.contains('state-correct')) ghost.classList.add('from-correct');
      if (stageCard.classList.contains('state-retry')) ghost.classList.add('from-retry');
      if (stageCard.classList.contains('state-teacher-focus')) ghost.classList.add('from-teacher-focus');
    }
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    Object.assign(ghost.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      right: 'auto',
      bottom: 'auto',
      width: `${node.offsetWidth}px`,
      height: `${node.offsetHeight}px`,
      margin: '0',
      pointerEvents: 'none',
      transform: 'none',
      translate: 'none',
      filter: cs.filter
    });
    ghost.dataset.fromOpacity = String(fromOpacity);
    node.after(ghost);
    // Measure against the ghost's real containing block, wherever it is
    const nodeRect = node.getBoundingClientRect();
    const ghostRect = ghost.getBoundingClientRect();
    ghost.style.left = `${nodeRect.left - ghostRect.left}px`;
    ghost.style.top = `${nodeRect.top - ghostRect.top}px`;
    return ghost;
  }

  /* Two-phase swap for content that arrives later (e.g. an image still decoding):
     const swap = beginSwap(node); ...mutate when ready...; swap.commit(); */
  function beginSwap(target, { animate = true } = {}) {
    const nodes = (Array.isArray(target) ? target : [target]).filter(Boolean);
    const started = performance.now();
    const t = motionTokens();
    const entries = nodes.map((node) => {
      clearSwapNode(node);
      if (!animate) return { node, state: null };
      const ghost = makeGhost(node);
      if (!ghost) return { node, state: null };
      const parsedFrom = parseFloat(ghost.dataset.fromOpacity);
      const fromOpacity = Number.isFinite(parsedFrom) ? parsedFrom : 1;
      const ghostAnim = typeof ghost.animate === 'function'
        ? ghost.animate([{ opacity: fromOpacity }, { opacity: 0 }], {
            duration: t.fast,
            easing: t.easeIn,
            fill: 'forwards'
          })
        : null;
      node.style.opacity = '0';
      node.style.pointerEvents = 'none';
      const state = { ghost, ghostAnim, reveal: null, timer: 0, blocking: true };
      swapStates.set(node, state);
      if (ghostAnim) {
        ghostAnim.finished.then(() => {
          if (state.ghost) {
            state.ghost.remove();
            state.ghost = null;
          }
        }, () => {});
      }
      return { node, state };
    });

    let committed = false;
    return {
      commit() {
        if (committed) return;
        committed = true;
        const tk = motionTokens();
        for (const { node, state } of entries) {
          if (!state || swapStates.get(node) !== state) continue;
          const delay = Math.max(0, tk.fast - (performance.now() - started));
          const isHiddenNow = node.classList.contains('hidden') || node.getClientRects().length === 0;
          node.style.removeProperty('opacity');
          if (!isHiddenNow && typeof node.animate === 'function') {
            state.reveal = node.animate(
              [
                { opacity: 0, translate: `0 ${tk.riseMd}px` },
                { opacity: 1, translate: '0 0' }
              ],
              { duration: tk.quick, delay, easing: tk.easeOut, fill: 'backwards' }
            );
            state.reveal.finished.then(() => {
              if (swapStates.get(node) === state) swapStates.delete(node);
            }, () => {});
          }
          state.timer = setTimeout(() => {
            state.blocking = false;
            node.style.removeProperty('pointer-events');
            if (state.ghost) {
              state.ghost.remove();
              state.ghost = null;
            }
            if (!state.reveal && swapStates.get(node) === state) {
              swapStates.delete(node);
            }
          }, delay);
        }
      },
      cancel() {
        committed = true;
        for (const { node, state } of entries) {
          if (state && swapStates.get(node) === state) clearSwapNode(node);
        }
      }
    };
  }

  function swapContent(target, mutate, opts = {}) {
    const swap = beginSwap(target, opts);
    try {
      if (typeof mutate === 'function') mutate();
    } finally {
      swap.commit();
    }
  }

  /* True while a swapped node is still hidden behind its fading ghost (ignore taps on unseen content) */
  function isSwapping(node) {
    const state = node ? swapStates.get(node) : null;
    return Boolean(state && state.blocking);
  }

  /* Keep the correct key visibly locked-in (sage) while the dock crossfades away */
  function markChosen(btn) {
    if (!btn) return;
    btn.classList.add('is-chosen');
    btn.disabled = true;
  }

  /* 0ms iPad pointerdown tap with physical hold/release & keyboard click fallback.
     opts.on = 'up' fires on release inside the button instead (teacher-only destructive confirms). */
  function bindFastTap(node, handler, opts = {}) {
    if (!node) return;
    const guard = typeof opts.guard === 'function' ? opts.guard : null;
    const fireOnUp = opts.on === 'up';
    let lastTouchTime = 0;
    let pressTimer = 0;
    let activePointerId = null;
    let pressStart = 0;
    let detachRelease = null;

    const clearRelease = () => {
      if (detachRelease) {
        detachRelease();
        detachRelease = null;
      }
      activePointerId = null;
    };

    const scheduleUnpress = (delay) => {
      clearTimeout(pressTimer);
      if (delay <= 0) {
        node.classList.remove('pressed');
      } else {
        pressTimer = setTimeout(() => {
          pressTimer = 0;
          node.classList.remove('pressed');
        }, delay);
      }
    };

    const releasedInside = (ev) => {
      if (typeof ev.clientX !== 'number') return false;
      const rect = node.getBoundingClientRect();
      return ev.clientX >= rect.left - 4 && ev.clientX <= rect.right + 4
        && ev.clientY >= rect.top - 4 && ev.clientY <= rect.bottom + 4;
    };

    node.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button > 0) return;
      if (node.disabled || (guard && !guard())) return;
      const now = performance.now();
      lastTouchTime = now;
      pressStart = now;
      e.preventDefault();
      clearTimeout(pressTimer);
      clearRelease();
      activePointerId = e.pointerId;
      node.classList.add('pressed');

      const onMove = fireOnUp
        ? (ev) => {
            if (ev.pointerId !== activePointerId) return;
            node.classList.toggle('pressed', releasedInside(ev));
          }
        : null;
      const onRelease = (ev) => {
        if (ev.type !== 'blur' && ev.pointerId !== activePointerId) return;
        const releaseNow = performance.now();
        lastTouchTime = releaseNow;
        clearRelease();
        const inside = fireOnUp && ev.type === 'pointerup' && releasedInside(ev);
        scheduleUnpress(fireOnUp && !inside ? 0 : Math.max(0, 70 - (releaseNow - pressStart)));
        if (inside) {
          if (node.disabled || (guard && !guard())) return;
          handler(ev);
        }
      };
      if (onMove) window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onRelease, { passive: true });
      window.addEventListener('pointercancel', onRelease, { passive: true });
      window.addEventListener('blur', onRelease, { passive: true });
      detachRelease = () => {
        if (onMove) window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onRelease);
        window.removeEventListener('pointercancel', onRelease);
        window.removeEventListener('blur', onRelease);
      };

      if (!fireOnUp) handler(e);
    });

    node.addEventListener('click', (e) => {
      if (activePointerId !== null || performance.now() - lastTouchTime < 450) return;
      if (node.disabled || (guard && !guard())) return;
      clearTimeout(pressTimer);
      node.classList.add('pressed');
      handler(e);
      scheduleUnpress(95);
    });
  }

  /* Scroll-safe fast navigation link: 0ms tactile depression, hover/touch pre-warm, instant pointerup nav */
  const warmedUrls = new Set();
  function warmUrl(href) {
    if (!href || warmedUrls.has(href)) return;
    warmedUrls.add(href);
    try {
      fetch(href, { credentials: 'same-origin' }).catch(() => {});
    } catch (_) {}
  }

  function bindFastLink(anchor) {
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href) return;
    anchor.draggable = false;

    let activeId = null;
    let startX = 0;
    let startY = 0;
    let dragged = false;
    let handledPointerNav = 0;
    let detachWindow = null;

    const clearPress = () => {
      if (detachWindow) {
        detachWindow();
        detachWindow = null;
      }
      activeId = null;
      anchor.classList.remove('pressed');
    };

    window.addEventListener('pageshow', (e) => {
      if (e.persisted) clearPress();
    });

    anchor.addEventListener('pointerenter', () => warmUrl(href), { passive: true });

    anchor.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button > 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      clearPress();
      activeId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dragged = false;
      anchor.classList.add('pressed');
      warmUrl(href);

      const onMove = (ev) => {
        if (activeId !== ev.pointerId || dragged) return;
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 10) {
          dragged = true;
          clearPress();
        }
      };

      const onCancel = (ev) => {
        if (ev.type !== 'blur' && activeId !== ev.pointerId) return;
        clearPress();
      };

      const onUp = (ev) => {
        if (activeId !== ev.pointerId) return;
        const wasDragged = dragged;
        clearPress();
        if (wasDragged) return;
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
        const rect = anchor.getBoundingClientRect();
        const inside = ev.clientX >= rect.left - 4 && ev.clientX <= rect.right + 4
          && ev.clientY >= rect.top - 4 && ev.clientY <= rect.bottom + 4;
        if (!inside) return;
        handledPointerNav = performance.now();
        window.location.assign(anchor.href);
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp, { passive: true });
      window.addEventListener('pointercancel', onCancel, { passive: true });
      window.addEventListener('blur', onCancel, { passive: true });
      detachWindow = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        window.removeEventListener('blur', onCancel);
      };
    }, { passive: true });

    anchor.addEventListener('click', (e) => {
      if (performance.now() - handledPointerNav < 450) {
        e.preventDefault();
      }
    });
  }

  function renderProgressDots(container, { completed, total, openEnded = false }) {
    if (!container) return;
    if (openEnded) {
      container.classList.add('hidden');
      return;
    }

    container.classList.remove('hidden');
    // Grow/shrink by delta so already-done dots never replay their one-shot fill animation
    while (container.children.length < total) {
      const span = document.createElement('span');
      span.className = 'prog-dot';
      container.appendChild(span);
    }
    while (container.children.length > total) {
      container.lastElementChild.remove();
    }

    for (let i = 0; i < total; i++) {
      const dot = container.children[i];
      dot.classList.toggle('done', i < completed);
      dot.classList.toggle('current', i === completed);
    }
  }

  function wireExitModal({ triggerBtn, modal, cancelBtn, confirmBtn, onConfirm }) {
    if (!triggerBtn || !modal) return null;
    triggerBtn.innerHTML = ICON_CLOSE;
    const modalCard = modal.querySelector('.modal-card');
    if (modalCard && !modalCard.hasAttribute('tabindex')) {
      modalCard.setAttribute('tabindex', '-1');
    }

    let closeTimer = 0;
    let detachCloseEnd = null;
    let restoreFocusEl = null;

    const cleanupClose = () => {
      clearTimeout(closeTimer);
      closeTimer = 0;
      if (detachCloseEnd) {
        detachCloseEnd();
        detachCloseEnd = null;
      }
    };

    const focusables = [cancelBtn, confirmBtn].filter(Boolean);
    const onModalKeydown = (e) => {
      if (e.key !== 'Tab' || focusables.length === 0) return;
      if (modal.classList.contains('hidden') || modal.classList.contains('is-closing')) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !modal.contains(active)) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (active === last || !modal.contains(active)) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    const finishHide = () => {
      cleanupClose();
      window.removeEventListener('keydown', onModalKeydown);
      modal.classList.remove('is-closing');
      modal.classList.add('hidden');
      if (restoreFocusEl && typeof restoreFocusEl.focus === 'function' && restoreFocusEl.isConnected) {
        restoreFocusEl.focus({ preventScroll: true });
      }
      restoreFocusEl = null;
    };

    const open = () => {
      if (!modal.classList.contains('hidden') && !modal.classList.contains('is-closing')) return;
      cleanupClose();
      const active = document.activeElement;
      restoreFocusEl = active && active !== document.body ? active : null;
      modal.classList.remove('is-closing', 'hidden');
      window.addEventListener('keydown', onModalKeydown);
      if (restoreFocusEl && cancelBtn && typeof cancelBtn.focus === 'function') {
        cancelBtn.focus({ preventScroll: true });
      } else if (restoreFocusEl && modalCard) {
        modalCard.focus({ preventScroll: true });
      }
    };

    const close = (opts = {}) => {
      if (modal.classList.contains('hidden')) return;
      if (opts.immediate) {
        restoreFocusEl = null;
        finishHide();
        return;
      }
      if (modal.classList.contains('is-closing')) return;
      modal.classList.add('is-closing');

      const onEnd = (e) => {
        if (e.target !== modal) return;
        finishHide();
      };
      modal.addEventListener('animationend', onEnd);
      detachCloseEnd = () => modal.removeEventListener('animationend', onEnd);
      closeTimer = setTimeout(finishHide, motionMs('--dur-fast') + 60);
    };

    bindFastTap(triggerBtn, open);
    // Teacher-only confirms act on release inside the button: an accidental brush on a 65" board never quits
    bindFastTap(cancelBtn, () => close(), { on: 'up' });
    bindFastTap(confirmBtn, () => {
      if (modal.classList.contains('is-closing')) return;
      close({ immediate: true });
      if (typeof onConfirm === 'function') onConfirm();
    }, { on: 'up' });
    modal.addEventListener('pointerdown', (e) => {
      if (e.target !== modal || !e.isPrimary || e.button > 0) return;
      e.preventDefault();
      close();
    });

    return { open, close };
  }

  /* Hand-drawn oil-pastel round-completion emblem (zero praise text, zero decorative dots/dashes) */
  const END_BADGE = `
    <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
      <path d="M61 9 C90 8 111 29 111 59 C112 89 90 111 60 111 C30 112 9 91 9 61 C8 31 31 10 61 9 Z"
            fill="var(--brand-soft)" stroke="var(--outline-soft)" stroke-width="3" />
      <path d="M60 22 C62.8 22 68.5 39.2 71.2 41.8 C74 44 92 45.8 94 48.6 C95.8 51.4 82.2 63.2 81.2 66.8 C80.2 70.5 84 87.8 81.2 90.4 C78.5 92.4 63.6 83.2 60 83.2 C56.4 83.2 41.5 92.4 38.8 90.4 C36 87.8 39.8 70.5 38.8 66.8 C37.8 63.2 24.2 51.4 26 48.6 C28 45.8 46 44 48.8 41.8 C51.5 39.2 57.2 22 60 22 Z"
            fill="var(--ochre)" stroke="var(--ink)" stroke-width="3.4" stroke-linejoin="round" />
    </svg>`;

  return {
    ICON_HOME,
    ICON_CLOSE,
    ICON_EYE,
    ICON_ARROW_RIGHT,
    ICON_CHECK,
    FORMAT_ICONS,
    END_BADGE,
    prefersReducedMotion,
    motionMs,
    swapContent,
    beginSwap,
    clearSwap,
    isSwapping,
    markChosen,
    registerSW,
    bindFastTap,
    bindFastLink,
    renderProgressDots,
    wireExitModal
  };
})();
