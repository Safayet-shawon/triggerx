# TRIGGER X — billboard concept site

Scroll-driven 3D drone flight over a night-time Dhaka (Gulshan → Banani → Mohakhali → Tejgaon → Farmgate → Karwan Bazar), built from the real street layout.

```
frontend/   Next.js 16 (App Router) + three.js — the website
backend/    NestJS 11 — REST API (/api/works, /api/contact, /api/health)
```

## Run

```bash
# frontend
cd frontend && npm install && npm run dev      # http://localhost:3000

# backend (optional, separate process)
cd backend && cp .env.example .env && npm install && npm run dev   # http://localhost:4000/api
```

Production: `npm run build && npm start` in each folder.

## Notes
- `frontend/src/engine/engine.js` is the 3D scene (lazy-loaded chunk, three.js tree-shaken and minified by Next).
- `frontend/src/engine/boot.ts` matches the intro iframe to the LED screen in `junction.js` and starts the city flight once its first frame is ready. Browsers without WebGL 2 use `fallback.js`.
- Update the opening billboard in `frontend/src/engine/opening-copy.ts`. Check the three lines on both a phone and a desktop.
- Preview the billboard directly at `/?nointro` or jump to the street flight at `/?flight`.
- Phones / low-power devices automatically get a lighter render (DPR 1, no wet-road reflection).
- Backend contact enquiries are appended to `backend/data/enquiries.jsonl`; swap in a DB or email service when needed.
