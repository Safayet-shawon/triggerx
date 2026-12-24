// The opening and the long city route have independent cameras. Build the
// route behind the junction and let the first finished street frame take over.
export function bootWhenIntroDone() {
  const w = window as any;
  const params = new URLSearchParams(location.search);
  const intro = document.getElementById('txintro') as HTMLIFrameElement | null;
  const root = document.documentElement;
  const skip = params.has('nointro') || params.has('poster');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cancelled = false;
  let introEnded = skip || !intro;
  let raf = 0;
  let dispose = () => {};
  let startCity!: () => void;
  w.__txGate = new Promise<void>((resolve) => {
    startCity = resolve;
  });

  function receive(e: MessageEvent) {
    if (e.source === intro?.contentWindow && e.data?.tx === 'billboard') introEnded = true;
  }
  window.addEventListener('message', receive);
  const timeout = setTimeout(() => {
    introEnded = true;
  }, 16000);
  const paused = () => document.hidden || document.querySelector('#network[open]');
  function removeIntro() {
    intro?.remove();
    root.classList.remove('txi');
  }
  if (skip) removeIntro();

  async function run() {
    await import('./fallback');
    if (cancelled) return;
    if (!w.__txGL) {
      const fallback = () => {
        if (!introEnded || paused()) raf = requestAnimationFrame(fallback);
        else w.__txFallback('no-webgl');
      };
      fallback();
      return;
    }
    const city = import('./engine');
    city.catch(() => {
      removeIntro();
      w.__txFallback('city-load');
    });
    if (params.has('poster') || reduced || params.has('flight')) {
      removeIntro();
      startCity();
      return;
    }
    const { createJunction } = await import('./junction');
    const shot = await createJunction();
    if (cancelled) {
      shot.dispose();
      return;
    }
    dispose = shot.dispose;
    document.body.appendChild(shot.canvas);
    shot.render(0);
    let previous = 0,
      time = 0;
    let requested = false;
    let slowFrames = 0;
    const tick = (now: number) => {
      if (cancelled || w.__txFbOn) {
        dispose();
        return;
      }
      if (!introEnded || paused()) {
        previous = 0;
        raf = requestAnimationFrame(tick);
        return;
      }
      if (intro?.isConnected) {
        intro.style.transition = 'opacity 520ms ease-in-out';
        intro.style.opacity = '0';
        intro.style.pointerEvents = 'none';
        if (time > 0.55) removeIntro();
      }
      if (previous) {
        const delta = now - previous;
        slowFrames = delta > 95 ? slowFrames + 1 : 0;
        if (slowFrames === 4) shot.lowerResolution();
        time += Math.min(delta / 1000, 0.25);
      }
      previous = now;
      if (time > 2.4 && !requested) {
        requested = true;
        startCity();
      }
      // Hold the wide view if a slow device is still compiling shaders.
      if (!w.ready) time = Math.min(time, 8);
      shot.render(Math.max(0, time - 0.55));
      if (time >= 11.45 && w.__fly) w.__fly();
      if (time >= 11.8 && w.__cityPainted) {
        shot.canvas.classList.add('depart');
        setTimeout(dispose, 720);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  run().catch(() => {
    if (!cancelled) {
      dispose();
      removeIntro();
      startCity();
    }
  });
  return () => {
    cancelled = true;
    window.removeEventListener('message', receive);
    clearTimeout(timeout);
    cancelAnimationFrame(raf);
    dispose();
  };
}
