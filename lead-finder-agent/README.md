# Lead Finder Agent

An autonomous **web-search + outreach agent**. Give it a search brief like
`"restaurants in Hazratganj, Lucknow"` and it will:

1. **Perceive** — search Google Places (New) for real, live businesses matching the brief.
2. **Analyze** — for each business, actually fetch its website (if any) and inspect it for missing HTTPS, missing mobile viewport tag, missing meta description, missing WhatsApp link, and slow load time. No website at all is treated as the strongest signal.
3. **Decide** — score each business's sales opportunity from 0.5–5 based on the problems found, its rating, and its review count, and pick a matching bundle of service offers.
4. **Act** — draft a personalized outreach email and WhatsApp message referencing the business's real name, rating, and specific problems.
5. **Remember** — persist every lead to a local SQLite database so nothing is lost between runs.

This is a genuine perceive → analyze → decide → act agent loop, not a canned demo: every business is real (from Google), every website check is a real HTTP request, and every draft is generated from what was actually found.

---

## Tech stack (why each piece is used)

| Layer | Language / Tool | Role |
|---|---|---|
| Backend server & API | **JavaScript (Node.js + Express)** | Routes, request handling |
| Agent logic | **JavaScript** (`/agent`) | Perception, analysis, scoring, drafting |
| Persistence | **SQL (SQLite** via Node's built-in `node:sqlite`) | Durable lead storage, schema, indices |
| Frontend structure | **HTML5** | Dashboard markup |
| Frontend styling | **CSS3** (custom, no framework) | "Field agent case file" visual identity |
| Frontend behavior | **JavaScript (vanilla, fetch API)** | Talks to the backend REST API, renders results |
| Configuration | **dotenv (.env)** | Keeps the API key out of source code |
| External data source | **Google Places API (New)** | Real business data (name, rating, reviews, website) |

No native compilation step is required — persistence uses Node's built-in
`node:sqlite` module (stable-experimental since Node 22.5) instead of a
compiled package, so `npm install` stays fast and dependency-free of build
tools.

---

## Project structure

```
lead-finder-agent/
├── server.js                 # Express server + REST API routes
├── db.js                     # SQLite schema + persistence functions
├── package.json
├── .env.example               # Copy to .env and add your API key
├── agent/
│   ├── placesClient.js        # PERCEIVE — Google Places API client
│   ├── websiteAnalyzer.js     # ANALYZE  — live website audit
│   ├── scoringEngine.js       # DECIDE   — opportunity scoring + offer matching
│   ├── messageGenerator.js    # ACT      — email / WhatsApp drafting
│   └── pipeline.js            # Orchestrates the four steps above
├── public/
│   ├── index.html             # Dashboard markup
│   ├── style.css              # Custom "case file" visual design
│   └── app.js                 # Frontend logic (calls the API, renders UI)
└── data/                       # SQLite database lives here at runtime
```

---

## Setup

**Requirements:** Node.js 22.5 or newer (`node -v` to check).

```bash
cd lead-finder-agent
npm install
cp .env.example .env
```

Open `.env` and add a Google Places API key:

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a project (or use an existing one).
3. Enable **"Places API (New)"** under APIs & Services.
4. Create an API key under Credentials, and optionally restrict it to the Places API.
5. Paste it into `.env` as `GOOGLE_PLACES_API_KEY=...`.

Google gives new projects a recurring free monthly credit, which comfortably
covers assignment-scale testing.

## Running it

```bash
npm start
```

Then open **http://localhost:3000** in your browser.

Type a search brief (e.g. `gyms in Alambagh, Lucknow`), set how many
businesses to pull, and click **Deploy Agent**. Results appear as case
files you can filter (No Website / Outdated / Healthy) and expand to see
the detected problems, recommended offer, and both drafted messages —
each with a one-click Copy button.

## API reference

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/run` | Body: `{ query, maxResults }`. Runs the full agent pipeline and stores results. |
| `GET` | `/api/leads?status=no\|bad\|ok` | Returns stored leads, optionally filtered. |
| `GET` | `/api/summary` | Returns aggregate counts for the dashboard cards. |
| `DELETE` | `/api/leads` | Clears the stored lead archive. |
| `GET` | `/api/health` | Reports whether an API key is configured. |

## Notes for extending it (optional, for bonus marks)

- `agent/messageGenerator.js` currently drafts messages with deterministic
  templates. It's isolated on purpose — swap its body for a call to any
  LLM API (Claude, GPT, etc.) to generate fully bespoke copy per lead
  without touching the rest of the pipeline.
- `agent/scoringEngine.js` holds the scoring weights in one place — easy
  to tune or replace with a learned model later.
- The SQLite schema in `db.js` is a natural place to add a `contacted`
  boolean and a `notes` column if you want to turn this into a full CRM.
