// Added for the website: the parent renders the junction and street cameras,
// which sits underneath this page. The intro's built-in 3D city is therefore not loaded or drawn.
window.Scene3D = { createScene: function () { return { resize: function () {}, update: function () {}, warm: function () {} }; } };
(function () {
  var css = document.createElement('style');
  css.textContent = '#gl,.hint,.lockup,.replay{display:none!important}';
  document.head.appendChild(css);
  const timer = setInterval(function () {
    const stage = document.querySelector('.stage');
    if (!stage) return;
    if (!stage.classList.contains('started'))
      stage.dispatchEvent(new PointerEvent('pointerdown', { bubbles:true,clientX:innerWidth/2,clientY:innerHeight/2 }));
    const gl = document.getElementById('gl');
    if (gl && gl.style.visibility === 'visible') {
      clearInterval(timer);
      // Let the final lockup settle before the matching screen pulls away.
      setTimeout(() => window.parent.postMessage({tx:'billboard'}, location.origin), 950);
    }
  }, 50);
  // browsers keep audio locked until the visitor touches the page: skip cues then, so they never play late
  var AC = window.BaseAudioContext && BaseAudioContext.prototype;
  if (AC) ['createOscillator', 'createBufferSource'].forEach(function (name) {
    var make = AC[name];
    AC[name] = function () { var n = make.apply(this, arguments); if (this.state !== 'running') n.start = n.stop = function () {}; return n; };
  });
})();
