# Known gaps and next steps

These are observations from reading the code. The owner hasn't prioritized them, so confirm before starting larger items.

## Project setup

- Move SnapSite to its own repository, private if the owner prefers. Then remove `snapsite/`, its ESLint ignore, and the pointer in the root README.
- Put the function loader under version control, or bundle the source into the function (see [OPERATIONS.md](OPERATIONS.md)).
- Add a custom domain. The current address is long and hard to share.

## Missing features

- No way to edit, unpublish, or recover a site after publishing. A private edit link or accounts would solve this.
- No admin view or way to report abusive sites.
- Drafts are lost on reload.
- One layout only. No photos, services, social links, maps, or contact form.
- Published pages have no meta description, favicon, or link preview.
- Phone numbers appear exactly as typed.

## Technical limits

- The 300-site cap is permanent until rows are deleted or the cap is raised.
- The rate limit check and the insert are separate queries, so parallel requests can exceed the limit.
- `ip_hash` is unsalted, which makes it weak protection for IP addresses.
- Malformed JSON sent to `/api/publish` returns 500.
- Step 2 lets people continue without a business name. The error only appears when they publish.
- The logo check only looks at the start of the data URL. The CSP on published pages is what keeps uploaded SVGs harmless.
- `scripts/memory-db.mjs` imitates the queries by hand, so it won't catch SQL mistakes. Test schema or query changes on a real Postgres.
- There are no automated browser tests.
