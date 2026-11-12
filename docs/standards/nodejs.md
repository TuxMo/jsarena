# Node.js Engineering Standards

> Applies to all Node.js/TypeScript packages, workers, CLIs, and libraries. Complements `core.md` (always load first — it is the supreme authority), `nestjs.md` (NestJS apps), and `nextjs.md` (Next.js apps).

---

## Runtime, Module System, and Package Manager

- **Node.js:** latest stable/current major approved for the project. Never target old versions without explicit documentation.
- **Package manager:** `pnpm` only. Never introduce `npm`, `yarn`, or mixed package-manager workflows.
- **Private registry:** `@tuxmo/*` resolves via GitHub Packages (root `.npmrc`). Export **`TUXMO_GITHUB_PACKAGES_TOKEN`** (GitHub PAT with `read:packages`) before `pnpm install` locally and in CI; never commit the token.
- **Language:** TypeScript with **strict** checking enabled.
- **Module system:** follow each package's existing `tsconfig` and import conventions. For ESM packages, use `.js` extensions in import paths (TypeScript resolves to `.ts` on disk).
- Prefer `import type` where the linter indicates value imports are unused, without breaking patterns that require value imports.

---

## Formatting, Lint, and Biome

- **Formatter and linter:** Biome only. Configuration: 2-space indent, `lineWidth: 100`, recommended rules plus repository overrides.
- `pnpm format` — Biome check with write-in-place (formatting + safe lint fixes).
- `pnpm lint` — Biome CI mode (check-only, stricter, treats warnings as errors).

---

## Quality Gate

`pnpm quality` is the canonical quality gate. It must run the full sequence:

```bash
pnpm format && pnpm typecheck && pnpm lint && pnpm coverage
```

**Before every commit:** run `pnpm quality` and confirm zero errors and zero warnings. Do not commit if it fails. Do not claim work is done without running it.

If commands change, update `package.json` and `AGENTS.md` in the same change.

**Common Biome violations to avoid:**

- `useLiteralKeys` — write `obj.key` not `obj["key"]` for string literal keys
- `noConsole` — no `console.log` or `console.error` in production code
- `noUnusedImports` — remove all unused imports
- TypeScript optional fields — use `foo?.bar` not `foo.bar` when `bar` is `T | undefined`
- Coverage — every new code path needs a test

---

## Coverage

- **Target:** 100% across all four metrics (lines, branches, functions, statements).
- **Absolute minimum:** 98%. CI must block below this threshold.
- **Exclusions:** only for files that cannot and should not be tested — generated files (e.g. Prisma client, build artifacts), and **Vitest-only integration harness modules** under `packages/*/src/**/integration/` that are not part of the package’s published TypeScript build (`tsconfig` `exclude`). Never add exclusions to hit a threshold for production domain or service code.
- **Forbidden exclusions:** business logic, services, repositories, adapters, domain decision code, security code, validation, auth code — these must never be excluded.
- Every new code path needs a test before the code is considered done.

### Coverage Enforcement & Anti-Workaround Rules

To prevent "coverage hacking" and ensure 98-100% coverage represents real behavioral verification:

