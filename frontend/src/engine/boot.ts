/**
 * Starts the 3D city once the intro (iframe) has handed over — or after a safety timeout.
 * Without WebGL a plain HTML page is shown instead. The 3D code is a separate lazy chunk.
 */
export function bootWhenIntroDone(): () => void {
  let booted = false;
  let timer = 0;
  const w = window as any;
  const q = new URLSearchParams(location.search);
  const frame = document.getElementById('txintro') as HTMLIFrameElement | null;
  const t0 = Date.now();
  let winAt = 0;

  const boot = async () => {
    if (booted) return;
    booted = true;
    await import('./fallback');
    if (!w.__txGL) return w.__txFallback('no-webgl');
    await import('./engine');
  };

  // fallback.js defines __txGL synchronously on import; make sure it exists before we decide.
  import('./fallback').then(() => {
    if (!frame || q.has('nointro') || q.has('poster')) {
      frame?.remove();
      if (!q.has('poster')) document.documentElement.classList.remove('txi');
      boot();
      return;
    }
    w.__tx = {};
    const onMsg = (e: MessageEvent) => {
      if (e.source === frame.contentWindow && e.data && e.data.tx === 'state') w.__tx = e.data;
    };
    addEventListener('message', onMsg);
    timer = window.setInterval(() => {
      const s = w.__tx, age = Date.now() - t0;
      if (s.win) winAt = winAt || Date.now();
      if ((winAt && Date.now() - winAt > 1300) || age > 20000 || (!s.stage && age > 9000)) {
        clearInterval(timer);
        boot();
      }
    }, 100);
  });

  return () => clearInterval(timer);
}
