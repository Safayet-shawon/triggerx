'use client';

import { useEffect, useRef, useState } from 'react';
import { duration, paintTitles, sceneAt, shots } from '@/engine/film';
import { MARKUP } from '@/engine/markup';
import './film.css';

function explore() {
  window.dispatchEvent(new Event('tx-network'));
}

// Keep the interactive billboard catalogue available on demand. The home film
// does not import Three.js, allocate a WebGL context or depend on its speed.
function Work() {
  useEffect(() => {
    async function load() {
      const { hasWebGL, showFallback } = await import('@/engine/fallback');
      if (!hasWebGL) return showFallback('no-webgl');
      try {
        await import('@/engine/engine');
      } catch {
        showFallback('city-load');
      }
    }
    load();
  }, []);
  return (
    <>
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: MARKUP }} />
      <a className="returnFilm" href="/?nointro">
        ← Film
      </a>
    </>
  );
}

export default function Stage() {
  const [mode, setMode] = useState<'intro' | 'film' | 'work' | null>(null);
  useEffect(() => {
    document.documentElement.classList.remove('txi');
    const query = new URLSearchParams(location.search);
    if (query.has('work') || query.has('fallback')) setMode('work');
    else if (
      location.hash ||
      query.has('nointro') ||
      query.has('flight') ||
      query.has('poster') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      setMode('film');
    else setMode('intro');
  }, []);
  if (!mode) return null;
  if (mode === 'work') return <Work />;
  return <Film intro={mode === 'intro'} />;
}

function Film({ intro }: { intro: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [source] = useState(() =>
    matchMedia('(max-width: 760px)').matches ? '/film/mobile.mp4' : '/film/dhaka.mp4',
  );
  const card = useRef<HTMLIFrameElement>(null);
  const titles = useRef<HTMLCanvasElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [introVisible, setIntroVisible] = useState(intro);
  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [showTools, setShowTools] = useState(!intro);
  const [scene, setScene] = useState(0);

  useEffect(() => {
    const film = video.current!;
    const panel = document.querySelector<HTMLDialogElement>('#network')!;
    const canvas = titles.current!;
    const ctx = canvas.getContext('2d')!;
    let active = true,
      started = false,
      frame = 0;
    let wantsPlay =
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !new URLSearchParams(location.search).has('poster');
    let last = -1;
    let painted = -1;
    function draw() {
      if (!active) return;
      const time = film.error ? 4 : film.currentTime;
      if (time === painted && !film.paused) return;
      painted = time;
      const i = sceneAt(time);
      if (last !== i) {
        setScene(i);
        last = i;
      }
      // Keep the screen in the portrait crop, then follow the centre of the road.
      const focus = [88 + Math.min(10, Math.max(0, time - 5.75) ** 2 * 9), 51, 24, 50][i];
      film.style.objectPosition = focus + '% center';
      paintTitles(ctx, canvas.width, canvas.height, time);
      rail.current?.querySelectorAll<HTMLElement>('i').forEach((bar, n) => {
        const start = shots[n].at,
          stop = shots[n + 1]?.at ?? duration;
        bar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, (time - start) / (stop - start))) + ')';
      });
      setShowTools(time > 1.85 || (started && film.paused));
    }
    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio);
      painted = -1;
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      draw();
    }
    function loop() {
      draw();
      if (!film.paused) frame = requestAnimationFrame(loop);
    }
    function play() {
      cancelAnimationFrame(frame);
      loop();
    }
    function sync() {
      if (!started) return;
      if (panel.open || document.hidden) {
        if (!film.paused) {
          wantsPlay = true;
          film.pause();
        }
      } else if (wantsPlay && !film.ended) {
        film.play().catch(() => {
          if (active) setShowTools(true);
        });
      }
    }
    function start() {
      if (started) return;
      started = true;
      setIntroVisible(false);
      if (!wantsPlay) film.currentTime = 4.6;
      sync();
      draw();
    }
    function receive(e: MessageEvent) {
      if (
        e.origin === location.origin &&
        e.source === card.current?.contentWindow &&
        e.data?.tx === 'billboard'
      )
        start();
    }
    const observe = new MutationObserver(sync);
    observe.observe(panel, { attributes: true, attributeFilter: ['open'] });
    const timeout = setTimeout(start, 16000);
    function wheel(e: WheelEvent) {
      if (started && !panel.open && !e.ctrlKey && e.deltaY > 16) explore();
    }
    function paused() {
      if (!panel.open && !document.hidden) wantsPlay = false;
      draw();
    }
    function playing() {
      wantsPlay = true;
      painted = -1;
      play();
    }
    window.addEventListener('resize', resize);
    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('message', receive);
    document.addEventListener('visibilitychange', sync);
    film.addEventListener('play', playing);
    film.addEventListener('pause', paused);
    film.addEventListener('seeked', draw);
    film.addEventListener('error', draw);
    resize();
    document.fonts.load('800 96px Archivo').then(() => {
      painted = -1;
      draw();
    });
    if (!intro) start();
    return () => {
      active = false;
      observe.disconnect();
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('message', receive);
      document.removeEventListener('visibilitychange', sync);
      film.removeEventListener('play', playing);
      film.removeEventListener('pause', paused);
      film.removeEventListener('seeked', draw);
      film.removeEventListener('error', draw);
    };
  }, [intro]);

  function toggle() {
    const film = video.current!;
    if (film.paused) film.play().catch(() => setRunning(false));
    else film.pause();
  }
  const touchY = useRef(0);
  return (
    <main
      className="reel"
      aria-label="Trigger X in Dhaka"
      onTouchStart={(e) => (touchY.current = e.touches[0].clientY)}
      onTouchEnd={(e) => {
        if (!introVisible && touchY.current - e.changedTouches[0].clientY > 55) explore();
      }}
    >
      <video
        ref={video}
        src={source}
        muted
        playsInline
        preload="auto"
        poster="/film/dusk.webp"
        aria-label="Dhaka from sunset to night"
        aria-describedby="filmCopy"
        onPlay={() => {
          setRunning(true);
          setEnded(false);
        }}
        onPause={() => setRunning(false)}
        onEnded={() => setEnded(true)}
        onError={() => setFailed(true)}
      />
      <canvas ref={titles} aria-hidden="true" />
      <div id="filmCopy" className="filmTranscript">
        <h1>Outdoor advertising in Bangladesh</h1>
        {shots.map((s) => (
          <p key={s.at}>
            {s.label}. {s.title}. {s.copy}
          </p>
        ))}
      </div>
      <div className="reelTools" inert={introVisible} data-show={showTools || failed}>
        <header>
          <a className="filmLogo" href="/">
            TRIGGER X
          </a>
          <a href="/?work">Work</a>
          <button id="airbtn" onClick={explore}>
            Explore{' '}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M3 13 13 3M3 3h10v10" />
            </svg>
          </button>
        </header>
        <footer>
          {!failed && (
            <>
              <button
                className="playFilm"
                aria-label={ended ? 'Replay film' : running ? 'Pause film' : 'Play film'}
                onClick={toggle}
              >
                <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
                  {ended ? (
                    <path fill="none" stroke="currentColor" strokeWidth="2" d="M4 4v6h6M4 10a8 8 0 1 1 0 5" />
                  ) : (
                    <path d={running ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 3l14 9-14 9z'} />
                  )}
                </svg>
              </button>
              <div className="frames" ref={rail} role="group" aria-label="Film scenes">
                {shots.map((s, i) => (
                  <button
                    key={s.at}
                    title={s.label}
                    aria-label={'Play ' + s.label}
                    aria-current={scene === i ? 'step' : undefined}
                    onClick={() => {
                      const el = video.current!;
                      el.currentTime = s.at;
                      el.play().catch(() => setRunning(false));
                    }}
                  >
                    <i />
                  </button>
                ))}
              </div>
            </>
          )}
          <button className="enterNetwork" onClick={explore}>
            Our network <span>↓</span>
          </button>
        </footer>
      </div>
      {intro && (
        <iframe
          ref={card}
          id="txintro"
          title="Trigger X intro"
          src="/intro/index.html?v=dhaka"
          className={introVisible ? '' : 'leaving'}
          onTransitionEnd={() => {
            if (!introVisible && card.current) card.current.hidden = true;
          }}
        />
      )}
    </main>
  );
}
