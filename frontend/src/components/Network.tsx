'use client';

import Tunnel from './Tunnel';
import { useEffect, useRef, useState } from 'react';

// Concept itinerary. Confirm individual sites with Trigger X before publication.
const airports = [
  [
    'DAC',
    'Dhaka',
    'Hazrat Shahjalal International Airport',
    'From Gulshan to Airport Road, carry the same campaign from the city to the terminal.',
  ],
  [
    'CGP',
    'Chattogram',
    'Shah Amanat International Airport',
    'Welcome business travellers and families arriving in the port city.',
  ],
  [
    'ZYL',
    'Sylhet',
    'Osmani International Airport',
    'Speak to families coming home to the tea country of northeast Bangladesh.',
  ],
  [
    'CXB',
    'Cox’s Bazar',
    'Cox’s Bazar Airport',
    'Reach holidaymakers as they head for the coast, before they choose their first stop.',
  ],
  [
    'JSR',
    'Jashore',
    'Jashore Airport',
    'Introduce a regional campaign to passengers travelling on to Khulna and the southwest.',
  ],
  [
    'RJH',
    'Rajshahi',
    'Shah Makhdum Airport',
    'Put a local message at the gateway to the university city on the Padma.',
  ],
  [
    'SPD',
    'Saidpur',
    'Saidpur Airport',
    'Connect with travellers continuing by road to Rangpur, Dinajpur and the north.',
  ],
];

const chapters = ['Tunnel', 'About', 'Dhaka', 'Airports', ...airports.map(([code]) => code), 'Studio'];
const firstAirport = 4;
const last = chapters.length - 1;

