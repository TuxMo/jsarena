# Deployment

**Status: not deployed.** The owner chose to defer all Cloudflare work until the core experience is complete. Nothing in this repository has been published, and no DNS records have been touched.

## Planned target

Cloudflare Workers Static Assets serving `dist/` at `jsarena.com`, with `/learn` and `/battle` deep links falling back to `index.html`. No server code and no backend services are needed for the current feature set.

## Build artifact

```sh
pnpm install --frozen-lockfile
pnpm build        # writes dist/
```

`dist/` contains `index.html`, hashed JavaScript chunks, one CSS file, the sandbox worker chunk, and the QuickJS WASM file (`emscripten-module-*.wasm`, about 500 KB, 236 KB gzipped). Hosting must serve `.wasm` as `application/wasm`.

## Security headers (planned)

The app loads nothing from other origins, so the hosting layer can send a strict policy:

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
```

- `'wasm-unsafe-eval'` lets the worker compile the QuickJS WebAssembly. It does not allow JavaScript `eval`.
- `worker-src 'self'` covers the sandbox worker chunk.
- `img-src data: blob:` covers the generated monster SVGs (data URLs) and the strategy export link (a blob URL).
- `style-src 'unsafe-inline'` is needed because React sets inline `style` attributes, such as portrait sizes, and CodeMirror injects its own styles.

None of this has been tested against a deployed build yet. Run the Playwright journeys against the preview with the header in place before going live, and watch the console for violations.

## Before the first deploy

Needs owner authorization and owner credentials:

1. Inspect existing `jsarena.com` DNS records and keep unrelated ones.
2. Add a Wrangler configuration for static assets with single-page-application fallback.
3. Deploy a preview first and run the Playwright journeys against it.
4. Record the commit, engine version, and deployment identifier in `docs/release.md`; `pnpm check:release` requires it.

Credentials stay with the owner and are never committed.
