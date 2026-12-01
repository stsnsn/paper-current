(() => {
  if (!navigator.standalone && !matchMedia('(display-mode: standalone)').matches) return;

  const threshold = 80;
  const indicator = document.createElement('div');
  indicator.className = 'pull-refresh-status';
  indicator.hidden = true;
  indicator.setAttribute('role', 'status');
  document.body.append(indicator);

  let start = null;
  let ready = false;
  const atTop = () => window.scrollY <= 0;
  const show = (ja, en) => {
    const message = document.documentElement.lang === 'ja' ? ja : en;
    if (indicator.textContent !== message) indicator.textContent = message;
    indicator.hidden = false;
  };
  function reset() {
    start = null;
    ready = false;
    indicator.hidden = true;
  }

  document.addEventListener('touchstart', event => {
    reset();
    if (!atTop() || event.touches.length !== 1 ||
        event.target.closest('input, textarea, select, [contenteditable]')) return;
    const {clientX, clientY} = event.touches[0];
    start = {x: clientX, y: clientY};
  }, {passive: true});

  document.addEventListener('touchmove', event => {
    if (!start) return;
    if (event.touches.length !== 1 || !atTop()) return reset();
    const {clientX, clientY} = event.touches[0];
    const dy = clientY - start.y;
    const dx = Math.abs(clientX - start.x);
    if (dy < -8 || (dx > 12 && dx >= dy)) return reset();
    if (dy < 8) {
      ready = false;
      indicator.hidden = true;
      return;
    }
    if (event.cancelable) event.preventDefault();
    ready = dy >= threshold;
    if (ready) show('離すと再読み込み', 'Release to refresh');
    else show('引っ張って再読み込み', 'Pull to refresh');
  }, {passive: false});

  document.addEventListener('touchend', () => {
    if (!ready || !atTop()) return reset();
    reset();
    show('再読み込み中…', 'Refreshing…');
    location.reload();
  }, {passive: true});

  document.addEventListener('touchcancel', reset, {passive: true});
})();
