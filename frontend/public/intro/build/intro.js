// Intro player: the 2D animation (marquee -> absorb -> merge -> card frame) autoplays, then the X opens as a window
// onto the live 3D city and the autoplay ends. The viewer's scroll then carries the camera through the window into
// the city, where the trigger-X lockup settles. Scrolling back reverses it.

const SCENES = JSON.parse(window.OM_SCENES);
const DERIVED = (() => {
  let playStart = 0,
    authStart = 0;
  const sections = [],
    table = {};
  for (const s of SCENES) {
    const nat = s.nat > 0 ? s.nat : s.dur;
    sections.push({
      name: s.name,
      playStart,
      dur: s.dur,
      authStart,
      nat
    });
    if (!(s.name in table)) table[s.name] = Math.round(authStart * 1000) / 1000;
    playStart += s.dur;
    authStart += nat;
  }
  return {
    sections,
    table,
    total: playStart,
    authoredTotal: authStart
  };
})();
const CUES = DERIVED.table;
function warp(t) {
  const ss = DERIVED.sections;
  let idx = ss.length - 1;
  for (let i = 0; i < ss.length; i++) if (t < ss[i].playStart + ss[i].dur) {
    idx = i;
    break;
  }
  const s = ss[idx],
    local = Math.min(Math.max(t - s.playStart, 0), s.dur);
  return Math.min(s.authStart + local * (s.nat / s.dur), DERIVED.authoredTotal);
}
const CompositionContext = React.createContext(null);
const useComposition = () => React.useContext(CompositionContext);
function Shot({
  from,
  to,
  children
}) {
  const {
    T
  } = useComposition();
  const on = T >= from && T < (to == null ? Infinity : to);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      visibility: on ? 'visible' : 'hidden'
    }
  }, children);
}
const REVEAL = DERIVED.sections.find(s => s.name === 'Reveal');
const T_HOLD = REVEAL.playStart; // the big X is fully formed
// one continuous speed curve (it used to step at each section): brisk at the start, easing toward the X
const introSpeed0 = t => 1.32 + 0.26 * Math.exp(-t / 1.4);
// The absorb plays in 0.83x its former time (playback 1.4 -> 1.162). The speed curve is read on the former timeline,
// so the rows before it and every phase after it run at exactly their former speeds.
const ABSORB_SEC = DERIVED.sections.find(s => s.name === 'Absorb'),
  ABSORB_WAS = 1.4;
const speedCur = c => c <= ABSORB_SEC.playStart ? c : c < ABSORB_SEC.playStart + ABSORB_SEC.dur ? ABSORB_SEC.playStart + (c - ABSORB_SEC.playStart) * ABSORB_WAS / ABSORB_SEC.dur : c + ABSORB_WAS - ABSORB_SEC.dur;
const introSpeed = t => introSpeed0(speedCur(t));
// the card lockup continues over the city at the 2D intro's playback rate where it stopped
const MERGE_SEC = DERIVED.sections.find(s => s.name === 'Merge');
const LOCK_AT_REVEAL = 0.45,
  LOCK_END = 1.4,
  LOCK_RATE = introSpeed(T_HOLD) * MERGE_SEC.nat / MERGE_SEC.dur;
const ZOOM_EASE = 7; // how quickly the camera catches up with the scroll
const fit = (w, h) => w / h >= 1.2 ? Math.max(w / W, h / H) : w / 1300;
const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// authored-time cues for sound
const SFX = [
// the only two sounds, both from the collapse: the windy whoosh as the X's spiral in, the hit as they become the red X
{
  at: CUES.Merge + 0.03,
  play: s => s.whoosh(0.42, 250, 2800, 0.28)
}, {
  at: CUES.Merge + MERGE.STAGGER + MERGE.DUR,
  play: s => s.hit()
}];

