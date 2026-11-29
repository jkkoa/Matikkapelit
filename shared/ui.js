/* Matikkapelit — Shared UI Utilities (Icons, Exit modal, PWA SW) */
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

  function registerSW(swPath = './sw.js') {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register(swPath).catch(() => {});
      });
    }
  }

  function wireExitModal({ triggerBtn, modal, cancelBtn, confirmBtn, onConfirm }) {
    if (!triggerBtn || !modal) return;
    triggerBtn.innerHTML = ICON_CLOSE;

    const open = () => modal.classList.remove('hidden');
    const close = () => modal.classList.add('hidden');

    triggerBtn.addEventListener('click', open);
    cancelBtn.addEventListener('click', close);
    confirmBtn.addEventListener('click', () => {
      close();
      if (typeof onConfirm === 'function') onConfirm();
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    return { open, close };
  }

  return {
    ICON_HOME,
    ICON_CLOSE,
    ICON_EYE,
    ICON_ARROW_RIGHT,
    registerSW,
    wireExitModal
  };
})();
