# Engineering

- `docs/standards/core.md` is supreme; `docs/standards/nodejs.md` applies to all TypeScript. See `AGENTS.md` for applicability notes.
- Node: latest LTS, pinned in `.nvmrc`. Package manager: pnpm only.
- All specs live in `specs/`, mirroring `src/` paths, named `*.spec.ts` (Node) or `*.browser.spec.ts` (Chrome). Every module with behavior has a spec. Test names never start with "should".
- Model before code: decide the abstractions (classes, value objects, first-class collections, state objects, policies, gateways) and what each owns before writing any production code.
- Every piece of production code is a class abstraction, except React function components. A React component is a valid function abstraction; that is not a precedent for any other function. Custom React hooks (`use*`) are allowed only as thin bindings that connect React state or effects to a class owning all the logic; a decision or transformation inside a hook is a violation. No exported free functions, static-helper classes, raw exported constants a class should own, or lookup-map type codes anywhere else.
- TDD always: write a failing spec, run it and see it fail, then write the minimum code to pass, then refactor. No production code without a failing test first.
- Run `pnpm quality` before calling work done. Never claim a check passed without running it.
- Never add coverage ignores, lower thresholds, or exclude production files.
- Commits: conventional prefixes, imperative mood, NEVER any `Co-authored-by` or attribution trailer. Only commit when the owner asks. Never push without authorization.
- Keep `.kiro/` tracked. Never add ignore rules that hide it. No credentials in `.kiro/`.
- No Cloudflare, DNS, deploy, or paid-service actions without explicit owner authorization.
