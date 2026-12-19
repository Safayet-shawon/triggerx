// Added for the website: the window in the X (and everything seen through it) is the site's own live hero,
// which sits underneath this page. The intro's built-in 3D city is therefore not loaded or drawn.
window.Scene3D = { createScene: function () { return { resize: function () {}, update: function () {}, warm: function () {} }; } };
(function () {
  var css = document.createElement('style');
  css.textContent = '#gl{opacity:0}html.live.win,html.live.win body,html.live.win .stage{background:transparent!important}' +
    '#txposter{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;visibility:hidden;transition:opacity 1s ease}' +
    'html.win #txposter{visibility:visible;animation:txdrift 16s ease-out forwards}html.live #txposter{opacity:0}@keyframes txdrift{from{transform:scale(1.16) rotate(1.2deg)}to{transform:scale(1)}}' +
    '.lockup,.replay{visibility:hidden!important}';
  document.head.appendChild(css);
  // a still of the hero fills the X at once; it dissolves into the live city as soon as that is ready
  var poster = new Image(); poster.id = 'txposter'; poster.alt = '';
  poster.src = innerWidth < innerHeight ? '../tex/hero_p.jpg' : '../tex/hero_w.jpg';
  // start by itself, no click needed (also again after "Replay")
  setInterval(function () {
    var stage = document.querySelector('.stage'), gl = document.getElementById('gl');
    if (!stage) return;
    if (gl && !poster.parentNode) stage.insertBefore(poster, gl);
    if (!stage.classList.contains('started'))
      stage.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: innerWidth / 2, clientY: innerHeight / 2 }));
  }, 60);
  // browsers keep audio locked until the visitor touches the page: skip cues then, so they never play late
  var AC = window.BaseAudioContext && BaseAudioContext.prototype;
  if (AC) ['createOscillator', 'createBufferSource'].forEach(function (name) {
    var make = AC[name];
    AC[name] = function () { var n = make.apply(this, arguments); if (this.state !== 'running') n.start = n.stop = function () {}; return n; };
  });
  // one scroll (swipe, arrow) at the X goes all the way through it, instead of the three steps and the end card
  var dived = false, pending = false, ty = null;
  function readyForInput() { return document.documentElement.classList.contains('win'); }
  function atX() { var el = document.querySelector('.hint'); return !!el && el.classList.contains('on'); }
  function dive() { if (dived) return;
    // Keep a scroll made during the X reveal until the flight has rendered.
    if (!atX() || !document.documentElement.classList.contains('live')) { pending = true; return; }
    pending = false;
    dived = true; window.__txDive = true; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' })); }
  function eat(e) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); }
  window.addEventListener('wheel', function (e) { if (dived || readyForInput()) { eat(e); if (e.deltaY > 0) dive(); } }, { capture: true, passive: false });
  window.addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; }, { capture: true, passive: true });
  window.addEventListener('touchmove', function (e) { if (dived || readyForInput()) { eat(e); if (ty !== null && ty - e.touches[0].clientY > 30) dive(); } }, { capture: true, passive: false });
  window.addEventListener('keydown', function (e) { if (e.isTrusted && (dived || readyForInput()) && ['ArrowDown', 'PageDown', ' '].indexOf(e.key) >= 0) { eat(e); dive(); } }, { capture: true });
  window.addEventListener('message', function (e) {
    if (e.source !== window.parent || !e.data) return;
    if (e.data.tx === 'live') document.documentElement.classList.add('live');
    if (e.data.tx === 'dive' && readyForInput()) dive();
  });
  setInterval(function () {
    if (pending) dive();
    var r = document.querySelector('.replay');
    window.parent.postMessage({ tx: 'state', stage: !!document.querySelector('.stage'), win: document.documentElement.classList.contains('win'),
      through: !!r && r.classList.contains('on'), dive: !!window.__txDive }, '*');
  }, 50);
  (function watch() {
    var gl = document.getElementById('gl');
    document.documentElement.classList.toggle('win', !!gl && gl.style.visibility === 'visible');
    requestAnimationFrame(watch);
  })();
})();
