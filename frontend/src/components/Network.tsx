'use client';

import { useEffect, useRef, useState } from 'react';

// Concept itinerary. Confirm individual sites with Trigger X before publication.
const airports = [
  ['DAC', 'Dhaka', 'Hazrat Shahjalal International Airport', 'From Gulshan to Airport Road, carry the same campaign from the city to the terminal.'],
  ['CGP', 'Chattogram', 'Shah Amanat International Airport', 'Welcome business travellers and families arriving in the port city.'],
  ['ZYL', 'Sylhet', 'Osmani International Airport', 'Speak to families coming home to the tea country of northeast Bangladesh.'],
  ['CXB', 'Cox’s Bazar', 'Cox’s Bazar Airport', 'Reach holidaymakers as they head for the coast, before they choose their first stop.'],
  ['JSR', 'Jashore', 'Jashore Airport', 'Introduce a regional campaign to passengers travelling on to Khulna and the southwest.'],
  ['RJH', 'Rajshahi', 'Shah Makhdum Airport', 'Put a local message at the gateway to the university city on the Padma.'],
  ['SPD', 'Saidpur', 'Saidpur Airport', 'Connect with travellers continuing by road to Rangpur, Dinajpur and the north.'],
];

export default function Network() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pages = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const open = () => {
      dialog.current!.showModal();
      pages.current!.scrollTop = 0;
      pages.current!.focus();
    };
    window.addEventListener('tx-network', open);
    if (location.hash === '#airports') open();
    return () => window.removeEventListener('tx-network', open);
  }, []);

  const jump = (i: number) => pages.current!.children[i].scrollIntoView({ block: 'start' });
  return (
    <dialog id="network" aria-label="Trigger X airport network" ref={dialog}>
      <header>
        <strong>TRIGGER <em>✕</em></strong>
        <span>BD &nbsp; / &nbsp; AIRPORT MEDIA</span>
        <button onClick={() => dialog.current!.close()}>Close ✕</button>
      </header>
      <div className="routes" ref={pages} tabIndex={0}
        onScroll={({currentTarget: el}) => setActive(Math.round(el.scrollTop / el.clientHeight))}>
        {airports.map(([code, city, name, copy], i) => (
          <section key={code} aria-label={name}>
            <div className="runway" style={{backgroundImage: 'url(/airports/'+code+'.webp)'}} />
            <div className="manifest">
              <small>0{i+1} / 07 &nbsp; ━━━ &nbsp; {city}</small>
              <h2>{code}<em>.</em></h2>
              <h3>{name}</h3>
              <p>{copy}</p>
            </div>
            <aside>✈ &nbsp; {city} &nbsp; / &nbsp; Concept visual</aside>
          </section>
        ))}
        <section className="profile">
          <div>
            <small>Trigger X / Outdoor advertising</small>
            <h2>Street to<br/><em>sky.</em></h2>
            <p>Trigger X designs and installs billboards in Dhaka’s busiest districts and across seven airports in Bangladesh.</p>
          </div>
          <div className="tiles">
            <article>01 / City<h3>Dhaka</h3>Gulshan, Banani, Mohakhali, Tejgaon, Farmgate and Karwan Bazar.</article>
            <article>02 / Airports<h3>07</h3>One campaign across city and terminal.</article>
            <article>03 / Production<h3>Built for the site.</h3>Plan the sightline, adapt the artwork and install the display.</article>
            <a href="https://www.triggerxbd.com" target="_blank" rel="noopener">Plan a campaign →</a>
          </div>
        </section>
      </div>
      <nav aria-label="Airport index">
        {airports.map(([code, city], i) => <button key={code} aria-label={city} aria-current={active===i} onClick={() => jump(i)}>{code}</button>)}
        <button aria-current={active===airports.length} onClick={() => jump(airports.length)}>About</button>
        <button onClick={() => jump((active+1) % (airports.length+1))}>{active===airports.length ? 'Top ↑' : 'Next ↓'}</button>
      </nav>
    </dialog>
  );
}
