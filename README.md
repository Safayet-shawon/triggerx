# TRIGGER X — billboard concept site

A dusk-to-night film introduces the Dhaka billboard and airport portfolio. The four scenes are illustrative reconstructions inspired by aerial references. They do not document actual placements.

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
- The home film uses native muted video. The red X in `frontend/public/intro/` hands over to the opening frame through a same-origin message. The page works without WebGL.
- The web masters in `frontend/public/film/` run for 24 seconds at 30 fps. Both include the physical LED artwork. For new screen art replace both encodes and update the poster.
- Edit the titles, labels, timing and supporting copy in `frontend/src/engine/film.ts`. The overlay, accessible transcript and playback controls share this timeline. The four shots begin at 0, 7, 12 and 18 seconds.
- Preview at `/?nointro`, pause on the first title at `/?poster`, or jump to the separate interactive billboard catalogue at `/?work`. Explore and scroll open the network. The film pauses while the portfolio is open.
- Backend contact enquiries are appended to `backend/data/enquiries.jsonl`; swap in a DB or email service when needed.
