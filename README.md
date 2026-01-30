# Media Downloader

Download photos and videos from public Instagram posts. Paste a URL, preview all media, select items, and download them as individual files or a zip bundle.

## Project Structure

**Backend** (`backend/`) — Python FastAPI + instaloader

- `app/main.py` — FastAPI app with CORS configured for localhost:3000
- `app/schemas.py` — Pydantic models for requests/responses
- `app/utils.py` — URL parser to extract Instagram shortcodes
- `app/services/instagram.py` — instaloader wrapper with in-memory cache, runs sync code in thread pool
- `app/routers/media.py` — Three endpoints:
  - `POST /api/media/fetch` — Scrape post metadata and media list
  - `GET /api/media/preview/{shortcode}/{index}` — Proxy preview images from Instagram CDN
  - `POST /api/media/download` — Download selected media (single file or zip bundle)

**Frontend** (`frontend/`) — Next.js + TypeScript + Tailwind CSS

- `src/types/index.ts` — TypeScript interfaces matching backend schemas
- `src/lib/api.ts` — API client with fetch, preview URL builder, and download trigger
- `src/components/url-input.tsx` — Input field + fetch button with loading spinner
- `src/components/media-card.tsx` — Clickable card with checkbox overlay and video play icon
- `src/components/media-grid.tsx` — Grid layout with select all/deselect all toggle
- `src/components/download-bar.tsx` — Sticky bottom bar with download button
- `src/components/error-message.tsx` — Dismissible red error banner
- `src/app/page.tsx` — Main page orchestrating all state and components

## How to Run

### Backend

```bash
cd backend
uv run uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:3000 and paste a public Instagram post or reel URL.
