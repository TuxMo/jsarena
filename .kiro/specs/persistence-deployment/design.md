# Persistence and deployment — Design

- `LocalStore` wraps one IndexedDB object store (`jsarena` / `records`). It reports availability and resolves writes to `true` or `false`; it never throws to the UI.
  - A write resolves `true` only when its transaction completes. An aborted or failed transaction resolves `false`.
  - Opening, creating the factory, and reading are guarded, so a browser that throws leaves saves off rather than breaking the page.
  - A version change from another tab closes the connection.
- `DraftBook`, `ProgressBook`, `SettingsBook`, and `ProfileBook` own their record shapes and validate on read. Profile and settings records are read only when their schema version matches.
- `ProgressBook` serializes its writes, so two completions in quick succession cannot overwrite each other.
- `ProfileBook` holds the player's default appearance and shares one in-flight lookup, so concurrent callers get the same monster. A failed lookup is forgotten so the next caller retries.
- Learn → Battle writes a new battle draft and also passes it in router state, so the transfer works even when storage is off (D9). The battle page prefers the stored draft over the carried one.
- Strategy files are checked for size (64 KiB) before they are read, so an oversized file is never loaded into memory. A file the browser cannot read gets its own message.
- Hosting: Cloudflare Workers Static Assets, documented in `docs/deployment.md`, including the planned security headers. No Wrangler configuration is committed until the owner authorizes Cloudflare work.