export default function Network() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pages = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function jump(index: number, behavior: ScrollBehavior = 'auto') {
    const el = pages.current!;
    el.scrollTo({ top: index * el.clientHeight, behavior });
  }

  // The red punctuation leaves one headline and lands on the next.
  // Use viewport coordinates so it follows both the parallax and type motion.
  function carryMark(el: HTMLDivElement, progress: number) {
    const index = Math.floor(progress);
    const t = progress - index;
    const dot = marker.current!;
    const moving =
      index >= 2 &&
      index < last - 1 &&
      t > 0 &&
      t < 1 &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;
    dot.hidden = !moving;
    el.classList.toggle('carrying', moving);
    if (!moving) return;
    const start = el.children[index].querySelector('em')!.getBoundingClientRect();
    const end = el.children[index + 1].querySelector('em')!.getBoundingClientRect();
    const arc = Math.sin(Math.PI * t);
    const x = start.left * (1 - t) + end.left * t + arc * el.clientWidth * 0.16;
    const y = start.top * (1 - t) + end.top * t - arc * el.clientHeight * 0.12;
    const size = start.width * (1 - t) + end.width * t;
    dot.style.width = size + 'px';
    dot.style.transform =
      'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + t * 180 + 'deg) scale(' + (1 + arc) + ')';
  }

  useEffect(() => {
    const open = (index: number) => {
      dialog.current!.showModal();
      pages.current!.focus({ preventScroll: true });
      jump(index, 'instant');
      setActive(index);
    };
    const el = pages.current!;
    // Native touch scrolling and keyboard paging stay available. Group wheel
    // momentum into one chapter change so a mouse notch can cross a full panel.
    let amount = 0,
      previous = 0,
      cooldown = 0;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      const now = performance.now();
      if (now - previous > 180 || amount * event.deltaY < 0) amount = 0;
      previous = now;
      if (now < cooldown) return;
      amount += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientHeight : 1);
      if (Math.abs(amount) < 36) return;
      const next = Math.round(el.scrollTop / el.clientHeight) + Math.sign(amount);
      amount = 0;
      if (next < 0 || next > last) return;
      cooldown = now + 680;
      jump(next);
    };
    const panel = dialog.current!;
    panel.addEventListener('wheel', wheel, { passive: false });
    const enter = () => open(0);
    const route = () => {
      const index = chapters.findIndex((name) => '#' + name.toLowerCase() === location.hash.toLowerCase());
      if (index >= 0) open(index === 3 ? firstAirport : index);
    };
    window.addEventListener('tx-network', enter);
    window.addEventListener('hashchange', route);
    route();
    return () => {
      panel.removeEventListener('wheel', wheel);
      window.removeEventListener('tx-network', enter);
      window.removeEventListener('hashchange', route);
    };
  }, []);

  const gallery = active >= firstAirport && active < last;
  return (
    <dialog id="network" aria-label="Trigger X portfolio" ref={dialog}>
      <header>
        <button onClick={() => jump(0)} aria-label="Enter tunnel">
          <strong>
            TRIGGER <em>✕</em>
          </strong>
        </button>
        <span>BD &nbsp; / &nbsp; {gallery ? 'AIRPORT MEDIA' : 'OUTDOOR ADVERTISING'}</span>
        <button onClick={() => dialog.current!.close()}>Close ✕</button>
      </header>
      <div
        className="routes"
        ref={pages}
        tabIndex={0}
        onScroll={({ currentTarget: el }) => {
          const progress = el.scrollTop / el.clientHeight;
          carryMark(el, progress);
          setActive(Math.round(progress));
          el.style.setProperty('--travel', String(Math.min(1, Math.max(0, progress))));
        }}
      >
        <div className="tunnelTrack">
          <section className="passage" aria-label="LED tunnel">
            <Tunnel />
            <div className="signal">
              <small>Dhaka &nbsp; / &nbsp; Bangladesh</small>
              <h2>
                TRIGGER<em>✕</em>
              </h2>
              <p>Billboards across Dhaka and seven airports</p>
            </div>
            <button className="enter" onClick={() => jump(1)}>
              Scroll to explore ↓
            </button>
          </section>
        </div>
        <div className="profileTrack">
          <section className="profile">
            <div>
              <small>01 / About us</small>
              <h2>
                Street to <br />
                <em>sky.</em>
              </h2>
              <p>
                Trigger X is an outdoor advertising company based in Dhaka. We design and install billboards
                along the city’s main roads and across seven airports in Bangladesh.
              </p>
            </div>
            <div className="tiles">
              <button onClick={() => jump(2)}>
                City network<h3>Dhaka →</h3>From the circles of Gulshan to the markets of Karwan Bazar.
              </button>
              <button onClick={() => jump(3)}>
                Airport media<h3>07 →</h3>Follow the routes that connect Bangladesh.
              </button>
              <article>
                Our approach<h3>Start with the view.</h3>A driver has seconds to read a billboard. A passenger
                waiting at a gate has time for a story.
              </article>
              <button onClick={() => jump(last)}>Our process →</button>
            </div>
          </section>
        </div>
        <section className="capital">
          <div className="cityCopy">
            <small>02 / Prime locations</small>
            <h2>
              Dhaka<em>.</em>
            </h2>
            <p>
              At Gulshan’s busy circles, a curved LED display follows the turn. Along Mohakhali Flyover, a
              wide billboard puts a single message straight ahead.
            </p>
          </div>
          <div className="districts">
            {['Gulshan', 'Banani', 'Mohakhali', 'Tejgaon', 'Farmgate', 'Karwan Bazar'].map((name, i) => (
              <span key={name}>
                <b>0{i + 1}</b> {name}
              </span>
            ))}
          </div>
        </section>
        <section className="hub">
          <div className="hubCopy">
            <small>03 / Airport media</small>
            <h2>
              Seven <br />
              airports<em>.</em>
            </h2>
            <p>
              A launch can start on Airport Road in Dhaka and greet passengers again when they land in
              Chattogram. Pick a destination to explore the network.
            </p>
          </div>
          <div className="departures">
            {airports.map(([code, city], i) => (
              <button key={code} onClick={() => jump(firstAirport + i)}>
                <b>{code}</b>
                <span>{city}</span>
                <i>→</i>
              </button>
            ))}
          </div>
        </section>
        {airports.map(([code, city, name, copy], i) => (
          <section className="airport" key={code} aria-label={name}>
            <div className="runway" style={{ backgroundImage: 'url(/airports/' + code + '.webp)' }} />
            <div className="manifest">
              <small>
                0{i + 1} / 07 &nbsp; ━━━ &nbsp; {city}
              </small>
              <h2>
                {code}
                <em>.</em>
              </h2>
              <h3>{name}</h3>
              <p>{copy}</p>
            </div>
            <aside>✈ &nbsp; {city} &nbsp; / &nbsp; Concept visual</aside>
          </section>
        ))}
        <section className="studio">
          <div>
            <small>04 / Production</small>
            <h2>
              Behind <br />
              the <em>board.</em>
            </h2>
            <a href="https://www.triggerxbd.com" target="_blank" rel="noopener">
              Plan a campaign →
            </a>
          </div>
          <ol>
            <li>
              <h3>Choose the route</h3>
              <p>Tell us who you want to reach, where they travel and when your campaign goes live.</p>
            </li>
            <li>
              <h3>Design for distance</h3>
              <p>We adapt the headline, contrast and artwork to each screen, viewing angle and approach.</p>
            </li>
            <li>
              <h3>Install on site</h3>
              <p>
                From print to LED, we check the placement and how the finished display reads from the road.
              </p>
            </li>
          </ol>
        </section>
      </div>
      <div ref={marker} hidden aria-hidden="true" className="travelMark" />
      <nav aria-label="Portfolio chapters">
        {(gallery ? [3, 4, 5, 6, 7, 8, 9, 10] : [0, 1, 2, 3, last]).map((i) => (
          <button key={i} aria-current={active === i} onClick={() => jump(i)}>
            {gallery && i === 3 ? 'Index' : chapters[i]}
          </button>
        ))}
        <button onClick={() => jump((active + 1) % chapters.length)}>
          {active === last ? 'Top ↑' : 'Next ↓'}
        </button>
      </nav>
    </dialog>
  );
}
