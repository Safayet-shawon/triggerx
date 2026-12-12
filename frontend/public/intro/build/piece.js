const W = 1920,
  H = 1080;
const {
  RED,
  GREY,
  BLACK,
  INK
} = TXLogo.C;
const FONT = TXLogo.FONT;
const FS = 56; // wordmark size in the marquee (10% under the original 62)
// the rows use the card's bigger X (it drops below the baseline, like the lockup's)
const XH = TXLogo.lockXHeightPx(FS),
  XW = TXLogo.lockXWidthPx(FS),
  GAP = TXLogo.M.X_GAP * FS;
const ROWS = 11,
  ROW_H = H / ROWS;
const V = 1495; // marquee cruise speed, px per authored second
const XP = TXLogo.X;
const XP_STR = TXLogo.X_STR;

// The card composition (the business card is 1.75:1, almost exactly the 16:9 screen): the big foil X sits right of
// centre and runs off the top, bottom and right edges; the lockup sits on the left, baseline at mid-height.
const CARD = {
  cx: W * 0.79,
  cy: H * 0.5,
  h: H * 1.28
};
CARD.w = CARD.h * TXLogo.X_ASPECT;
// 10% under the original 200 and 30px further left, for a clear gap between its X and the big X
const CARD_LOCK = {
  x: W * 0.078 - 30,
  base: H * 0.51,
  F: 180
};
// Right end of the card wordmark ("trigger-" + X) in composition px, measured from the font (cached once it has loaded).
let lockRight = 0;
function cardLockRight() {
  if (lockRight) return lockRight;
  const F = CARD_LOCK.F,
    M_ = TXLogo.M;
  const c = cardLockRight.ctx || (cardLockRight.ctx = document.createElement('canvas').getContext('2d'));
  c.font = `${M_.WEIGHT} ${F}px ${TXLogo.FONT}`;
  if ('letterSpacing' in c) c.letterSpacing = `${M_.TRACK * F}px`;
  const r = CARD_LOCK.x + c.measureText('trigger-').width + M_.X_GAP * F + TXLogo.lockXWidthPx(F);
  if (!document.fonts || document.fonts.check(`${M_.WEIGHT} ${F}px Montserrat`)) lockRight = r;
  return r;
}
// Where the card lockup sits on this screen. 16:9, 16:10 and wider: exactly CARD_LOCK. Narrower screens (phones, 4:3,
// narrow windows) crop the composition's left side, so there the lockup keeps its right end (and with it its gap to the
// big X) and shrinks until its left end sits LOCK_EDGE screen px inside the screen. Only position and size change.
const LOCK_EDGE = 24;
function cardLockFit() {
  const w = window.innerWidth,
    h = window.innerHeight,
    s = fit(w, h);
  const left = W / 2 - w / (2 * s) + LOCK_EDGE / s;
  if (left <= CARD_LOCK.x) return CARD_LOCK;
  const R = cardLockRight(),
    k = (R - left) / (R - CARD_LOCK.x),
    cy = H / 2;
  return {
    x: left,
    base: cy + (CARD_LOCK.base - cy) * k,
    F: CARD_LOCK.F * k
  };
}
const CHEV = 1.07; // the dark chevron X behind the foil X, relative size

// The motion helpers: all choreography goes through these.
const MOTION = {
  enter: (from, to, start, end) => animate({
    from,
    to,
    start,
    end,
    ease: Easing.easeInOutCubic
  }),
  draw: (from, to, start, end) => animate({
    from,
    to,
    start,
    end,
    ease: Easing.easeOutQuad
  }),
  grow: (from, to, start, end) => animate({
    from,
    to,
    start,
    end,
    ease: Easing.easeInOutQuart
  })
};
const lerp = (a, b, p) => a + (b - a) * p;
const clamp01 = v => Math.max(0, Math.min(1, v));

