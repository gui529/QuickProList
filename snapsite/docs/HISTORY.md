# History

Newest entries go at the bottom. Times are US Eastern.

## 2026-12-22: Original build

The conversation in which SnapSite was first built wasn't available when this history was written. This timeline comes from Neon and database timestamps.

- 7:21 PM: The owner asked an agent in the QuickProList repository about an earlier website builder design. That agent found nothing.
- 7:30 PM: The `snapsite` Neon project was created through the Neon MCP server.
- 8:04 PM: The `snapsite` Neon Function was deployed. This is still its only deployment.
- 8:05 PM: The sample site `/s/example` ("Sunny Crust") was stored. Its slug and `ip_hash` show it was inserted directly into the database.
- 8:08 PM: One test site was published through the app.
- 8:32 PM: Last recorded database activity before the project was rediscovered.

## 2026-12-30: Found and moved into Git

- The owner asked for the project where people can upload a logo. It was found in Neon after searches of GitHub, Origin, Vercel, Render, Supabase, and past agent chats turned up nothing.
- The live home page, `render.js`, and both saved sites loaded. Live publishing was not retested.
- The three source files were copied unchanged from the `app` table into `src/`, and the table definitions were written to `schema.sql`.
- Added `scripts/smoke.mjs` and `scripts/build-sql.mjs`. Both were checked against an embedded Postgres (PGlite): the generated SQL round-trips the files exactly, and publishing works against the real schema.
- Pushed to the `dev` branch of `gui529/QuickProList` in commit `2657aec`, because the agent couldn't create a new repository. `snapsite/` was excluded from QuickProList's ESLint config.
- Added this documentation, `scripts/dev.mjs` for local previews, and the shared `scripts/memory-db.mjs`.

The live app and its data were not modified.
