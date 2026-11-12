# Persistence and deployment — Requirements

Source: `docs/BUILD-SPEC.md` sections 10 and 11.

## Requirement 1 — Local persistence

1. Drafts SHALL save per lesson and language (`learn:{id}:{language}`) and per battle draft (`battle:{id}`) with schema version, strategy (language and source), appearance, time, and up to ten earlier strategies.
2. Records read back from storage SHALL be validated; damaged records SHALL be ignored, not trusted.
3. Progress SHALL be recorded per lesson version. Settings SHALL record the motion preference.
4. WHEN IndexedDB is unavailable THEN play SHALL continue with saves off and a visible notice.
5. Strategies SHALL export to and import from a validated JSON file (≤ 64 KiB, exact keys, supported versions).

## Requirement 2 — Static hosting (deferred by owner)

1. THE app SHALL deploy as static assets with SPA fallback for `/learn` and `/battle`.
2. `.wasm` SHALL be served as `application/wasm`.
3. Existing DNS records SHALL be inspected and preserved before any change.
4. Deployment SHALL need owner authorization and owner credentials, kept out of the repository.
