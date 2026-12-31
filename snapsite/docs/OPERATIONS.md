# Operations

## Where it runs

| Item | Value |
| --- | --- |
| Neon project | `snapsite` (`aged-base-91462068`) |
| Region | `aws-us-east-2` |
| Branch | `main` (`br-curly-haze-bnxv8ozi`) |
| Database | `neondb`, Postgres 18 |
| Function slug | `snapsite` |
| Runtime | `nodejs24`, 2048 MiB |
| Custom domain | None |

Live URL: https://br-curly-haze-bnxv8ozi-snapsite.compute.c-10.us-east-2.aws.neon.tech/

You can look the URL up again with the Neon MCP tool `get_function` or `neon functions get snapsite`. The sample site is at `/s/example`.

No secrets are stored in this repository. Use the Neon MCP tools (`run_sql`, `run_sql_transaction`) or get a connection string from the Neon console. If you keep one locally, put it in a `.env` file, which Git ignores.

## Check that it is up

```bash
URL=https://br-curly-haze-bnxv8ozi-snapsite.compute.c-10.us-east-2.aws.neon.tech
curl -s -o /dev/null -w '%{http_code}\n' "$URL/"
curl -s -o /dev/null -w '%{http_code}\n' "$URL/render.js"
curl -s -o /dev/null -w '%{http_code}\n' "$URL/s/example"
# Expect 400. An empty body is rejected and stores nothing.
curl -s -o /dev/null -w '%{http_code}\n' -X POST -d '{}' "$URL/api/publish"
```

## Check for drift

Compare the live code with the files in Git:

```sql
select name, md5(body) from app order by name;
```

```bash
md5sum src/index.html src/render.js src/server.mjs   # html, render, server
```

If they differ and no local edits explain it, read `body` from `app` and bring those changes into Git before going further.

## Release

Get the owner's approval first. These steps follow from how the code is stored. No release has been made from this repository yet.

1. Check for drift and run `node scripts/smoke.mjs`.
2. Note the commit that matches the live code, so you can roll back.
3. Generate the SQL: `node scripts/build-sql.mjs > /tmp/snapsite.sql`.
4. Run that single statement against the SnapSite database. It updates all three rows together.
5. Repeat the drift check and the health checks, then open the site in a browser.
6. Record the release in `docs/HISTORY.md`.

`index.html` and `render.js` are read on every request. If a change to `server.mjs` doesn't show up, the loader is probably caching it. The Neon MCP `deploy_function` tool accepts a redeploy without new code and reuses the existing loader. That hasn't been tried here, so ask the owner first.

For risky schema changes, try them on a temporary Neon branch created from `main`. Check with `list_functions` whether that branch has a function of its own. If it doesn't, testing the full app there needs a loader (see below).

## Roll back

Check out the previous `src/` files, generate the SQL again, and run it. For example:

```bash
git checkout <previous-commit> -- src
node scripts/build-sql.mjs > /tmp/rollback.sql
git checkout HEAD -- src
```

## Remove a published site

There is no admin screen. With the owner's approval:

```sql
delete from sites where slug = '<slug>';
```

## Replacing the loader

Deploying new code to the `snapsite` function replaces the only copy of the original loader. Do it only with approval, and try a replacement under a different slug or on a separate Neon branch first.

A replacement needs to:

1. Open one `pg` pool from `process.env.DATABASE_URL` at module scope, with a small `max`, and call `attachDatabasePool(pool)` from `@neon/functions`.
2. Define `query` as `(sql, params) => pool.query(sql, params).then((r) => r.rows)`.
3. Read `select body from app where name = 'server'` and import it with `import('data:text/javascript,' + encodeURIComponent(body))`.
4. Default-export a handler that returns `mod.default(request, query)`.

Deploy with `neon functions deploy <slug> --src <entry>` or the Neon MCP `deploy_function` tool. Commit the replacement source here.

Another option is to bundle `src/` into the function itself and stop storing code in the database. That would make Git the only source and remove the drift problem.

## Troubleshooting

| Symptom | Where to look |
| --- | --- |
| Every route fails | The function or its database connection. Check function logs with the Neon MCP `query_logs` tool (`source: "function"`) or `neon logs query`. |
| Home page works, `/s/...` returns 500 | Usually `render.js` failed to load or threw. The error is in the function logs. |
| "Publishing limit reached" | 10 sites in 24 hours from that IP, or 300 sites in total. |
| "That picture couldn't be opened" | The browser can't decode the file, which can happen with HEIC photos. |
| "That logo is too large or not supported" | The logo is over 700,000 characters or isn't a PNG or SVG data URL. |
| Local preview returns 500 after a query change | Add the query to `scripts/memory-db.mjs`. |