// The card's lockup, settling over the city at the end.
function Lockup({
  show,
  instant
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: 'lockup' + (show ? ' on' : '') + (instant ? ' instant' : ''),
    role: "img",
    "aria-label": 'trigger-X, ' + TXLogo.URL
  }, /*#__PURE__*/React.createElement("div", {
    className: "lk-word",
    "aria-hidden": "true"
  }, 'trigger-'.split('').map((ch, i) => /*#__PURE__*/React.createElement("span", {
    className: "lk-ch",
    key: i,
    style: {
      transitionDelay: `${0.2 + i * 0.045}s`
    }
  }, ch)), /*#__PURE__*/React.createElement("svg", {
    className: "lk-x",
    viewBox: "0 0 100 100",
    preserveAspectRatio: "none"
  }, /*#__PURE__*/React.createElement("polygon", {
    points: TXLogo.X_STR,
    fill: "url(#txFoil)"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "lk-rule",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("div", {
    className: "lk-url",
    "aria-hidden": "true"
  }, TXLogo.URL));
}
function Intro() {
  const [time, setTime] = React.useState(0);
  const [view, setView] = React.useState({
    w: window.innerWidth,
    h: window.innerHeight
  });
  const [done, setDone] = React.useState(false);
  const [build, setBuild] = React.useState({
    started: false,
    t: 0,
    x: W / 2,
    y: H / 2
  });
  const startRef = React.useRef(null);
  const [hint, setHint] = React.useState(false);
  const [lockQ, setLockQ] = React.useState(null); // the card lockup's own clock while the city is revealed
  const glRef = React.useRef(null),
    pieceRef = React.useRef(null),
    fxRef = React.useRef(null),
    replayRef = React.useRef(null);
  const soundRef = React.useRef(null);
  if (!soundRef.current) soundRef.current = createSound();
  React.useEffect(() => {
    let cur = 0,
      shown = -1,
      winT = 0,
      z = 0,
      zT = 0,
      introP = 0,
      ended = false,
      last = performance.now(),
      raf = 0,
      scene = null,
      fx = null;
    let open = false,
      hintOn = false,
      shownLock = null,
      fxKey = '';
    let ready = false,
      prevT = -1;
    // black until the first click/tap; then the logos build out from that point before the marquee clock starts
    let started = false,
      bT = 0,
      bDur = 1,
      bx = W / 2,
      by = H / 2;
    startRef.current = (clientX, clientY) => {
      if (started || REDUCED) return;
      const w = window.innerWidth,
        h = window.innerHeight,
        s = fit(w, h);
      bx = (clientX - w / 2) / s + W / 2;
      by = (clientY - h / 2) / s + H / 2; // screen -> 1920x1080 composition
      bDur = buildDuration(bx, by);
      bT = 0;
      started = true;
      setBuild({
        started: true,
        t: 0,
        x: bx,
        y: by
      });
    };
    const snd = soundRef.current;
    const soundOn = () => {
      if (!snd.on) snd.enable();else snd.resume && snd.resume();
    };
    ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'].forEach(t => window.addEventListener(t, soundOn, {
      capture: true,
      passive: true
    }));
    const resize = () => {
      const w = window.innerWidth,
        h = window.innerHeight;
      setView({
        w,
        h
      });
      if (scene) scene.resize(w, h, fit(w, h));
      if (fx) fx.resize(w, h);
    };
    // hold on a black frame until the logo font is in (at most 1.5s), so the wordmark never flashes a fallback font
    const fontsIn = document.fonts ? Promise.all([document.fonts.load('800 62px Montserrat'), document.fonts.load('500 20px Montserrat')]) : Promise.resolve();
    Promise.race([fontsIn, new Promise(r => setTimeout(r, 1500))]).then(() => {
      ready = true;
      last = performance.now();
    });
    const boot = setTimeout(() => {
      // build + warm the 3D city while the marquee plays
      try {
        scene = window.Scene3D.createScene(glRef.current);
        scene.resize(window.innerWidth, window.innerHeight, fit(window.innerWidth, window.innerHeight));
        scene.update(0.016, 0, false, 0);
        scene.warm();
      } catch (e) {
        console.warn('WebGL unavailable', e);
      }
    }, 250);
    fx = createFx(fxRef.current);
    fx.resize(window.innerWidth, window.innerHeight);
    window.addEventListener('resize', resize);
    const nudge = d => {
      if (open) zT = Math.max(0, Math.min(1, zT + d));
    };
    // Scrolling in takes 2-3 gestures on phone, tablet and PC alike. One gesture (a mouse-wheel flick, a trackpad swipe
    // with its momentum, a finger swipe) moves the camera STEP of the way, and a long one up to STEP_MAX.
    const STEP = 0.38,
      STEP_MAX = 0.62,
      GAP_MS = 220;
    let gBase = 0,
      gDir = 0,
      gAmt = 0,
      gLast = -1e9;
    const gesture = (dir, amt, now) => {
      // amt: 0 at the gesture's start, 1 for a long gesture
      if (!open) return;
      if (now - gLast > GAP_MS || dir !== gDir) {
        gBase = zT;
        gDir = dir;
        gAmt = 0;
      }
      gLast = now;
      gAmt = Math.max(gAmt, Math.min(1, amt));
      zT = Math.max(0, Math.min(1, gBase + dir * (STEP + (STEP_MAX - STEP) * gAmt)));
    };
    let wAcc = 0;
    const onWheel = e => {
      e.preventDefault();
      const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 800 : e.deltaY;
      if (!d) return;
      const now = performance.now(),
        dir = Math.sign(d);
      if (now - gLast > GAP_MS || dir !== gDir) wAcc = 0;
      wAcc += Math.abs(d);
      gesture(dir, (wAcc - 100) / 900, now);
    };
    let ty = null,
      ty0 = null;
    const onTouchStart = e => {
      ty = ty0 = e.touches[0].clientY;
      gLast = -1e9;
    };
    const onTouchMove = e => {
      if (ty == null) return;
      e.preventDefault();
      ty = e.touches[0].clientY;
      const dy = ty0 - ty;
      if (Math.abs(dy) < 12) return;
      gesture(Math.sign(dy), (Math.abs(dy) - 12) / (window.innerHeight * 0.6), performance.now());
    };
    const onTouchEnd = () => {
      ty = ty0 = null;
    };
    const onKey = e => {
      const k = e.key;
      // keyboard users can start too (Enter or Space), building out from the centre as a click there would
      if (!started) {
        if ((k === 'Enter' || k === ' ') && !e.repeat && !(e.target && e.target.closest && e.target.closest('button'))) {
          e.preventDefault();
          startRef.current(window.innerWidth / 2, window.innerHeight / 2);
        }
        return;
      }
      if (k === 'ArrowDown' || k === 'PageDown' || k === ' ') {
        gLast = -1e9;
        gesture(1, k === 'ArrowDown' ? 0 : 0.5, performance.now());
        e.preventDefault();
      } else if (k === 'ArrowUp' || k === 'PageUp') {
        gLast = -1e9;
        gesture(-1, k === 'ArrowUp' ? 0 : 0.5, performance.now());
        e.preventDefault();
      } else if (k === 'End') nudge(1);else if (k === 'Home') nudge(-1);
    };
    window.addEventListener('wheel', onWheel, {
      passive: false
    });
    window.addEventListener('touchstart', onTouchStart, {
      passive: true
    });
    window.addEventListener('touchmove', onTouchMove, {
      passive: false
    });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('keydown', onKey);
    const finish = () => {
      cur = T_HOLD;
      winT = FX_T.WIN;
      z = zT = 1;
      introP = 1;
      open = ended = true;
      setDone(true);
      fxRef.current.style.display = 'none';
      if (pieceRef.current) pieceRef.current.style.display = 'none';
    };
    replayRef.current = () => {
      fxKey = '';
      cur = 0;
      shown = -1;
      winT = 0;
      z = zT = 0;
      introP = 0;
      open = ended = false;
      prevT = -1;
      setDone(false);
      hintOn = false;
      setHint(false);
      started = false;
      bT = 0;
      setBuild({
        started: false,
        t: 0,
        x: W / 2,
        y: H / 2
      });
      fxRef.current.style.display = 'none';
      if (pieceRef.current) pieceRef.current.style.display = '';
    };
    if (REDUCED) finish();

    // React state set here is committed inside the same animation frame (flushSync), so the React-drawn layers and
    // the canvases drawn directly below always show the same moment
    const frame = now => ReactDOM.flushSync(() => frameBody(now));
    const frameBody = now => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (started && bT < bDur) {
        bT = Math.min(bDur, bT + (ready ? dt : 0));
        setBuild({
          started: true,
          t: bT,
          x: bx,
          y: by
        });
      }
      if (ready && !REDUCED && started) {
        if (cur < T_HOLD) cur = Math.min(T_HOLD, cur + dt * introSpeed(cur)); // 2D intro
        else {
          if (winT < FX_T.WIN) {
            winT = Math.min(FX_T.WIN, winT + dt);
            if (winT >= FX_T.WIN) open = true;
          } // the X opens as a window
          z += (zT - z) * (1 - Math.exp(-dt * ZOOM_EASE));
          if (Math.abs(zT - z) < 0.0005) z = zT; // scroll-driven camera
          introP = fxSmooth(z);
          const atEnd = z >= 0.995;
          if (atEnd !== ended) {
            ended = atEnd;
            setDone(atEnd);
          }
        }
      }
      const wantHint = open && z < 0.03;
      if (wantHint !== hintOn) {
        hintOn = wantHint;
        setHint(wantHint);
      }
      if (cur !== shown) {
        shown = cur;
        setTime(cur);
      }
      const T = warp(cur); // sound cues
      for (const c of SFX) if (prevT < c.at && T >= c.at) c.play(snd);
      prevT = T;
      const gl = glRef.current,
        fxc = fxRef.current;
      const inFx = winT > 0;
      // the lockup keeps building over the city; its X takes exactly as long as the red takes to fade out of the big X
      const lq = started && cur >= T_HOLD && z < 0.0005 ? Math.min(LOCK_END, LOCK_AT_REVEAL + winT * LOCK_RATE) : null;
      const lx = lq === null ? null : Math.min(1, winT / FX_T.GEN),
        lkey = lq === null ? null : lq + '|' + lx;
      if (lkey !== shownLock) {
        shownLock = lkey;
        setLockQ(lq === null ? null : {
          q: lq,
          xp: lx
        });
      }
      if (inFx && z < 0.999) {
        // redraw the card frame only when something on it changed
        fxc.style.display = 'block';
        const sNow = fit(window.innerWidth, window.innerHeight),
          key = z + '|' + winT + '|' + sNow + '|' + (lq === null) + '|' + window.innerWidth + 'x' + window.innerHeight;
        if (key !== fxKey) {
          fxKey = key;
          fx.draw(z, winT / FX_T.WIN, sNow, lq === null);
        }
      } else fxc.style.display = 'none';
      if (pieceRef.current) pieceRef.current.style.display = inFx ? 'none' : '';
      const glOn = inFx;
      gl.style.visibility = glOn ? 'visible' : 'hidden';
      if (scene) scene.update(dt, 0, glOn, introP);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      clearTimeout(boot);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey);
      ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'].forEach(t => window.removeEventListener(t, soundOn, {
        capture: true
      }));
    };
  }, []);
  const {
      w,
      h
    } = view,
    s = fit(w, h);
  const T = warp(time);
  const ctx = React.useMemo(() => ({
    T,
    CUES,
    time,
    build,
    authoredTotal: DERIVED.authoredTotal
  }), [T, time, build]);
  // the card lockup lives in one overlay from its first letter to the scroll, so nothing is swapped mid-animation:
  // before the reveal it follows the 2D clock, during the reveal it continues on its own clock (lockQ)
  const LOCK_T0 = CUES.Merge + MERGE.STAGGER + MERGE.DUR + CARDT.LOCK;
  const lock = lockQ !== null ? lockQ : build.started && time < T_HOLD && T > LOCK_T0 ? {
    q: T - LOCK_T0,
    xp: null
  } : null;
  const onStart = e => {
    if (startRef.current) startRef.current(e.clientX, e.clientY);
  };
  return /*#__PURE__*/React.createElement("div", {
    className: 'stage' + (build.started || REDUCED ? ' started' : ''),
    onPointerDown: onStart
  }, /*#__PURE__*/React.createElement(FoilDefs, null), /*#__PURE__*/React.createElement("div", {
    className: "canvas",
    ref: pieceRef,
    style: {
      width: W,
      height: H,
      transform: `translate(-50%,-50%) scale(${s})`
    }
  }, /*#__PURE__*/React.createElement(CompositionContext.Provider, {
    value: ctx
  }, /*#__PURE__*/React.createElement(Piece, null))), /*#__PURE__*/React.createElement("canvas", {
    id: "gl",
    ref: glRef,
    className: done && !REDUCED ? 'drift' : '',
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("canvas", {
    id: "fx",
    ref: fxRef,
    "aria-hidden": "true"
  }), lock !== null && /*#__PURE__*/React.createElement("div", {
    className: "canvas lockover",
    style: {
      width: W,
      height: H,
      pointerEvents: 'none',
      fontFamily: TXLogo.FONT,
      transform: `translate(-50%,-50%) scale(${s})`
    }
  }, /*#__PURE__*/React.createElement(CardLockup, {
    q: lock.q,
    xp: lock.xp
  })), /*#__PURE__*/React.createElement("div", {
    className: 'scrim' + (done ? ' on' : ''),
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement(Lockup, {
    show: done,
    instant: REDUCED
  }), /*#__PURE__*/React.createElement("div", {
    className: 'hint' + (hint ? ' on' : ''),
    "aria-live": "polite"
  }, "Scroll to enter", /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: 'replay' + (done && !REDUCED ? ' on' : ''),
    onClick: () => replayRef.current && replayRef.current()
  }, "Replay"));
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(Intro, null));