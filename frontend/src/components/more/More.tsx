'use client';
import { useEffect, useRef, useState } from 'react';
import { AIRPORTS, BOARDS, JOURNEY, PILLARS, PROCESS, STATS } from './data';
import Contact from './Contact';

declare global {
  interface Window {
    __txEnterMore?: () => void;
    __txAdArt?: (i: number) => string | null;
  }
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** how far a tall "pinned" section has been scrolled through: 0 at its top, 1 at its end */
const progressOf = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - innerHeight));
};

/** one of the engine's generated billboard ads, or a typographic stand-in without WebGL */
function Ad({ src, brand, tag }: { src: string | null | undefined; brand: string; tag: string }) {
  if (src) return <img className="txm-adimg" src={src} alt={`${brand} billboard: ${tag}`} width={1024} height={512} />;
  return (
    <div className="txm-adfb" role="img" aria-label={`${brand} billboard: ${tag}`}>
      <b>{brand}</b>
      <span>{tag}</span>
    </div>
  );
}

/**
 * The sections after the 3D flight. The engine calls window.__txEnterMore when the visitor scrolls past
 * the last work slide; html.txmore then hides the 3D stage (which stops rendering) and lets this page
 * scroll normally. Scrolling up past the top, or "Back to the city", returns to the 3D part.
 */
