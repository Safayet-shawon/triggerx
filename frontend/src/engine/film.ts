// Times are in seconds on the encoded reel. The same cues drive the standalone
// titles, browser overlay, chapter buttons and accessible transcript.
export const shots = [
  {
    at: 0,
    in: 2.35,
    label: 'Gulshan Avenue',
    title: 'Dhaka',
    copy: 'Trigger X designs and installs outdoor advertising.',
  },
  {
    at: 7,
    in: 7.2,
    label: 'Dhaka  /  Lakeside',
    title: 'Hatirjheel',
    copy: 'The evening commute follows the water.',
  },
  {
    at: 12,
    in: 12.2,
    label: 'Dhaka  /  Flyover',
    title: 'Mohakhali',
    copy: 'Along the flyover, a billboard has seconds to be read.',
  },
  {
    at: 18,
    in: 18.25,
    label: 'Gulshan Circle  /  Airport media',
    title: '7 airports',
    copy: 'From Dhaka’s streets to terminals across Bangladesh.',
  },
];
export const duration = 24;
export function sceneAt(time: number) {
  return shots.reduce((index, shot, i) => (time >= shot.at ? i : index), 0);
}
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 1 - (1 - clamp(x)) ** 4;

export function paintTitles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  standalone = false,
) {
  ctx.clearRect(0, 0, width, height);
  const index = sceneAt(time);
  const shot = shots[index];
  const t = time - shot.in;
  const end = shots[index + 1]?.at ?? 26;
  const out = clamp((end - 0.23 - time) / 0.5);
  if (time < 1.65) return;
  const portrait = height > width;
  const x = width * (portrait ? 0.062 : 0.051);
  // Leave the physical billboard unobstructed in the tight phone crop.
  const overSky = portrait && index === 0;
  const y = height * (overSky ? 0.29 : portrait ? 0.771 : 0.76);
  const scale = Math.min(width / (portrait ? 465 : 1440), height / (portrait ? 760 : 740));
  const unit = Math.min(width / 375, height / 450);
  const size = Math.min(132 * scale, (portrait ? 0.154 : 0.094) * width);
  const small = portrait ? 9.2 * unit : Math.max(8 * unit, 13 * scale);
  ctx.save();
  const shade = overSky
    ? ctx.createLinearGradient(0, 0, 0, height * 0.57)
    : ctx.createLinearGradient(0, height, 0, height * 0.36);
  shade.addColorStop(0, 'rgba(2,4,8,.85)');
  shade.addColorStop(0.49, 'rgba(2,4,8,.44)');
  shade.addColorStop(1, 'rgba(2,4,8,0)');
  ctx.globalAlpha = ease((time - 1.65) / 1.35);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#f6f5ed';
  if (standalone) {
    ctx.font = '900 ' + 29 * scale + 'px Archivo';
    ctx.letterSpacing = -1.5 * scale + 'px';
    ctx.fillText('TRIGGER X', x, height * 0.09);
    ctx.fillRect(x, height * 0.936, (width - x * 2) * clamp(time / duration), scale * 2);
  }
  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(0,0,0,.38)';
  ctx.shadowBlur = 12 * scale;
  const reveal = ease(t / 0.88);
  const line = size * 0.52;
  const top = -size * 0.98;
  ctx.globalAlpha = reveal * out;
  ctx.fillRect(0, top, line * reveal, Math.max(1, scale * 1.3));
  ctx.font = '700 ' + small + 'px Archivo';
  ctx.letterSpacing = small * 0.17 + 'px';
  ctx.fillText(
    '0' + (index + 1) + '   /   ' + shot.label.toUpperCase(),
    line + scale * 17,
    top + small * 0.35 + (1 - reveal) * 12 * scale,
  );
  ctx.font = '800 ' + size + 'px Archivo';
  ctx.letterSpacing = -size * 0.067 + 'px';
  ctx.save();
  ctx.beginPath();
  ctx.rect(-size * 0.07, -size * 0.85, width, size * 1.1);
  ctx.clip();
  for (let i = 0; i < shot.title.length; i++) {
    const p = ease((t - 0.085 - i * 0.037) / 0.95);
    const left = ctx.measureText(shot.title.slice(0, i)).width;
    ctx.globalAlpha = p * out;
    ctx.fillText(shot.title[i], left - size * 0.045, size * ((1 - p) * 0.99 - (1 - out) * 0.12));
  }
  ctx.restore();
  const sub = ease((t - 0.53) / 0.82);
  ctx.globalAlpha = sub * out;
  ctx.fillStyle = '#ebebe8';
  const font = Math.max(13 * unit, 19 * scale);
  ctx.font = '500 ' + font + 'px Arial, sans-serif';
  ctx.letterSpacing = '0px';
  let row = '',
    dy = Math.max(0.39 * size, font * 2.5) + (1 - sub) * scale * 19;
  for (const word of shot.copy.split(' ')) {
    const next = row ? row + ' ' + word : word;
    if (ctx.measureText(next).width > width - 2 * x) {
      ctx.fillText(row, 0, dy);
      row = word;
      dy += font * 1.27;
    } else row = next;
  }
  ctx.fillText(row, 0, dy);
  ctx.restore();
}