// Build-in after the first click/tap (real seconds since the click). The logos appear straight out of the click
// point in a clockwise circling sweep, and the rows are already moving while they appear.
// The wall grows out of the click as an expanding circle: a round edge sweeps outward (fast, then easing off),
// and each logo pops in just inside it. Radii in composition px, durations in real seconds since the click.
const BUILD = {
  DUR: 0.92,
  POP: 204,
  TXT: 360,
  PAD: 480
};
const buildRmax = (x, y) => Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) + BUILD.PAD;
const buildRadius = (t, x, y) => buildRmax(x, y) * (1 - Math.pow(1 - clamp01(t / BUILD.DUR), 1.35));
const buildDuration = () => BUILD.DUR;

// Marquee travel: eases up from a standstill the moment the logos start to appear.
const TAU = 0.1;
const dist = t => V * (t - TAU * (1 - Math.exp(-t / TAU)));

// Every row runs right to left, at slightly different speeds; rows toward the top and bottom recede.
const ROW = Array.from({
  length: ROWS
}, (_, i) => {
  const depth = 1 - Math.abs(i - (ROWS - 1) / 2) / ((ROWS - 1) / 2);
  return {
    dir: -1,
    sp: [0.9, 1, 1.12][i % 3],
    op: 0.3 + 0.7 * Math.pow(depth, 0.75),
    cy: ROW_H / 2 + i * ROW_H
  };
});
const SWIRL = 0.85; // radians each X turns around the centre on its way in
const MERGE = {
  STAGGER: 0.1575,
  DUR: 0.2835
}; // collapse: centre-to-edge stagger and per-X flight (authored s)
// after the collapse (authored seconds from the moment the X's land): move into the card, chevrons, lockup
// CHEV and LOCK sit 0.356 earlier than before (1.22, 1.28): the reveal now starts the moment the X lands (MOVE1)
const CARDT = {
  MOVE0: 0.25,
  MOVE1: 1.375,
  CHEV: 1.22 - 0.356,
  LOCK: 1.28 - 0.356
};
const xPoints = (cx, cy, w, h) => XP.map(([u, v]) => `${cx + (u - 50) / 100 * w},${cy + (v - 50) / 100 * h}`).join(' ');

// An X: foil red underneath, with a white layer revealed through `mask` (the absorb wipe / the red ignition).
// Positions snap to whole device pixels so the logos stay crisp while they move (the composition is scaled to fit).
const snapPx = v => {
  const k = (typeof fit === 'function' ? fit(window.innerWidth, window.innerHeight) : 1) * (window.devicePixelRatio || 1);
  return Math.round(v * k) / k;
};

// The marquee X is drawn once into high-resolution bitmaps (foil red, and white for the wipe); every tile reuses them,
// so moving, popping and fading the X's costs the browser almost nothing and they stay sharp.
const X_BMP = (() => {
  const k = 4,
    w = Math.ceil(XW * k),
    h = Math.ceil(XH * k);
  const make = fill => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    TXLogo.xPath(g, 0, 0, w, h);
    g.fillStyle = fill === 'foil' ? TXLogo.foil(g, 0, 0, w, h) : fill;
    g.fill();
    return 'url(' + c.toDataURL('image/png') + ')';
  };
  return {
    red: make('foil'),
    white: make('#ffffff')
  };
})();
const X_LAYER = {
  position: 'absolute',
  inset: 0,
  backgroundSize: '100% 100%'
};

// A marquee X: foil red, filled with white from the left by a hard diagonal edge as "trigger-" slides into it
// (wipe -0.25..1.25). Pop, build-in and flight are transforms of a fixed bitmap.
// The white wipe is a skewed window sliding right with the white X held still inside it: transforms only.
const WIPE_SKEW = 0,
  WIPE_W = XW * 1.6,
  WIPE_TAN = Math.tan(WIPE_SKEW * Math.PI / 180);
