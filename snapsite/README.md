# Snap Site Builder

A three-step website builder. Someone photographs or uploads a logo, picks colors taken from that image, adds their business details, and publishes a one-page site or downloads it as an HTML file.

This folder is a separate project. It shares no code or database with QuickProList.

## How it runs

The live app is a Neon Function named `snapsite` in the Neon project of the same name. The function loads the app's code from the `app` table in that project's database:

| `app.name` | File | Purpose |
| --- | --- | --- |
| `html` | `src/index.html` | Builder page, color extraction, and generated logos |
| `render` | `src/render.js` | Builds the one-page site for the preview and published pages |
| `server` | `src/server.mjs` | Routes for `/`, `/render.js`, `/s/<slug>`, and `POST /api/publish` |

`schema.sql` describes the two tables. Published sites stay in the database.

The deployed function's own code could not be downloaded from Neon, so it is not included here. It loads the `server` row as an ES module and calls its default export as `(request, query)`, where `query(sql, params)` resolves to an array of rows.

## Check a change

```bash
node snapsite/scripts/smoke.mjs
```

It runs on Node.js 24, the same version the live app uses, with no packages to install.

## Update the live app

Committing here does not change the live app. To apply edits, generate the SQL and run it against the SnapSite database:

```bash
node snapsite/scripts/build-sql.mjs > /tmp/snapsite.sql
```
