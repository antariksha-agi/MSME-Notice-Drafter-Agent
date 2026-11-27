# MSME Shield — Frontend

React + Vite + TypeScript + Tailwind CSS (v4) interface for the MSME Notice Drafter API.
It submits invoice details to `POST /invoice_data` and shows the server's eligibility,
due-date, interest and draft-notice results. All calculations come from the backend.

## Requirements

- Node.js 20.19+ or 22.12+ and npm
- The FastAPI backend from the repository root, running locally

## Setup

```bash
cd frontend
npm install
cp .env.example .env.local   # optional — defaults work for local development
```

## Run locally

Terminal 1 — backend (from the repository root):

```bash
source .venv/bin/activate
uvicorn main:app --reload        # http://127.0.0.1:8000
```

Terminal 2 — frontend:

```bash
cd frontend
npm run dev                      # http://localhost:5173
```

In development the app calls `/invoice_data` on its own origin and the Vite dev server
proxies it to `VITE_DEV_PROXY_TARGET` (default `http://127.0.0.1:8000`). The backend
does not configure CORS, so the proxy is what makes local development work.

## Environment variables

| Variable | Used by | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | Browser bundle | Backend base URL, no trailing slash. Leave empty to use relative URLs (dev proxy, or same-origin hosting). |
| `VITE_DEV_PROXY_TARGET` | `vite.config.ts` | Where `npm run dev` forwards `/invoice_data`. |

If you set `VITE_API_BASE_URL` to a different origin, the backend must allow that origin via CORS.

## Scripts

- `npm run dev` — dev server with hot reload
- `npm run typecheck` — TypeScript project check
- `npm run build` — type-check and build to `dist/`
- `npm run preview` — serve the production build locally

## Structure

```
src/
  api/client.ts            fetch wrapper, error parsing, response validation, timeout
  types/invoice.ts         request/response types, business types, outcome mapping
  lib/validation.ts        form state, client-side validation, request mapping
  lib/format.ts            INR/date formatting
  lib/download.ts          .txt download helper
  hooks/useCopyToClipboard.ts
  components/              Header, Landing, InvoiceForm, Field, LoadingPanel,
                           ResultsView, StatCard, NoticePreview, Alert, Button, Spinner, Icons
  App.tsx                  view state (home → form → result) and request lifecycle
```
