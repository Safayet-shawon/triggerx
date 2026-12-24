// Intro finale: from the card frame (foil X on the right, lockup on the left) the camera flies into the X.
// The foil face lifts away to show the live 3D city inside it; the chevrons and lockup rush past and fade, and a red
// foil rim with a glow traces the opening until the city fills the screen.
// Everything is a pure function of one clock `e` (seconds, already speed-scaled), drawn every display frame.

// Two separate controls: 'face' (0..1, automatic) lifts the foil off the X so the city shows through it like a
// window; 'z' (0..1, driven by the viewer's scroll) pushes the camera through that window into the city.
// GEN: the lockup's X builds over this long; WIN: the red fading out of the big X takes 1.1x as long. Both start together.
const FX_T = { GEN: 0.95, WIN: 0.95 * 1.1 };
const fxClamp01 = v => Math.max(0, Math.min(1, v));
const fxSmooth = v => { v = fxClamp01(v); return v * v * (3 - 2 * v); };

function createFx(canvas) {
  const ctx = canvas.getContext('2d');
  let CW = 1, CH = 1, dpr = 1;

  function resize(w, h) {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5); CW = w; CH = h;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  }

  function draw(z, faceOpen, s, drawLock = true) {
    // Keep the final foil intact for the match cut to the LED display.
    z = 0;
    faceOpen = 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, CW, CH);
    if (z >= 0.999) return;                          // through the X: nothing left to draw

    const p = fxClamp01(z), q = Math.pow(p, 2.2);     // the camera accelerates into the X as you scroll
    const k = Math.exp(Math.log(30) * q), rot = 0.06 * q;
    const sx = x => CW / 2 + (x - W / 2) * s, sy = y => CH / 2 + (y - H / 2) * s;   // composition -> screen
    const X0 = sx(CARD.cx), Y0 = sy(CARD.cy);
    const cos = Math.cos(rot), sin = Math.sin(rot);
    const xPath = (scale = 1) => {
      const hw = CARD.w * s * k * scale, hh = CARD.h * s * k * scale;
      ctx.beginPath();
      XP.forEach(([u, v], i) => {
        const x0 = (u - 50) / 100 * hw, y0 = (v - 50) / 100 * hh;
        const x = X0 + x0 * cos - y0 * sin, y = Y0 + x0 * sin + y0 * cos;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.closePath();
    };

    // the card ground, the chevrons behind the X and the lockup, all pushed past the camera
    ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, CW, CH);
    // same picture area as the 2D frame it takes over from (matters on tall screens), growing with the camera push
    const cl = X0 + (CW / 2 - W / 2 * s - X0) * k, ct = Y0 + (CH / 2 - H / 2 * s - Y0) * k;
    ctx.save(); ctx.beginPath(); ctx.rect(cl, ct, W * s * k, H * s * k); ctx.clip();
    // the red light and glow the 2D frame ends on, carried over and fading as the red is pushed out
    const wipeE = fxClamp01(faceOpen), glowA = (1 - (wipeE < 0.5 ? 4 * wipeE ** 3 : 1 - Math.pow(-2 * wipeE + 2, 3) / 2)) * (1 - fxSmooth(p / 0.15));
    if (glowA > 0.002) {
      const R = Math.hypot(CARD.cx, H / 2) * s * k;                                   // CSS 'circle' = farthest corner
      const g = ctx.createRadialGradient(X0, Y0, 0, X0, Y0, R);
      g.addColorStop(0, 'rgba(215,21,58,0.55)'); g.addColorStop(0.32, 'rgba(215,21,58,0.12)'); g.addColorStop(0.55, 'rgba(5,5,5,0)');
      ctx.globalAlpha = 0.3 * glowA; ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH); ctx.globalAlpha = 1;
    }
    const chevA = 1 - fxSmooth(p / 0.5);
    if (chevA > 0.002) {
      xPath(CHEV); ctx.globalAlpha = chevA; ctx.fillStyle = '#18181a'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 3 * s * k; ctx.stroke();
    }
    const lockA = 1 - fxSmooth(p / 0.42);
    if (drawLock && lockA > 0.002) {
      ctx.save(); ctx.globalAlpha = lockA;
      ctx.translate(X0, Y0); ctx.rotate(rot); ctx.scale(k, k); ctx.translate(-X0, -Y0);
      const L = cardLockFit();                                   // same place as the overlay it takes over from
      TXLogo.drawLockup(ctx, sx(L.x), sy(L.base), L.F * s, { url: true });
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    // the X's red halo (drawn as a filled X casting a glow; the X itself is cut out next)
    if (glowA > 0.002) {
      xPath(); ctx.shadowColor = `rgba(215,21,58,${0.7 * glowA})`; ctx.shadowBlur = 112 * s * k; ctx.fillStyle = '#000'; ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    }
    // cut the X open: the city shows through it
    xPath(); ctx.globalCompositeOperation = 'destination-out'; ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // the red face is pushed out of the X from the left (the lockup's side) to the right, uncovering the city:
    // a soft feathered edge glides across while the remaining red gently fades
    if (faceOpen < 1) {
      const hw = CARD.w * s * k, hh = CARD.h * s * k;
      const e = fxClamp01(faceOpen), ease = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
      const feather = Math.max(60, hw * 0.22);
      const x0 = X0 - hw / 2 - feather, x1 = Math.min(X0 + hw / 2, CW) + 4, edge = x0 + (x1 - x0) * ease;
      // drawn straight onto the screen, clipped to the X: solid foil right of the feather, and the feather as thin
      // strips of rising opacity (no offscreen canvas, so it stays cheap every frame)
      const fade = 1 - 0.45 * ease;                                                   // the red fades as it is pushed
      ctx.save(); xPath(); ctx.clip();
      ctx.fillStyle = TXLogo.foil(ctx, X0 - hw / 2, Y0 - hh / 2, hw, hh);
      ctx.globalAlpha = fade; ctx.fillRect(edge + feather, 0, CW - edge - feather + 8, CH);
      const N = 12, sw = feather / N;
      for (let i = 0; i < N; i++) { const t = (i + 0.5) / N; ctx.globalAlpha = fade * t * t * (3 - 2 * t); ctx.fillRect(edge + i * sw, 0, sw + 0.5, CH); }
      ctx.restore();
    }

    // foil rim with a red glow, fading as it sweeps past the edges of the screen
    const rim = 1 - fxSmooth((p - 0.7) / 0.3);
    if (rim > 0.002) {
      xPath(); ctx.lineJoin = 'miter'; ctx.miterLimit = 2.5;
      ctx.globalAlpha = rim; ctx.strokeStyle = TXLogo.C.RED;
      ctx.shadowColor = 'rgba(215,21,58,0.9)'; ctx.shadowBlur = 16 + 44 * q;
      ctx.lineWidth = 2.5 + 12 * q; ctx.stroke();
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  return { draw, resize };
}
