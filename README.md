# React Movie App

React Movie App is a full-stack movie discovery application built with React, Vite, Express, and Node.js. It lets users browse popular titles, search The Movie Database (TMDB), and maintain a persistent favorites watchlist in the browser through a server-side API proxy that keeps TMDB credentials out of client bundles.

**[Live Demo](https://react-movie-app-phi-liart.vercel.app/)** · **[Demo GIF](./src/assets/movie-demo.gif)**

<p align="center">
  <img src="./src/assets/movie-demo.gif" alt="React Movie App demo" width="800" />
</p>

## Key Features

- **Popular feed & title search:** Loads TMDB's current popular movies on initial visit with exact-dimension loading skeletons, supports title search with error/retry feedback and duplicate-submit protection, and provides a one-click reset back to popular titles.
- **Persistent browser watchlist:** Adds and removes favorite movies across views via React Context (`MovieContext`), displaying a live saved count in the header and syncing selections to browser `localStorage`.
- **Client-side SPA routing:** Navigates seamlessly between the discovery feed (`/`) and saved watchlist (`/favorites`) using React Router, backed by Vercel SPA rewrite rules for direct URL visits.
- **Server-side TMDB proxy & validation:** Keeps `TMDB_API_KEY` on the server across both local Express routes and Vercel serverless functions, rejecting blank or `> 100`-character search queries (`400`) and unsupported HTTP methods (`405`).
- **Responsive UI & accessibility touches:** Adapts the CSS Grid poster layout down to `360px` viewports, labels search controls, provides high-contrast `:focus-visible` outlines, and respects `prefers-reduced-motion: reduce`.

## Architecture & Tech Stack

In local development, the Vite dev server (`localhost:5173`) serves the React single-page app and proxies `/api` requests to the Express server (`localhost:3001`). In production on Vercel, Vite builds the static client into `dist/` while `api/movies/popular.js` and `api/movies/search.js` run as Node.js serverless functions. Both backend runtimes share `server/tmdb.js` to validate environment configuration and query TMDB REST API v3 without exposing `TMDB_API_KEY` to the browser.

- **Frontend / UI:** React 19, React Router DOM 7, Vite 8, CSS (custom properties, responsive CSS Grid)
- **Backend / API:** Node.js (native `fetch` and `--env-file`), Express 5 (local dev server), Vercel Serverless Functions (`api/movies/`)
- **Storage:** Browser `localStorage` (`favorites` key; no server-side database)
- **External Data & Tooling:** TMDB REST API v3, ESLint 10, Vercel

## Getting Started

### Prerequisites

- **Node.js** `^20.19.0 || >=22.12.0` (required by Vite 8 and `node --env-file`)
- **TMDB API Key (v3 auth)** from [TMDB API Settings](https://www.themoviedb.org/settings/api) *(use the v3 API Key rather than the v4 Read Access Token)*

### Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/aetshutse/React-Movie-App.git
   cd React-Movie-App
   ```
2. Install dependencies:
   ```bash
   npm ci
   ```
3. Configure local environment variables:
   ```bash
   cp .env.example .env.local
   ```
   *(On Windows PowerShell, run `Copy-Item .env.example .env.local`.)*
   - `TMDB_API_KEY`: Your TMDB v3 API key (read only on the server; do **not** add a `VITE_` prefix)
   - `PORT`: Optional Express port (defaults to `3001`, matching the `/api` proxy target in `vite.config.js`)
4. Start the backend and frontend in two separate terminals from the repository root:
   ```bash
   # Terminal 1 — Express API server (http://localhost:3001)
   node --env-file=.env.local server/index.js
   ```
   ```bash
   # Terminal 2 — Vite dev server (http://localhost:5173)
   npm run dev
   ```
   Open `http://localhost:5173` in your browser. Vite forwards `/api` requests to the Express server on port `3001`.

## API Overview

| Method | Endpoint | Purpose | Validation / Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/movies/popular` | Fetches TMDB's current popular movies array | Returns `502` on upstream failure; `405` for non-`GET` on serverless route |
| `GET` | `/api/movies/search?query=<term>` | Searches TMDB movies by title | Trims `query`; rejects empty or `> 100`-char values (`400`); `502` on upstream failure |

Example request and response (`GET /api/movies/search?query=Inception`):

```json
// 200 OK (array of TMDB movie objects; key fields used by the UI shown below)
[
  {
    "id": 27205,
    "title": "Inception",
    "poster_path": "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    "release_date": "2010-07-15"
  }
]
```

## Checks & Testing

Run these commands from the repository root (all tests use mocks and do not require a live TMDB API key):

- `node --check server/index.js` — checks local Express server syntax.
- `node --check server/tmdb.js` — checks shared TMDB client syntax.
- `npm test` — runs unit and API integration tests (`node --test`) for `server/tmdb.js`, `api/movies/*`, and `server/index.js`.
- `npm run lint` — runs ESLint across `.js` and `.jsx` files (`eslint.config.js`).
- `npm run build` — builds the production frontend bundle into `dist/`.
- `npm run preview` — previews the built `dist/` frontend locally *(frontend only; does not start the `/api` backend)*.

## Deployment

The repository is configured for single-project deployment on **Vercel**:

- **Build command:** `npm run build` · **Output directory:** `dist`
- **Serverless API:** Vercel deploys `api/movies/popular.js` and `api/movies/search.js` automatically, sharing `server/tmdb.js`.
- **SPA routing:** `vercel.json` rewrites client routes such as `/favorites` to `/index.html`.
- **Environment variables:** Set `TMDB_API_KEY` in Vercel project settings (without a `VITE_` prefix) and redeploy after changes.

## Limitations & Future Improvements

- **Device-local watchlist:** Favorites live only in the current browser's `localStorage` and do not sync across devices or persist if site data is cleared.
- **No rate limiting or caching:** Requests hit TMDB directly on every load and search; adding response caching and IP rate limiting would protect TMDB quotas under public traffic.
- **Single-page feed & no detail view:** Displays the first page of TMDB results (`20` items) with poster (or fallback placeholder), title, release year, and rating, without pagination or a dedicated movie details view.
- **Two-terminal local dev & frontend test coverage:** Local development requires running Express and Vite separately, and while the backend and serverless routes are covered by `node --test`, automated React UI tests are not yet configured.

## License

This repository does not currently include a license file.