export default function More() {
  const [on, setOn] = useState(false);
  const [art, setArt] = useState<(string | null)[]>([]);
  const boardsRef = useRef<HTMLElement>(null);
  const journeyRef = useRef<HTMLElement>(null);

  // entering and leaving
  useEffect(() => {
    const html = document.documentElement;
    const isOn = () => html.classList.contains('txmore');
    let enteredAt = 0;
    let blockUntil = 0;
    const enter = () => {
      if (isOn()) return;
      html.classList.add('txmore');
      window.scrollTo(0, 0);
      enteredAt = performance.now();
      setOn(true);
      const get = window.__txAdArt;
      if (get) setArt(Array.from({ length: 9 }, (_, i) => get(i)));
      requestAnimationFrame(() => document.getElementById('txm-start')?.focus({ preventScroll: true }));
    };
    const exit = () => {
      if (!isOn()) return;
      html.classList.remove('txmore');
      blockUntil = performance.now() + 900; // let the wheel's momentum die before the 3D part takes input
      setOn(false);
    };
    window.__txEnterMore = enter;
    (window as any).__txExitMore = exit;

    const atTop = () => window.scrollY <= 0 && performance.now() - enteredAt > 900;
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      if (performance.now() < blockUntil) { e.stopImmediatePropagation(); e.preventDefault(); return; }
      if (!isOn()) return;
      if (atTop() && e.deltaY < 0) {
        acc += e.deltaY;
        if (acc < -120) { acc = 0; e.stopImmediatePropagation(); exit(); }
      } else acc = 0;
    };
    const onKey = (e: KeyboardEvent) => {
      if (isOn() && atTop() && (e.key === 'ArrowUp' || e.key === 'PageUp')) { e.stopImmediatePropagation(); e.preventDefault(); exit(); }
    };
    let ty: number | null = null;
    const onTouchStart = (e: TouchEvent) => { ty = isOn() && atTop() ? e.touches[0].clientY : null; };
    const onTouchEnd = (e: TouchEvent) => {
      if (ty != null && e.changedTouches[0].clientY - ty > 90) exit();
      ty = null;
    };
    addEventListener('wheel', onWheel, { passive: false });
    addEventListener('keydown', onKey);
    addEventListener('touchstart', onTouchStart, { passive: true });
    addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      removeEventListener('wheel', onWheel);
      removeEventListener('keydown', onKey);
      removeEventListener('touchstart', onTouchStart);
      removeEventListener('touchend', onTouchEnd);
      delete window.__txEnterMore;
    };
  }, []);

  // scroll-driven parts, only while the sections are showing
  useEffect(() => {
    if (!on) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('in')),
      { rootMargin: '0px 0px -12% 0px' },
    );
    document.querySelectorAll('#txmore [data-rv]').forEach((el) => io.observe(el));

    const boards = boardsRef.current!;
    const bCards = [...boards.querySelectorAll<HTMLElement>('.txm-board')];
    const bText = [...boards.querySelectorAll<HTMLElement>('.txm-btext')];
    const bDots = [...boards.querySelectorAll<HTMLElement>('.txm-dots i')];

    const jr = journeyRef.current!;
    const jStage = jr.querySelector<HTMLElement>('.txm-jstage')!;
    const jNames = [...jr.querySelectorAll<HTMLElement>('.txm-names li')];
    const jFaces = [...jr.querySelectorAll<HTMLElement>('.txm-face')];
    const flyer = jr.querySelector<HTMLElement>('.txm-flyer')!;
    const portal = jr.querySelector<HTMLElement>('.txm-portal')!;
    const year = jr.querySelector<HTMLElement>('.txm-year')!;
    const deal = jr.querySelector<HTMLElement>('.txm-deal')!;
    const N = JOURNEY.length;

    let raf = 0;
    const frame = () => {
      raf = 0;
      // billboard types: boards slide in from the right, one per screen of scrolling
      const bp = progressOf(boards) * (bCards.length - 1);
      const bi = Math.round(bp);
      bCards.forEach((el, i) => {
        const d = i - bp;
        const a = Math.min(1, Math.abs(d));
        el.style.transform = reduce ? '' : `translate3d(${d * 62}%,0,0) scale(${1 - 0.12 * a})`;
        el.style.opacity = String(clamp(1 - Math.abs(d) * 0.9));
        el.style.zIndex = String(10 - Math.round(Math.abs(d) * 2));
      });
      bText.forEach((el, i) => el.classList.toggle('on', i === bi));
      bDots.forEach((el, i) => el.classList.toggle('on', i === bi));

      // the journey: a brand name leaves the list, passes through the X and lands on the billboard
      const t = progressOf(jr) * N;
      const i = Math.min(N - 1, Math.floor(t));
      const f = t >= N ? 1 : t - i;
      jNames.forEach((el, k) => {
        el.classList.toggle('done', k < i || (k === i && f > 0.5));
        el.classList.toggle('now', k === i);
      });
      const from = jNames[i].getBoundingClientRect();
      const to = portal.getBoundingClientRect();
      const go = reduce ? (f > 0.5 ? 1 : 0) : smooth(0.05, 0.5, f);
      const dx = (to.left + to.width / 2 - (from.left + from.width / 2)) * go;
      const dy = (to.top + to.height / 2 - (from.top + from.height / 2)) * go;
      const st = jStage.getBoundingClientRect();
      flyer.textContent = JOURNEY[i].brand;
      flyer.style.left = `${from.left + from.width / 2 - st.left}px`;
      flyer.style.top = `${from.top + from.height / 2 - st.top}px`;
      flyer.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${1 - 0.75 * go})`;
      flyer.style.opacity = String(f < 0.02 || f > 0.52 ? 0 : 1 - smooth(0.4, 0.52, f));
      portal.style.setProperty('--glow', String(1 - Math.abs(f - 0.5) * 2.2));
      const reveal = reduce ? (f > 0.5 ? 1 : 0) : smooth(0.5, 0.85, f);
      jFaces.forEach((el, k) => {
        // the current ad wipes in from the portal side; the previous one stays underneath until covered
        const show = k < i || (k === i && reveal > 0);
        el.style.visibility = show && k >= i - 1 ? 'visible' : 'hidden';
        el.style.clipPath = k === i ? `inset(0 ${(1 - reveal) * 100}% 0 0)` : 'none';
        el.style.zIndex = String(k);
      });
      const shown = reveal > 0.5 ? i : i - 1;
      year.textContent = JOURNEY[Math.max(0, shown)].year;
      deal.textContent = shown >= 0 ? `${JOURNEY[shown].brand} · ${JOURNEY[shown].deal}` : 'Every partnership starts with a name.';
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    frame();
    return () => {
      io.disconnect();
      removeEventListener('scroll', ask);
      removeEventListener('resize', ask);
      cancelAnimationFrame(raf);
    };
  }, [on]);

  const back = () => (window as any).__txExitMore?.();

  return (
    <div id="txmore" aria-hidden={!on} inert={!on}>
      <header className="txm-bar">
        <span className="txm-mark"><i aria-hidden="true" />TRIGGER X</span>
        <button type="button" className="txm-back" onClick={back} aria-label="Back to the city">
          <span aria-hidden="true">↑</span> BACK<span className="lg" aria-hidden="true"> TO THE CITY</span>
        </button>
      </header>

      {/* ---------- 1. prime locations ---------- */}
      <section className="txm-sec txm-dark txm-prime" aria-labelledby="txm-start">
        <p className="txm-kicker" data-rv><i>/</i> PRIME LOCATIONS</p>
        <h2 id="txm-start" tabIndex={-1} className="txm-h" data-rv>
          WHERE THE CITY <em>LOOKS.</em>
        </h2>
        <p className="txm-lede" data-rv>
          Top-tier faces on the corridors Dhaka cannot avoid, run by a team that treats every brand as its only client.
        </p>
        <ul className="txm-stats">
          {STATS.map((s) => (
            <li key={s.l} data-rv>
              <b>{s.n}</b>
              <span>{s.l}</span>
            </li>
          ))}
        </ul>
        <div className="txm-pillars">
          {PILLARS.map((p) => (
            <article key={p.k} data-rv>
              <b>{p.k}</b>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </article>
          ))}
        </div>
        <ol className="txm-process" aria-label="How we work with clients">
          {PROCESS.map((p) => (
            <li key={p.k} data-rv>
              <b>{p.k}</b>
              <span className="t">{p.t}</span>
              <span className="d">{p.d}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- 2. airports ---------- */}
      <section className="txm-sec txm-dark txm-air" aria-labelledby="txm-air-h">
        <p className="txm-kicker" data-rv><i>/</i> EXCLUSIVE · INTERNATIONAL AIRPORTS</p>
        <h2 id="txm-air-h" className="txm-h" data-rv>
          FIRST THING THEY SEE. <em>LAST THING THEY REMEMBER.</em>
        </h2>
        {AIRPORTS.map((a, k) => (
          <article key={a.code} className={`txm-airport${k % 2 ? ' flip' : ''}`} data-rv>
            <figure className="txm-photo">
              {a.photo ? (
                <img src={a.photo} alt={`Trigger X billboard at ${a.name}`} width={1600} height={1000} loading="lazy" />
              ) : (
                <div className="txm-ph" role="img" aria-label={`Photo placeholder for ${a.name}`}>
                  <span>PHOTO COMING · {a.code}</span>
                </div>
              )}
            </figure>
            <div className="txm-adet">
              <b className="code">{a.code}</b>
              <h3>{a.name}</h3>
              <p className="city">{a.city}, BANGLADESH</p>
              <dl>
                {a.details.map((d) => (
                  <div key={d.l}>
                    <dt>{d.l}</dt>
                    <dd>{d.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        ))}
      </section>

      {/* ---------- 3. billboard types (light) ---------- */}
      <section ref={boardsRef} className="txm-pin txm-light" style={{ height: `${BOARDS.length * 100}vh` }} aria-labelledby="txm-types-h">
        <div className="txm-sticky txm-bstage">
          <div className="txm-bhead">
            <p className="txm-kicker"><i>/</i> FORMATS</p>
            <h2 id="txm-types-h" className="txm-h">ONE CITY. <em>FOUR WAYS</em> TO OWN IT.</h2>
          </div>
          <div className="txm-boards">
            {BOARDS.map((b) => (
              <div key={b.type} className="txm-board">
                <div className="txm-panel"><Ad src={art[b.ad]} brand={b.brand} tag={b.type} /></div>
                <div className="txm-legs" aria-hidden="true"><i /><i /></div>
              </div>
            ))}
          </div>
          <div className="txm-btexts">
            {BOARDS.map((b, i) => (
              <article key={b.type} className="txm-btext">
                <b className="n">{String(i + 1).padStart(2, '0')}</b>
                <div>
                  <h3>{b.type}</h3>
                  <p className="brand">{b.brand} · {b.where.toUpperCase()}</p>
                  <p className="d">{b.d}</p>
                  <dl>
                    <div><dt>SIZE</dt><dd>{b.size}</dd></div>
                    <div><dt>DAILY REACH</dt><dd>{b.reach}</dd></div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
          <div className="txm-dots" aria-hidden="true">{BOARDS.map((b) => <i key={b.type} />)}</div>
        </div>
      </section>

      {/* ---------- 4. the journey ---------- */}
      <section ref={journeyRef} className="txm-pin txm-dark" style={{ height: `${JOURNEY.length * 70 + 60}vh` }} aria-labelledby="txm-j-h">
        <div className="txm-sticky txm-jstage">
          <div className="txm-jhead">
            <p className="txm-kicker"><i>/</i> THE JOURNEY</p>
            <h2 id="txm-j-h" className="txm-h">BRANDS IN. <em>BILLBOARDS OUT.</em></h2>
          </div>
          <ol className="txm-names" aria-label="Brands we have worked with">
            {JOURNEY.map((j) => (
              <li key={j.brand}><span className="y">{j.year}</span>{j.brand}</li>
            ))}
          </ol>
          <div className="txm-portal" aria-hidden="true">
            <svg viewBox="0 0 100 100"><path d="M10 6h22l18 26 18-26h22L61 50l29 44H68L50 68 32 94H10l29-44z" /></svg>
          </div>
          <div className="txm-jboard">
            <div className="txm-year" aria-live="polite">{JOURNEY[0].year}</div>
            <div className="txm-panel txm-faces">
              {JOURNEY.map((j, k) => (
                <div key={j.brand} className="txm-face">
                  <Ad src={art[j.ad]} brand={j.brand} tag={j.tag} />
                </div>
              ))}
            </div>
            <div className="txm-legs" aria-hidden="true"><i /><i /></div>
            <p className="txm-deal" />
          </div>
          <span className="txm-flyer" aria-hidden="true" />
        </div>
      </section>

      {/* ---------- 5. contact ---------- */}
      <Contact />

      <footer className="txm-foot">
        <span>© TRIGGER X · DHAKA, BANGLADESH</span>
        <span>CONCEPT PREVIEW · PLACEHOLDER CONTENT</span>
      </footer>
    </div>
  );
}
