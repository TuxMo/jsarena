# Deployment

**Status: not deployed.** Nothing has been published, no DNS record has been touched, and no Cloudflare resource exists. Every step below needs explicit owner authorization and owner-held credentials. `pnpm check:release` fails until `docs/release.md` records the owner authorization and the production `database_id` is real. Credentials never enter the repository or `.kiro/`; secrets appear here by name only.

## Target

One Cloudflare Worker (`wrangler.jsonc`) serves `dist/` through Static Assets (`run_worker_first`, single-page-application fallback) and routes `/api/*` itself, on one origin at `jsarena.com`. There are two environments: the default (local workerd with local D1) and `production`. The Worker uses one D1 database bound as `DB`, with SQL migrations in `migrations/`.

## Build artifact

```sh
pnpm install --frozen-lockfile
pnpm build        # writes dist/
```

`dist/` holds `index.html`, hashed chunks, one CSS file, the sandbox worker chunk, and the QuickJS WASM file (about 500 KB, 236 KB gzipped). Hosting must serve `.wasm` as `application/wasm`.

## Security headers (planned)

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
```

- `'wasm-unsafe-eval'` lets the worker compile QuickJS WebAssembly. It does not allow JavaScript `eval`.
- `img-src data: blob:` covers generated monster SVGs and the strategy export link.
- `style-src 'unsafe-inline'` is needed for React inline styles and CodeMirror.
- `connect-src 'self'` holds because the browser talks only to the same-origin API. Google sign-in is a full-page redirect, not a fetch.

Untested against a deployed build. Run the journeys against the preview with the header in place and watch for violations.

## Manual steps (owner-authorized, in order)

None of these has been performed.

1. **Inspect DNS.** List the existing `jsarena.com` records. Change only the records the app needs; leave every unrelated record as is.
2. **Create the production D1 database.** Put its identifier in `env.production.d1_databases[0].database_id` in `wrangler.jsonc`, replacing the all-zero placeholder.
3. **Set production secrets** with `wrangler secret put --env production`, one at a time, entering values at the prompt: `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OWNER_TOKEN`. Locally the same names live in a git-ignored `.dev.vars` (see `.env.example`).
4. **Create the Google OAuth client** and register the production and preview redirect URIs. The app stores only the Google subject.
5. **Apply migrations** to the production database with `wrangler d1 migrations apply`. Back up first; never run destructive production migrations as a convenience.
6. **Deploy a preview** and run all Playwright journeys against it. Abort on any failure.
7. **Deploy to production** only after the preview journeys pass.
8. **Record the release** in `docs/release.md`: `Owner authorization:`, `Commit:`, `Engine version:`, and `Deployment:` lines, each with a value. `pnpm check:release` requires them.
9. **Paid plan.** The Free plan's 10 ms CPU limit cannot run server-side match re-checks. Choosing a paid plan or setting usage alerts is a separate owner decision.

## Deferred

Server-side re-checks of ranked matches (ranked results stay `submitted`), private strategies, and the production deployment itself.
