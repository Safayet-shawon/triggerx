/**
 * Content for the scrolling sections after the 3D flight (components/more).
 * Everything here is PLACEHOLDER copy and figures, like the rest of the concept preview:
 * replace it with the real numbers, airports, photos and clients.
 *
 * `ad` is the index of a billboard ad the 3D engine generates (0 TRIGGER X, 1 NOVA, 2 RIVA, 3 KAIRO,
 * 4 AURA, 5 APEX, 6 VOLT, 7 ZENITH, 8 ORBIT). Without WebGL a typographic stand-in is shown instead.
 */

export const STATS = [
  { n: '8', l: 'PRIME SITES' },
  { n: '925K', l: 'DAILY REACH' },
  { n: '24/7', l: 'LIT & MONITORED' },
];

export const PILLARS = [
  { k: '01', t: 'VISIBILITY', d: 'Every face is chosen for its sightline: long approaches, slow junctions and flyovers where the eye has time to land.' },
  { k: '02', t: 'PLACEMENT', d: 'Gulshan to Karwan Bazar, the corridors where decision makers, shoppers and commuters pass every single day.' },
  { k: '03', t: 'PARTNERSHIP', d: 'One account team from brief to takedown: site planning, production, installation and proof of posting.' },
];

export const PROCESS = [
  { k: '01', t: 'BRIEF', d: 'Audience, budget and timing' },
  { k: '02', t: 'SITE PLAN', d: 'Faces matched to your route' },
  { k: '03', t: 'PRODUCTION', d: 'Print, LED content, install' },
  { k: '04', t: 'PROOF & REPORT', d: 'Photos, uptime, reach' },
];

export type Airport = {
  code: string;
  name: string;
  city: string;
  /** a real photo in /public, e.g. '/airports/dac.jpg'; null shows the placeholder frame */
  photo: string | null;
  details: { l: string; v: string }[];
};

export const AIRPORTS: Airport[] = [
  {
    code: 'DAC', name: 'Hazrat Shahjalal International Airport', city: 'DHAKA', photo: null,
    details: [{ l: 'PLACEMENT', v: 'Departures hall' }, { l: 'FORMAT', v: 'Backlit lightbox' }, { l: 'FACES', v: '12' }, { l: 'RIGHTS', v: 'Exclusive' }],
  },
  {
    code: 'CGP', name: 'Shah Amanat International Airport', city: 'CHATTOGRAM', photo: null,
    details: [{ l: 'PLACEMENT', v: 'Arrivals, baggage claim' }, { l: 'FORMAT', v: 'Digital LED wall' }, { l: 'FACES', v: '6' }, { l: 'RIGHTS', v: 'Exclusive' }],
  },
  {
    code: 'ZYL', name: 'Osmani International Airport', city: 'SYLHET', photo: null,
    details: [{ l: 'PLACEMENT', v: 'Terminal approach road' }, { l: 'FORMAT', v: 'Unipole' }, { l: 'FACES', v: '4' }, { l: 'RIGHTS', v: 'Exclusive' }],
  },
];

export const BOARDS = [
  { type: '3D CURVED LED', ad: 1, brand: 'NOVA', where: 'Gulshan-1 Circle', size: '80 × 40 ft', reach: '~120K / day',
    d: 'A wrap-around screen that turns a junction into a stage. Built for launches that need to be talked about.' },
  { type: 'OVERHEAD GANTRY', ad: 2, brand: 'RIVA', where: 'Banani Road 11', size: '92 × 28 ft', reach: '~95K / day',
    d: 'Spans the whole road, straight ahead of every driver. Nothing competes with it in the frame.' },
  { type: 'V-SHAPE UNIPOLE', ad: 5, brand: 'APEX', where: 'Tejgaon Link Road', size: '72 × 38 ft', reach: '~110K / day',
    d: 'Two faces on one pole, one for each direction of traffic. Double the audience from a single site.' },
  { type: 'ROOFTOP', ad: 6, brand: 'VOLT', where: 'Farmgate', size: '80 × 36 ft', reach: '~150K / day',
    d: 'High above the busiest crossing in the city, readable from three roads and the metro line.' },
];

export const JOURNEY = [
  { year: '2016', brand: 'NOVA', ad: 1, tag: 'SEE THE NIGHT', deal: 'First LED face in Gulshan' },
  { year: '2017', brand: 'RIVA', ad: 2, tag: 'FRESH EVERY SIP', deal: 'Summer campaign, 6 sites' },
  { year: '2018', brand: 'KAIRO', ad: 3, tag: 'FEEL EVERY BEAT', deal: 'Launch across Banani' },
  { year: '2019', brand: 'AURA', ad: 4, tag: 'THE NEW FRAGRANCE', deal: 'Airport exclusive, Dhaka' },
  { year: '2021', brand: 'APEX', ad: 5, tag: 'DRIVE THE CITY', deal: 'Gantry network, 3 years' },
  { year: '2022', brand: 'VOLT', ad: 6, tag: 'POWER ALL NIGHT', deal: 'Rooftop, Farmgate' },
  { year: '2024', brand: 'ZENITH', ad: 7, tag: 'TIME, PERFECTED', deal: 'Three airports, one brand' },
  { year: '2025', brand: 'ORBIT', ad: 8, tag: 'BEYOND LIMITS', deal: "Asia's largest billboard" },
];
