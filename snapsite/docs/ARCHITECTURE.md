# Architecture

SnapSite is plain HTML, CSS, and JavaScript served by one Neon Function backed by one Neon Postgres database.

```text
Browser ──> Neon Function "snapsite" (loader, source not in repo)
              │  reads the `server` row from the `app` table
              ▼
            src/server.mjs  (request, query)
              ├── /              ──> `html` row   (src/index.html)
              ├── /render.js     ──> `render` row (src/render.js)
              ├── /s/<slug>      ──> `sites` row rendered with render.js
              └── POST /api/publish ──> inserts into `sites`
```

## The loader

The deployed function's code could not be downloaded from Neon. What follows is inferred from the code it calls:

- It loads the `server` row from `app` as an ES module.
- It calls the default export with a web `Request` and a `query(sql, params)` function that resolves to an array of rows.
- Neon provides `DATABASE_URL` to functions at runtime.

It is unknown whether the loader caches the `server` row. `src/server.mjs` accepts `sites.data` as either an object or a JSON string, so it works with more than one driver.

## Routes

| Route | Behavior |
| --- | --- |
| `GET /` | Returns the builder page |
| `GET /render.js` | Returns the shared renderer |
| `GET /s/<slug>` | Returns a published site, or a 404 |
| `POST /api/publish` | Validates and stores a site. Returns `201 {"slug": "..."}` or `{"error": "..."}` with 400, 413, 429, or 500 |

Every other path returns 404. For any path other than `/` and `/render.js`, the server first imports `render.js` from a `data:` URL.

## Database

See `schema.sql`.

- `app(name, body)` holds the three source files under the names `server`, `render`, and `html`.
- `sites(slug, data, ip_hash, created_at)` holds published sites. `data` is JSONB capped below 900,000 bytes. `ip_hash` is an unsalted SHA-256 of the last `x-forwarded-for` entry and is used only for rate limiting.

`sites.data` fields:

| Field | Limit | Meaning |
| --- | --- | --- |
| `name` | 50 | Business name, required |
| `head` | 120 | Hero headline. Falls back to "Welcome to <name>" |
| `about` | 800 | "About us" card |
| `phone` | 30 | Call button and Contact card |
| `addr` | 200 | Contact card |
| `hours` | 200 | Hours card |
| `main`, `accent` | `#rrggbb` | Hero color and accent color |
| `logo` | 700,000 chars | `data:image/png` or `data:image/svg+xml` URL |

## Publishing rules

- The request body is limited to 800,000 characters.
- Text fields are cut to their limits without an error.
- Each IP hash can publish 10 sites in 24 hours, and the table holds at most 300 sites in total.
- A slug is the cleaned business name (up to 30 characters) plus six random hex characters.

## Browser flow (`src/index.html`)

- The three steps are `<section>` elements `s1`, `s2`, and `s3`. `go()` shows one at a time.
- `load()` shrinks the chosen image to at most 320 px and stores it as a PNG data URL.
- `extract()` samples the image, skips transparent and near-white pixels, and picks up to three distinct colors.
- `makePalettes()` turns those into three `[main, accent]` pairs. Without an image, or without usable colors, the fixed `DEFAULTS` are used.
- `monogram()` draws the initials logo as an SVG in a circle, rounded square, or arch.
- All builder state is in memory, so reloading the page starts over.
- The builder follows the device's light or dark setting. Fonts come from Google Fonts.

## Renderer (`src/render.js`)

`site(data)` returns the HTML for a generated site using inline styles, so the same output works in the preview, on `/s/<slug>`, and in the downloaded file. Empty cards are left out.

Color helpers: `onColor()` picks white or near-black text, `darken()` darkens a color until white text on it reaches 4.5:1 contrast, and `tint()` makes the pale page background.

Published pages are sent with `content-security-policy: default-src 'none'; img-src data:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'`. This blocks scripts, web fonts, external images, and forms.