- **Enforce "All Files"**: Vitest (or any runner) MUST be configured with `coverage.all: true` (or equivalent). This ensures files with zero tests are included in the coverage calculation. If this is missing, adding it is the first priority.
- **No Glob Narrowing**: Do not modify `coverage.include` (e.g., from `['src/**/*.ts']` to `['src/easy-stuff/**/*.ts']`) to implicitly hide untested directories. The include glob must cover the entire production source directory.
- **No Per-File Threshold Overrides**: Do not use Vitest's per-glob or per-file threshold overrides (e.g., `coverage.thresholds['src/complex-service.ts'] = { lines: 10 }`) to bypass the global 98% minimum for specific files.
- **No Inline Ignores**: Using `/* istanbul ignore next */`, `/* c8 ignore ... */`, `/* v8 ignore ... */`, or any tool-specific "skip coverage" comments is STRICTLY FORBIDDEN in production code. Any existing ones must be removed and replaced with proper tests.
- **No Threshold Lowering**: Agents must never lower the `98%` minimum threshold in any configuration file (`vitest.config.ts`, `package.json`, etc.) to bypass a CI failure.
- **No Production Exclusions**: Adding production files or directories to the coverage `exclude` list to hit a threshold is a violation of these standards. Only generated files and the specific integration harness modules mentioned above are exempt.
- **No `package.json` Script Tampering**: Do not remove `--coverage` flags from test scripts or decouple the coverage check from the `pnpm quality` pipeline.
- **No Test-Time Branching**: Do not use `if (process.env.NODE_ENV !== 'test')` or similar environmental checks in production code to skip executing branches during tests.
- **Meaningful Assertions**: Tests that execute code but contain no assertions (or only trivial ones like `expect(true).toBe(true)`), or tests that wrap executions in empty `try/catch` blocks merely to execute error paths without verifying the error, are non-compliant.
- **Configuration Integrity**: Before claiming a task is done, agents must verify that the coverage configuration has not been modified to create a loophole.

---

## Test Conventions

- **Runner:** Vitest.
- **File naming:** `*.spec.ts`, colocated next to the module under test.
- **No `__tests__` directories.**
- **Test names:** describe expected behaviour in business or technical terms. Never use the `should` prefix.
- Keep tests deterministic — no real time, real network, or real external services unless explicitly marked as integration/e2e and isolated.
- Use fixture builders/factories for domain objects.
- Mock external dependencies in unit tests.
- Add a regression test for every bug fix.

**Correct naming:**
```
creates a checkout session with an immutable price snapshot
rejects a return URL outside the product environment allowlist
allocates free baseline buckets before paid plan buckets
records duplicate provider webhooks without reissuing the invoice
```

**Forbidden:**
```
should create checkout session
should work
should return true
```

---

## Logging

- **Library:** Pino only. No `console.log`, `console.error`, or other ad-hoc output in production code (`noConsole` lint rule enforces this).
- **Structured fields:** pass context as the first argument object, message as the second: `logger.error({ entityId, tenantId, error }, "Operation failed")`.
- **Error serialization:** Pino does not serialize `Error` objects by default — an unregistered Error key logs as `{}`. Register `pino.stdSerializers.err` for every key that will receive an Error instance:

  ```ts
  import pino from "pino";
  export const logger = pino({
    serializers: {
      error: pino.stdSerializers.err,
      err: pino.stdSerializers.err,
    },
  });
  ```

  If a new key is added that receives errors (e.g. `cause`, `originalError`), register it in the same place. Unregistered error keys silently produce `{}` in production logs — there is no compile-time warning.

- **No silent failures:** every `catch` block and every error-result branch must emit at least one structured log entry before returning or rethrowing. A catch block that swallows an exception without logging is a contract violation — see `core.md`.
- **Sensitive data:** never log credentials, secrets, rendered content that may include PII, or raw external-provider payloads in plain fields. Mask or omit before passing to the logger.

---

## Layout and Colocation

- Group source by concern, not by file type.
- Keep `*.spec.ts` files colocated next to the module they test.
- Packages/modules/folders must not exceed 10 files — see `core.md`.
- **Functional folders** — Prefer directories named after the **behavior or subject** (dead-letter reads, dispatch metrics, checkout persistence), not after vague execution labels when a clearer domain term exists; see `core.md` **Naming — modules, paths, and files**.
- **Basenames** — Must not repeat the immediate parent directory name as a meaningless prefix or infix; the path already carries that scope. The basename should state the **role** (`read.repository.ts`, `row-mapper.ts`, `repository.ts`) or another distinguishing concept, not echo the folder.
- **Single-technology packages** — When a package has one persistence or UI stack only, do not encode that stack in every filename; use it only where it disambiguates (`core.md` **Naming — modules, paths, and files**). The same idea applies to **public type names** in those packages — see **`Stack prefixes on types`** in that section; do not prefix types with `Prisma` unless multiple implementations of the same port exist and the label is the disambiguator.
