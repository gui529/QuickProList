# Snap Site Builder

"Snap your logo. We build your website."

SnapSite is a mobile-first, three-step website builder for small businesses:

1. **Add a logo.** Take a photo of a logo, sign, business card, menu, or cup, upload an image, or choose "I don't have a logo".
2. **Name it and pick a look.** Enter the business name, choose one of three color schemes taken from the image, and keep the photo or pick a generated initials logo.
3. **Finish the site.** Add a headline, description, phone, address, and hours while watching a live preview. Then publish it to a shareable link or download it as a single `index.html` file.

Each generated site is one page with a header, a colored hero with a call button, cards for About us, Hours, and Contact, and a footer.

## Status

Working prototype, live on Neon since December 22, 2026. It has no accounts, payments, or custom domain, and published sites can't be edited or deleted from the app. See [docs/HISTORY.md](docs/HISTORY.md) for what has been done and [docs/ROADMAP.md](docs/ROADMAP.md) for known gaps.

## Documentation

| File | Read it for |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Rules and workflow for agents working on SnapSite |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the code, data, and hosting fit together |
| [docs/OPERATIONS.md](docs/OPERATIONS.md) | Where it is hosted, how to release, roll back, and troubleshoot |
| [docs/HISTORY.md](docs/HISTORY.md) | Timeline of the work so far |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Known limitations and suggested next steps |

## Layout

```text
snapsite/
  src/index.html          Builder page: markup, styles, and browser logic
  src/render.js           Builds the one-page site (shared by browser and server)
  src/server.mjs          Request handler for pages and publishing
  schema.sql              Database tables
  scripts/dev.mjs         Local server with in-memory storage
  scripts/smoke.mjs       Smoke test for the server and renderer
  scripts/build-sql.mjs   Prints the SQL that loads src/ into the database
  scripts/files.mjs       Maps src/ files to database rows
  scripts/memory-db.mjs   In-memory database used by dev and smoke
  docs/                   Project documentation
```

## Run it locally

You need Node.js 24. There are no packages to install and no build step.

```bash
cd snapsite
node scripts/dev.mjs     # http://localhost:4100 (set SNAPSITE_PORT to change)
node scripts/smoke.mjs   # prints "SnapSite smoke test passed"
```

The local server picks up edits in `src/` on the next request. Sites published locally are kept in memory and disappear when the server stops.

## Releasing

Pushing to GitHub does not update the live app. The live app reads its code from its database, so a release means writing `src/` into that database. Follow [docs/OPERATIONS.md](docs/OPERATIONS.md).

## Relationship to QuickProList

This folder sits inside the QuickProList repository for safekeeping. SnapSite is a separate project with its own hosting and database, and it shares no code with QuickProList.
