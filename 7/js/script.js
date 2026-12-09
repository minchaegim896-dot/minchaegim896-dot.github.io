document.addEventListener('DOMContentLoaded', () => {
  const section = document.querySelector('.players-section');
  if (!section) return;
  const description = section.querySelector('.players-description');
  if (!description) return;
  let shown = false, blockedUntil = 0, lastWheel = 0, touchY = null;
  section.querySelectorAll('.player-card').forEach(card => {
    card.addEventListener('click', () => {
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
    });
  });
  function active() {
    const r = section.getBoundingClientRect();
    return r.top <= 24 && r.bottom >= Math.min(innerHeight, r.height) - 24;
  }
  function reveal() {
    shown = true;
    description.classList.add('is-visible');
    description.setAttribute('aria-hidden', 'false');
    blockedUntil = performance.now() + 900;
  }
  function gate() {
    if (!active()) return false;
    if (!shown) { reveal(); return true; }
    return performance.now() < blockedUntil;
  }
  window.addEventListener('wheel', e => {
    if (e.ctrlKey || e.deltaY <= 0 || !active()) return;
    const now = performance.now();
    const sameGesture = lastWheel && now - lastWheel < 180;
    lastWheel = now;
    if (gate() || (sameGesture && section.dataset.revealGesture === '1')) {
      e.preventDefault();
      section.dataset.revealGesture = '1';
    } else { section.dataset.revealGesture = '0'; }
  }, {passive:false});
  window.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === ' ' && e.target.closest('button')) return;
    if (['ArrowDown','PageDown',' '].includes(e.key) && gate()) e.preventDefault();
  });
  window.addEventListener('touchstart', e => { touchY = e.touches[0]?.clientY ?? null; }, {passive:true});
  let holdTouch = false;
  window.addEventListener('touchstart', () => { holdTouch = false; }, {passive:true});
  window.addEventListener('touchmove', e => {
    if (touchY === null || !e.touches.length) return;
    if (holdTouch || (touchY - e.touches[0].clientY > 8 && gate())) {
      holdTouch = true; if (e.cancelable) e.preventDefault();
    }
  }, {passive:false});
  window.addEventListener('touchend', () => { touchY = null; holdTouch = false; }, {passive:true});
  // Also reveal when navigation bypasses the normal wheel/touch gesture.
  window.addEventListener('scroll', () => {
    if (!shown && section.getBoundingClientRect().bottom < innerHeight * .65) reveal();
  }, {passive:true});
});
