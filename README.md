# Mini SEO Report Generator (React + Tailwind v4 + FastAPI + SQLite + Playwright + OpenAI)

A full‑stack tool that analyzes a webpage URL, extracts on‑page SEO metadata, runs basic checks, asks an AI for improvement tips, and stores every run so you can **compare historical reports** and **export to Markdown**.

---

## Features

* URL input → fetch page via **Playwright (Chromium)** with **HTTPX fallback**
* Parse: title, meta description, robots, canonical, H1, Open Graph, Twitter tags
* Basic checks: title/description length, presence of robots/canonical/H1
* **AI suggestions** (OpenAI) returned as concise Markdown
* **History** list with filter
* **Compare** any two reports (field‑by‑field diff)
* **Export** a single report to **Markdown**
* Dark gradient UI (Tailwind v4) with glass cards

---

## Tech Stack

**Frontend**: React (Vite), TypeScript, Tailwind CSS v4

**Backend**: FastAPI, SQLAlchemy + SQLite (async via `aiosqlite`)

**Fetch/Parse**: Playwright (Chromium), HTTPX, BeautifulSoup4

**AI**: OpenAI (`gpt-4o-mini` by default)

---

## Project Structure

```
mini-seo-report-generator/
├─ client/                 # React + Vite + Tailwind v4
│  ├─ src/
│  │  ├─ App.tsx
│  │  ├─ api.ts           # listReports, createReport, compareReports helpers
│  │  ├─ components/
│  │  │  ├─ UrlForm.tsx
│  │  │  ├─ ReportCard.tsx
│  │  │  ├─ HistoryList.tsx
│  │  │  └─ CompareView.tsx (custom dark dropdown or native with color-scheme)
│  ├─ index.css           # Tailwind v4: `@import "tailwindcss";`
│  └─ vite.config.ts
└─ server/                 # FastAPI + SQLite
   ├─ app/
   │  ├─ main.py           # FastAPI app, CORS, startup init
   │  ├─ config.py         # env via pydantic-settings
   │  ├─ db.py             # engine/session, init & column ensure
   │  ├─ models.py         # Report model
   │  ├─ schemas.py        # Pydantic models
   │  ├─ ai_client.py      # build prompt + OpenAI call
   │  ├─ seo_fetch.py      # Playwright/HTTPX fetch + parsing + checks
   │  └─ routes/
   │     └─ reports.py     # POST /reports, GET list/detail, compare, export.md
   ├─ .env.example
   └─ requirements.txt
```

---

## Backend Setup (FastAPI)

### 1) Create & activate venv

```bash
cd server
python -m venv .venv
# Windows
. .venv/Scripts/activate
# macOS/Linux
# source .venv/bin/activate
```

### 2) Install deps

```bash
pip install -r requirements.txt
python -m playwright install chromium
```

**`requirements.txt` (reference)**

```
fastapi
uvicorn
sqlalchemy
aiosqlite
pydantic-settings
httpx
beautifulsoup4
playwright
openai
anyio
```

### 3) Configure environment

Create `server/.env` from example and set your key:

```
OPENAI_API_KEY=sk-...
AI_MODEL=gpt-4o-mini
# SQLite file in repo root by default
DATABASE_URL=sqlite+aiosqlite:///./seo_reports.db
# Dev CORS (Vite default)
CORS_ORIGIN=http://localhost:5173
```

> If `DATABASE_URL` is unset, `config.py` uses `sqlite+aiosqlite:///./seo_reports.db`.

### 4) Run API

```bash
python -m uvicorn app.main:app --reload --port 8000
```

### API Endpoints

* `POST /api/reports/` — Create a report from `{ url }`
* `GET  /api/reports/?limit=50&url=https://...` — List reports (newest first)
* `GET  /api/reports/{id}` — Single report
* `GET  /api/reports/compare-reports?a={idA}&b={idB}` — Field diffs
* `GET  /api/reports/{id}/export.md` — Download Markdown

**Report fields (subset):**

```
{
  id, url, created_at,
  title, meta_title, meta_description, meta_robots, canonical,
  h1, og_title, og_description,
  status_code, load_time_ms,
  title_length, description_length,
  checks: { ... },        # JSON
  ai_feedback: "..."      # Markdown
}
```

---

## Frontend Setup (React + Tailwind v4)

### 1) Install deps

```bash
cd client
npm install
```
### 2) Environment

If your API runs on a non‑default host/port, add `client/.env`:

```
VITE_API_URL=http://localhost:8000
```

### 3) Run dev server

```bash
npm run dev
# http://localhost:5173
```

---

## How It Works

1. **Create Report**

   * Frontend calls `POST /api/reports` with a URL.
   * Backend tries **Playwright** (Chromium) to render, falls back to **HTTPX**.
   * **BeautifulSoup** parses metadata; we compute checks (presence/lengths).
   * We build a compact JSON and send to **OpenAI** for actionable tips.
   * The whole row is saved to SQLite; response returns the full report.

2. **History & Compare**

   * `GET /api/reports` populates the history sidebar.
   * Compare view calls `GET /api/reports/compare-reports?a=..&b=..`.
   * The UI highlights differences per field.

3. **Export**

   * `GET /api/reports/{id}/export.md` returns a Markdown file:

     * Meta, Technical, Checks (JSON), AI Recommendations.

---

## Troubleshooting

**Playwright on Windows (async loop error / `NotImplementedError`)**

* We run Playwright **in a worker thread** (see `seo_fetch.py`) and set a Windows event loop policy in `main.py`.
* Ensure Chromium is installed: `python -m playwright install chromium`.

**`uvicorn` not found**

* Install into your venv: `pip install uvicorn`.

**`OPENAI_API_KEY` errors**

* Set it in `server/.env` and restart the API. When unset, the app returns a warning and skips AI (still saves the report).

---

## Scripts & Snippets

**Create Report (curl)**

```bash
curl -X POST http://localhost:8000/api/reports/ \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```

**Compare**

```bash
curl "http://localhost:8000/api/reports/compare-reports?a=7&b=5"
```

**Export Markdown**

```bash
curl -L -o report-7.md http://localhost:8000/api/reports/7/export.md
```

---

