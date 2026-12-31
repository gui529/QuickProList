# AGENTS.md for SnapSite

Instructions for agents working in the `snapsite/` folder. Start with [README.md](README.md), then read the docs it links before changing anything.

## Scope

- Everything for SnapSite lives in `snapsite/`. Paths in these docs are relative to that folder.
- The root `AGENTS.md` and `CLAUDE.md` describe QuickProList, a Next.js app. Their framework, migration, campaign, and database instructions do not apply here. Only their Git branch rules do.
- Keep SnapSite self-contained so the folder can move to its own repository later. Do not import QuickProList code or add SnapSite routes to the Next.js app.
- The only QuickProList files that mention SnapSite are `eslint.config.mjs` (which skips this folder) and the root `README.md`.

## Git

- Work on the `dev` branch and pull before you start. The repository owner commits directly to `dev` once checks pass.
- `main` deploys QuickProList to production. Never merge or push to `main` without the owner's approval.
- This repository is public. Never commit connection strings, API keys, or rows from the `sites` table. Those rows can hold real names, phone numbers, and addresses.

## Commands

Run these from `snapsite/` with Node.js 24:

```bash
node scripts/dev.mjs        # local preview at http://localhost:4100
node scripts/smoke.mjs      # required before committing
node scripts/build-sql.mjs  # SQL for a release; prints only, changes nothing
```

QuickProList's `npm test`, `npm run lint`, and `npm run build` do not cover this folder. Name any new test files something other than `*.test.ts` or `*.test.tsx`, or QuickProList's Vitest run will pick them up. Avoid adding `.ts` files here for the same reason: the root TypeScript config includes them.

## Rules for changing code

- **Keep it dependency-free.** `src/server.mjs` and `src/render.js` are loaded from database text as `data:` URL modules. They cannot use relative imports or npm packages. The browser code has no bundler.
- **Preserve the handler contract.** `src/server.mjs` must default-export `async (request, query) => Response`. `query(sql, params)` resolves to an array of row objects. The live loader that calls it is not in this repository and can't be inspected, so changing the contract can take the site down.
- **Keep `src/render.js` working in both places.** The browser loads it as a classic script and the server imports it as a module. Both read `globalThis.Render`.
- **Escape all user text.** `site()` builds HTML from strings. Pass every user value through `esc()`. Colors are inserted raw because the server only accepts `#rrggbb`.
- **Keep the strict CSP** on `/s/<slug>`. Published pages allow only inline styles and `data:` images.
- **Change fields in every place at once:** the form and `data()` in `src/index.html`, the `F` limits in `src/server.mjs`, and `site()` in `src/render.js`. Already published sites won't have new fields, so treat them as optional.
- **Update `scripts/memory-db.mjs`** when you add or change a SQL query, and cover new server behavior in `scripts/smoke.mjs`.
- **Add new source files** to `scripts/files.mjs` and serve them from `src/server.mjs`.
- **Design for phones first.** Keep the single column, large tap targets, plain wording, and dark mode support.

## Before you finish

1. Run `node scripts/smoke.mjs`.
2. For any visible change, run `node scripts/dev.mjs` and walk through all three steps in a browser at phone width. Try both an uploaded image and "I don't have a logo", then publish locally and open the published page.
3. Add a dated entry to [docs/HISTORY.md](docs/HISTORY.md) and update any other doc your change affects.

## Live app and database

- Use the Neon project named `snapsite` only. The `DATABASE_URL` in QuickProList's environment points at a different database, and QuickProList's `npm run migrate` must never run against SnapSite.
- Ask the owner before releasing, changing the live schema, redeploying the Neon Function, or deleting rows. The release steps are in [docs/OPERATIONS.md](docs/OPERATIONS.md).
- Test publishing locally. Each live publish uses one of 300 total slots and leaves a public page.
- Check for drift before editing. Someone may have changed the code directly in the database, and [docs/OPERATIONS.md](docs/OPERATIONS.md) shows how to compare.
