// Trigger-X brand mark, rebuilt from the business card:
//   "trigger-" in Montserrat ExtraBold (light grey, tight tracking), a foil-red Montserrat "X" set a little larger,
//   a thin red rule underneath, and www.triggerxbd.com in Montserrat Medium.
// Plain JS (no JSX): the 2D intro, the lockup and the 3D billboard texture all draw from these numbers.

const TXLogo = (() => {
  const C = {
    RED: '#D7153A', RED_DEEP: '#8f0c22', RED_HI: '#f24a63',
    GREY: '#dedede', GREY_DIM: '#a8a8a8', INK: '#0b0b0d', BLACK: '#050505',
  };
  const FONT = "'Montserrat', 'Trebuchet MS', 'Segoe UI', sans-serif";
  const URL_TEXT = 'www.triggerxbd.com';

  // Montserrat ExtraBold "X", measured from the font: 12 corners in a 0-100 box. Width / height = 1.06.
  const X = [[1.6,0],[31.6,0],[50.2,28.6],[69,0],[97.7,0],[66,50],[99.9,100],[69.2,100],[49.8,69.1],[30.5,100],[0.1,100],[34,50]];
  const X_ASPECT = 1.06;

  // Proportions, in units of the wordmark font size F (matched to the card).
  const M = {
    WEIGHT: 800, TRACK: -0.025,     // letter-spacing, em
    X_SCALE: 1.12,                  // the X is set 12% larger than "trigger-"
    CAP: 0.70,                      // Montserrat cap height, em
    X_GAP: 0.035,                   // space between the hyphen and the X
    // the lockup (wordmark + rule + URL), per the card: its X is bigger and drops below the baseline, the rule runs
    // under that X and ends where it ends, and the URL keeps its distance from the rule
    LX_SCALE: 1.5, LX_DROP: 0.24,   // lockup X height vs cap height; how far the X's foot sits below the baseline, em
    RULE_Y: 0.43, RULE_T: 0.026,    // red rule: distance below the baseline, thickness
    URL_SIZE: 0.205, URL_Y: 0.75, URL_WEIGHT: 500, URL_TRACK: 0.01,
  };
  const xHeightPx = F => M.CAP * M.X_SCALE * F;      // height of the X glyph
  const xWidthPx = F => xHeightPx(F) * X_ASPECT;
  const lockXHeightPx = F => M.CAP * M.LX_SCALE * F;  // the lockup's bigger X
  const lockXWidthPx = F => lockXHeightPx(F) * X_ASPECT;

  // Path of the X with its top-left corner at (x, y), size w x h.
  function xPath(ctx, x, y, w, h) {
    ctx.beginPath();
    X.forEach(([u, v], i) => { const px = x + u / 100 * w, py = y + v / 100 * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    ctx.closePath();
  }

  // Foil: a diagonal sweep of reds, the way the card's foil catches light.
  function foil(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, C.RED_DEEP); g.addColorStop(0.42, C.RED); g.addColorStop(0.55, C.RED_HI);
    g.addColorStop(0.68, C.RED); g.addColorStop(1, C.RED_DEEP);
    return g;
  }

  // Draws the full lockup with its baseline-left at (x, baseline). Returns its width.
  function drawLockup(ctx, x, baseline, F, opts = {}) {
    const { url = true, rule = true, tagline = null } = opts;
    ctx.save();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = `${M.WEIGHT} ${F}px ${FONT}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${M.TRACK * F}px`;
    ctx.fillStyle = C.GREY;
    ctx.fillText('trigger-', x, baseline);
    const tw = ctx.measureText('trigger-').width;
    const xw = lockXWidthPx(F), xh = lockXHeightPx(F), xx = x + tw + M.X_GAP * F, xy = baseline + M.LX_DROP * F - xh;
    xPath(ctx, xx, xy, xw, xh); ctx.fillStyle = foil(ctx, xx, xy, xw, xh); ctx.fill();
    const total = xx + xw - x;
    if (rule) { ctx.fillStyle = C.RED; ctx.fillRect(x, baseline + M.RULE_Y * F, total, Math.max(1, M.RULE_T * F)); }
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${M.URL_TRACK * F}px`;
    if (url) {
      ctx.font = `${M.URL_WEIGHT} ${M.URL_SIZE * F}px ${FONT}`; ctx.fillStyle = C.GREY_DIM;
      ctx.fillText(URL_TEXT, x, baseline + M.URL_Y * F);
    }
    if (tagline) {
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${0.18 * M.URL_SIZE * F}px`;
      ctx.font = `600 ${M.URL_SIZE * F}px ${FONT}`; ctx.fillStyle = C.GREY;
      ctx.fillText(tagline, x, baseline + (url ? M.URL_Y + 0.34 : M.URL_Y) * F);
    }
    ctx.restore();
    return total;
  }

  // The big 3D billboard: the card's layout. Lockup on the left, the oversized red X running off the right edge.
  function drawBoard(ctx, w, h) {
    ctx.fillStyle = C.BLACK; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    const bh = h * 1.28, bw = bh * X_ASPECT, bx = w * 0.79 - bw / 2, by = h * 0.5 - bh / 2;
    // dark chevrons behind the X, like the card's embossed shadow
    xPath(ctx, bx - bw * 0.035, by - bh * 0.035, bw * 1.07, bh * 1.07); ctx.fillStyle = '#18181a'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = Math.max(1, h * 0.004); ctx.stroke();
    xPath(ctx, bx, by, bw, bh); ctx.fillStyle = foil(ctx, bx, by, bw, bh); ctx.fill();
    ctx.restore();
    const F = h * 0.2;
    drawLockup(ctx, w * 0.06, h * 0.47, F, { url: true, tagline: 'YOUR AD, ANY HOUR' });
  }

  const favicon = () => {
    const pts = X.map(([u, v]) => `${(14 + u * 0.36).toFixed(1)},${(14 + v * 0.34).toFixed(1)}`).join(' ');
    return 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${C.BLACK}"/><polygon points="${pts}" fill="${C.RED}"/></svg>`);
  };

  return { C, FONT, URL: URL_TEXT, X, X_ASPECT, X_STR: X.map(p => p.join(',')).join(' '), M, xHeightPx, xWidthPx, lockXHeightPx, lockXWidthPx, xPath, foil, drawLockup, drawBoard, favicon };
})();
window.TXLogo = TXLogo;
