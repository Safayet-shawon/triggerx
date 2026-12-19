'use client';

import { useEffect, useRef } from 'react';

// Project a row of illuminated rectangular arches onto the viewport. Their
// spacing stays constant in world space as the camera travels along the track.
export default function Tunnel() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current!;
    const routes = surface.closest<HTMLElement>('.routes')!;
    const ctx = surface.getContext('2d');
    if (!ctx) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = false;
    let clock = 0;
    let previous = 0;
    function draw(now: number) {
      frame = 0;
      if (!visible || !ctx || routes.scrollTop >= routes.clientHeight) return;
      const w = surface.clientWidth,
        h = surface.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.5);
      const width = Math.round(w * ratio),
        height = Math.round(h * ratio);
      if (surface.width !== width || surface.height !== height) {
        surface.width = width;
        surface.height = height;
      }
      if (!still.matches) clock += Math.min(50, now - previous) * 0.00058;
      previous = now;
      const scroll = still.matches ? 0 : routes.scrollTop / h;
      const travel = clock + 8 * scroll;
      const x = w * (0.5 + 0.035 * Math.sin(travel * 0.65));
      const y = h * (0.5 + 0.024 * Math.sin(travel * 0.95));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.fillStyle = '#030309';
      ctx.fillRect(0, 0, w, h);
      ctx.translate(x, y);
      ctx.rotate(0.034 * Math.sin(travel * 0.72));
      // Perspective seams and narrow reflections on the floor.
      for (let i = -12; i <= 12; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo((i * w) / 12, h);
        ctx.strokeStyle = i % 3 ? '#251020' : '#43202b';
        ctx.stroke();
      }
      for (let i = 25; i >= 0; i--) {
        const z = i + 1 - (travel % 1);
        if (z < 0.9) continue;
        const a = (w * 1.48) / z,
          b = (h * 1.15) / z;
        const cool = (i + Math.floor(travel)) % 5 === 0;
        const light = cool ? '#299aff' : '#ff1907';
        ctx.globalAlpha = Math.pow(1 - z / 27, 1.55);
        ctx.strokeStyle = light;
        // Layer thin strips instead of blurring full-screen textures.
        const strength = ctx.globalAlpha;
        for (const spread of [14, 7, 3, 1]) {
          ctx.globalAlpha = strength / (spread * 1.3);
          ctx.lineWidth = spread * Math.max(1, 11 / z);
          ctx.strokeRect(-a, -b, a * 2, b * 2);
        }
        ctx.globalAlpha = strength;
        ctx.strokeStyle = cool ? '#bceeff' : '#ffb593';
        ctx.lineWidth = Math.max(0.5, 3 / z);
        ctx.strokeRect(-a, -b, a * 2, b * 2);
        ctx.globalAlpha *= 0.19;
        ctx.fillStyle = light;
        ctx.fillRect(-a, b, 2 * a, 18 / z);
      }
      ctx.globalAlpha = 1;
      if (!still.matches) frame = requestAnimationFrame(draw);
    }
    const refresh = () => {
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        refresh();
      },
      { root: routes },
    );
    observer.observe(surface);
    const resume = () => {
      if (!frame && routes.scrollTop < routes.clientHeight) refresh();
    };
    routes.addEventListener('scroll', resume);
    still.addEventListener('change', refresh);
    window.addEventListener('resize', refresh);
    return () => {
      observer.disconnect();
      routes.removeEventListener('scroll', resume);
      cancelAnimationFrame(frame);
      still.removeEventListener('change', refresh);
      window.removeEventListener('resize', refresh);
    };
  }, []);
  return <canvas ref={canvas} className="led" aria-hidden="true" />;
}