function XShape({
  x,
  y,
  opacity = 1,
  wipe = -1,
  scale = 1
}) {
  const tx = snapPx(x - XW / 2),
    ty = snapPx(y - XH / 2);
  const off = (wipe + WIPE_TAN * XH / XW / 2) * XW - WIPE_W; // window's right edge crosses the X's centre at wipe 0.5
  const full = wipe >= 1.2,
    none = wipe <= -0.2;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      top: 0,
      width: XW,
      height: XH,
      opacity,
      transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`
    }
  }, !full && /*#__PURE__*/React.createElement("div", {
    style: {
      ...X_LAYER,
      backgroundImage: X_BMP.red
    }
  }), full && /*#__PURE__*/React.createElement("div", {
    style: {
      ...X_LAYER,
      backgroundImage: X_BMP.white
    }
  }), !full && !none && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      top: 0,
      width: WIPE_W,
      height: XH,
      overflow: 'hidden',
      transformOrigin: '0 0',
      transform: `translate3d(${off}px, 0, 0) skewX(${-WIPE_SKEW}deg)`,
      willChange: 'transform'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      top: 0,
      width: XW,
      height: XH,
      backgroundImage: X_BMP.white,
      backgroundSize: '100% 100%',
      transformOrigin: '0 0',
      transform: `skewX(${WIPE_SKEW}deg) translate3d(${-off}px, 0, 0)`,
      willChange: 'transform'
    }
  })));
}
function FoilDefs() {
  return /*#__PURE__*/React.createElement("svg", {
    width: "0",
    height: "0",
    style: {
      position: 'absolute'
    },
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("linearGradient", {
    id: "txFoil",
    x1: "0",
    y1: "0",
    x2: "1",
    y2: "1"
  }, /*#__PURE__*/React.createElement("stop", {
    offset: "0",
    stopColor: TXLogo.C.RED_DEEP
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "0.42",
    stopColor: RED
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "0.55",
    stopColor: TXLogo.C.RED_HI
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "0.68",
    stopColor: RED
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "1",
    stopColor: TXLogo.C.RED_DEEP
  }))));
}

// Masks that change every frame: the white wipe that fills each X as "trigger-" slides into it,
// and the red that ignites from the centre of the single X once everything has collapsed.
function MotionMasks({
  wipe,
  ignite
}) {
  const e = 0.06;
  return /*#__PURE__*/React.createElement("svg", {
    width: "0",
    height: "0",
    style: {
      position: 'absolute'
    },
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("linearGradient", {
    id: "txWipeG",
    x1: "0",
    y1: "0.25",
    x2: "1",
    y2: "0.75"
  }, /*#__PURE__*/React.createElement("stop", {
    offset: clamp01(wipe - e),
    stopColor: "#fff"
  }), /*#__PURE__*/React.createElement("stop", {
    offset: clamp01(wipe + e),
    stopColor: "#000"
  })), /*#__PURE__*/React.createElement("mask", {
    id: "txWipe",
    maskContentUnits: "objectBoundingBox"
  }, /*#__PURE__*/React.createElement("rect", {
    width: "1",
    height: "1",
    fill: "url(#txWipeG)"
  })), /*#__PURE__*/React.createElement("radialGradient", {
    id: "txIgniteG",
    cx: "0.5",
    cy: "0.5",
    r: "0.72"
  }, /*#__PURE__*/React.createElement("stop", {
    offset: clamp01(ignite - e),
    stopColor: "#000"
  }), /*#__PURE__*/React.createElement("stop", {
    offset: clamp01(ignite + e),
    stopColor: "#fff"
  })), /*#__PURE__*/React.createElement("mask", {
    id: "txIgnite",
    maskContentUnits: "objectBoundingBox"
  }, /*#__PURE__*/React.createElement("rect", {
    width: "1",
    height: "1",
    fill: "url(#txIgniteG)"
  }))));
}
function useLogoMetrics() {
  const ref = React.useRef(null);
  const [m, setM] = React.useState({
    tw: FS * 3.8,
    xl: FS * 3.8 + GAP,
    xt: FS * 0.12
  });
  React.useLayoutEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const sp = el.querySelector('[data-spacer]'),
        tx = el.querySelector('[data-text]');
      setM({
        tw: tx.offsetWidth,
        xl: sp.offsetLeft,
        xt: sp.offsetTop
      });
    };
    measure();
    if (document.fonts) {
      document.fonts.load(`800 ${FS}px Montserrat`).then(measure);
      document.fonts.ready.then(measure);
    }
  }, []);
  return [ref, m];
}

// "trigger-" plus a spacer where the X sits. The text slides right into the X and is clipped there.
function LogoText({
  slide
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-block',
      overflow: 'hidden',
      padding: '0.4em 0',
      margin: '-0.4em 0',
      verticalAlign: 'top'
    }
  }, /*#__PURE__*/React.createElement("span", {
    "data-text": "",
    style: {
      display: 'inline-block',
      color: GREY,
      transform: slide > 0 ? `translate3d(${snapPx(slide)}px, 0, 0)` : 'none'
    }
  }, "trigger-")), /*#__PURE__*/React.createElement("span", {
    "data-spacer": "",
    style: {
      display: 'inline-block',
      width: XW,
      height: XH,
      marginLeft: GAP,
      verticalAlign: `${-TXLogo.M.LX_DROP}em`
    }
  }));
}
const TEXT_STYLE = {
  fontSize: FS,
  lineHeight: 1,
  whiteSpace: 'nowrap',
  fontWeight: TXLogo.M.WEIGHT,
  letterSpacing: `${TXLogo.M.TRACK}em`
};

// The card's lockup on the left of the card frame, built letter by letter. q = authored seconds since it began.
// Rule and URL sit at the same offsets from the baseline as TXLogo.drawLockup, so fx.js can take over seamlessly.
// xp (0..1), when given, drives the X's own build: over the city reveal it is tied to the red fading out of the big X.
function CardLockup({
  q,
  xp
}) {
  if (q <= 0) return null;
  const L = cardLockFit(),
    F = L.F,
    M_ = TXLogo.M;
  const px = xp != null ? clamp01(xp) : clamp01((q - 0.45) / 0.35),
    ex = Easing.easeOutBack(px);
  const xs = lerp(0.55, 1, ex),
    xr = (1 - ex) * -10;
  const rule = Easing.easeInOutCubic(clamp01((q - 0.55) / 0.5));
  const urlP = clamp01((q - 0.8) / 0.5);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: L.x,
      top: L.base - 0.8585 * F,
      fontSize: F,
      lineHeight: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      display: 'inline-block',
      whiteSpace: 'nowrap',
      fontWeight: M_.WEIGHT,
      letterSpacing: `${M_.TRACK}em`,
      color: GREY
    }
  }, 'trigger-'.split('').map((ch, i) => {
    const p = Easing.easeOutCubic(clamp01((q - i * 0.05) / 0.45));
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      style: {
        display: 'inline-block',
        opacity: p,
        transform: `translateY(${(1 - p) * 0.38}em)`
      }
    }, ch);
  }), /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 100 100",
    preserveAspectRatio: "none",
    style: {
      display: 'inline-block',
      overflow: 'visible',
      width: `${M_.CAP * M_.LX_SCALE * TXLogo.X_ASPECT}em`,
      height: `${M_.CAP * M_.LX_SCALE}em`,
      marginLeft: `${M_.X_GAP}em`,
      verticalAlign: `${-M_.LX_DROP}em`,
      opacity: Math.min(1, px * 2)
    }
  }, /*#__PURE__*/React.createElement("g", {
    transform: `translate(50 60) rotate(${xr}) scale(${xs}) translate(-50 -60)`
  }, /*#__PURE__*/React.createElement("polygon", {
    points: XP_STR,
    fill: "url(#txFoil)"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: `${0.8585 + M_.RULE_Y}em`,
      height: `${M_.RULE_T}em`,
      background: RED,
      transform: `scaleX(${rule})`,
      transformOrigin: 'left'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      top: F * (0.8585 + M_.URL_Y - 0.8585 * M_.URL_SIZE),
      fontSize: F * M_.URL_SIZE,
      whiteSpace: 'nowrap',
      fontWeight: M_.URL_WEIGHT,
      letterSpacing: `${lerp(0.3, M_.URL_TRACK, Easing.easeOutCubic(urlP))}em`,
      color: TXLogo.C.GREY_DIM,
      opacity: urlP
    }
  }, TXLogo.URL)));
}

// ---------- Piece: build -> marquee -> absorb -> merge -> X moves into the card. Then fx.js flies through the X into the city. ----------
function Piece() {
  const {
    T,
    CUES,
    build
  } = useComposition();
  const A = CUES.Absorb,
    M = CUES.Merge,
    R = CUES.Reveal;
  const [sampleRef, mt] = useLogoMetrics();

  // marquee + absorb
  const travel = dist(Math.min(T, A)) + MOTION.draw(0, V * 0.25, A, A + 0.5)(T);
  const travelEnd = dist(A) + V * 0.25;
  const slideP = MOTION.enter(0, 1, A + 0.5, A + 0.85)(T);
  const slide = slideP * mt.tw;
  const popQ = MOTION.draw(0, 1, A + 0.74, A + 1.0)(T);
  const xPop = 1 + 0.2 * Math.sin(Math.PI * popQ);
  const wipe = lerp(-0.25, 1.25, slideP); // the X fills with white as the word slides into it

  const pitch = mt.tw + GAP + XW + 110;
  const tiles = React.useMemo(() => {
    const out = [],
      maxS = 1.12 * travelEnd + pitch;
    ROW.forEach((r, i) => {
      const off = i % 2 * pitch / 2 + 40,
        shiftEnd = r.dir * r.sp * travelEnd;
      for (let j = Math.floor((-maxS - off) / pitch) - 1; j <= Math.ceil((W + maxS - off) / pitch) + 1; j++) {
        const lx = off + j * pitch,
          cx = lx + mt.xl + XW / 2,
          sx = cx + shiftEnd;
        out.push({
          key: i + '-' + j,
          row: r,
          lx,
          cx,
          sx,
          d: Math.hypot(sx - W / 2, r.cy - H / 2),
          merge: sx > -120 && sx < W + 120
        });
      }
    });
    return out;
  }, [pitch, mt.xl, travelEnd]);
  const maxD = Math.max(1, ...tiles.filter(l => l.merge).map(l => l.d));

  // build-in from the click point, measured to where each logo is right now (the rows are already moving)
  const buildDone = build.started && build.t >= BUILD.DUR;
  // the circle rides with the rows: its centre is the clicked spot on the moving wall, so logos only ever grow into it
  // (never slide back out), and its leading edge sweeps the screen exactly as fast as before
  const wallShift = ROW[0].dir * Math.min(travel, travelEnd);
  const buildR = build.started ? buildRadius(build.t, build.x, build.y) + Math.abs(wallShift) : 0;
  const buildCX = build.x + wallShift;
  const reveal = (l, screenX) => {
    if (!build.started) return [0, 0];
    if (buildDone) return [1, 1];
    const d = Math.hypot(screenX + (mt.xl + XW) / 2 - buildCX, l.row.cy - build.y);
    return [clamp01((buildR - d) / BUILD.POP), clamp01((buildR - d - 80) / BUILD.TXT)];
  };

  // merge: every X spirals into the centre, quick and staggered from the middle outwards
  const heroAt = M + MERGE.STAGGER + MERGE.DUR;
  const mergeOf = (l, lag = 0) => {
    const st = M + MERGE.STAGGER * (l.d / maxD) + lag;
    return MOTION.enter(0, 1, st, st + MERGE.DUR)(T);
  };
  const spiral = (l, e) => {
    const a = SWIRL * e,
      dx = (l.sx - W / 2) * (1 - e),
      dy = (l.row.cy - H / 2) * (1 - e);
    return [W / 2 + dx * Math.cos(a) - dy * Math.sin(a), H / 2 + dx * Math.sin(a) + dy * Math.cos(a)];
  };

  // impact: the single X turns red again from its centre, then slides right and grows into the card composition
  const tt = T - heroAt;
  const ignite = lerp(-0.08, 1.1, Easing.easeOutCubic(clamp01((tt + 0.02) / 0.2)));
  const bump = tt > 0 && tt < 0.45 ? 0.32 * Math.sin(Math.PI * tt / 0.45) * (1 - tt / 0.45) : 0;
  const mv = MOTION.grow(0, 1, heroAt + CARDT.MOVE0, heroAt + CARDT.MOVE1)(T);
  const s2 = (tt - CARDT.MOVE1) / 0.3;
  const over = s2 > 0 && s2 < 1 ? 0.015 * Math.sin(Math.PI * s2) : 0;
  const k0 = XH / CARD.h;
  const zoom = k0 * Math.exp(Math.log(1 / k0) * mv) * (1 + bump) * (1 + over);
  // zoom about the one fixed point that carries the centred logo-size X onto the card position:
  // position and size change together, so it reads as a single camera push to the right
  const zs = Math.exp(Math.log(1 / k0) * mv); // 1 -> 1/k0
  const PX = (CARD.cx - W / 2 / k0) / (1 - 1 / k0),
    PY = (CARD.cy - H / 2 / k0) / (1 - 1 / k0);
  const xc = PX + (W / 2 - PX) * zs,
    yc = PY + (H / 2 - PY) * zs;
  const chev = MOTION.draw(0, 1, heroAt + CARDT.CHEV, heroAt + CARDT.CHEV + 0.4)(T);
  const flash = tt > -0.05 ? Math.exp(-Math.max(0, tt) / 0.16) * clamp01((tt + 0.05) / 0.05) : 0;
  const sweep = clamp01((T - (R - 0.75)) / 0.45); // light sweeping across the foil
  const glow = MOTION.draw(0, 1, R - 0.8, R)(T); // red rim light builds before the fly-through

  const hw = CARD.w * zoom,
    hh = CARD.h * zoom,
    left = xc - hw / 2,
    top = yc - hh / 2;
  const heroPts = xPoints(xc, yc, hw, hh);
  const band = lerp(-0.35, 1.35, Easing.easeInOutSine(sweep));
  const view = [];
  if (T < heroAt && build.started) {
    const merging = T > M;
    for (const l of tiles) {
      const r = l.row,
        shift = r.dir * r.sp * Math.min(travel, travelEnd);
      if (merging && !l.merge) continue;
      const screenX = l.lx + shift;
      if (!merging && (screenX > W + 40 || screenX + pitch < -40)) continue;
      const [rx, rt] = reveal(l, l.lx + wallShift);
      if (rx <= 0) continue;
      if (slide < mt.tw - 0.5 && rt > 0) {
        const et = Easing.easeOutCubic(rt);
        view.push(/*#__PURE__*/React.createElement("div", {
          key: 't' + l.key,
          style: {
            ...TEXT_STYLE,
            position: 'absolute',
            left: 0,
            top: 0,
            opacity: r.op * et,
            transform: `translate3d(${snapPx(screenX - 18 * (1 - et))}px, ${snapPx(r.cy - XH / 2 - mt.xt)}px, 0)`
          }
        }, /*#__PURE__*/React.createElement(LogoText, {
          slide: slide
        })));
      }
      const p = merging ? mergeOf(l) : 0;
      const [x, y] = p > 0 ? spiral(l, p) : [l.cx + shift, r.cy];
      const ex = rx < 1 ? Easing.easeOutBack(rx) : 1;
      view.push(/*#__PURE__*/React.createElement(XShape, {
        key: 'x' + l.key,
        x: x,
        y: y,
        wipe: wipe,
        scale: lerp(0.35, 1, ex) * lerp(xPop, 1, p),
        opacity: lerp(r.op * Math.min(1, rx * 1.6), 1, p)
      }));
    }
  }
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      overflow: 'hidden',
      background: BLACK,
      fontFamily: FONT
    }
  }, /*#__PURE__*/React.createElement(MotionMasks, {
    wipe: wipe,
    ignite: ignite
  }), /*#__PURE__*/React.createElement("div", {
    ref: sampleRef,
    style: {
      ...TEXT_STYLE,
      position: 'absolute',
      left: 0,
      top: 0,
      visibility: 'hidden'
    }
  }, /*#__PURE__*/React.createElement(LogoText, {
    slide: 0
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      clipPath: build.started && !buildDone ? `circle(${buildR}px at ${buildCX}px ${build.y}px)` : 'none'
    }
  }, view), T < heroAt + 0.3 && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      opacity: 1 - MOTION.enter(0, 1, M + 0.1, heroAt + 0.3)(T),
      background: 'radial-gradient(ellipse 62% 70% at 50% 50%, rgba(5,5,5,0) 40%, rgba(5,5,5,0.9) 100%)'
    }
  }), /*#__PURE__*/React.createElement(Shot, {
    from: heroAt - 0.05,
    to: R + 100
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      opacity: 0.6 * flash + 0.3 * glow,
      background: `radial-gradient(circle at ${xc / W * 100}% 50%, rgba(215,21,58,0.55) 0%, rgba(215,21,58,0.12) ${18 + 14 * glow}%, rgba(5,5,5,0) 55%)`
    }
  }), /*#__PURE__*/React.createElement("svg", {
    viewBox: `0 0 ${W} ${H}`,
    style: {
      position: 'absolute',
      inset: 0,
      width: W,
      height: H,
      overflow: 'visible'
    }
  }, chev > 0 && /*#__PURE__*/React.createElement("polygon", {
    points: xPoints(xc, yc, hw * CHEV, hh * CHEV),
    fill: "#18181a",
    stroke: "rgba(255,255,255,0.10)",
    strokeWidth: "3",
    opacity: chev
  }), T >= heroAt && /*#__PURE__*/React.createElement("g", {
    style: {
      filter: glow > 0 ? `drop-shadow(0 0 ${10 + 46 * glow}px rgba(215,21,58,${0.2 + 0.5 * glow}))` : 'none'
    }
  }, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("linearGradient", {
    id: "txSheen",
    gradientUnits: "userSpaceOnUse",
    x1: left + (band - 0.2) * hw,
    y1: top,
    x2: left + (band + 0.2) * hw,
    y2: top + hh * 0.55
  }, /*#__PURE__*/React.createElement("stop", {
    offset: "0",
    stopColor: "#ff7d8f",
    stopOpacity: "0"
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "0.5",
    stopColor: "#ffa6b2",
    stopOpacity: "0.6"
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "1",
    stopColor: "#ff7d8f",
    stopOpacity: "0"
  }))), /*#__PURE__*/React.createElement("polygon", {
    points: heroPts,
    fill: "url(#txFoil)"
  }), ignite < 1.05 && /*#__PURE__*/React.createElement("polygon", {
    points: heroPts,
    fill: "#ffffff",
    mask: "url(#txIgnite)"
  }), sweep > 0 && sweep < 1 && /*#__PURE__*/React.createElement("polygon", {
    points: heroPts,
    fill: "url(#txSheen)"
  })))));
}