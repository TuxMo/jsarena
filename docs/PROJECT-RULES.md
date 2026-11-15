# JS Arena — Project rules

Apply these rules in root `AGENTS.md` and focused `.kiro/steering/` documents. Competition requirements and sources are listed in `BUILD-SPEC.md`.

## Preserve development history

- Keep `.kiro/` at repository root, tracked by Git. Preserve existing specs, steering, hooks, and their history when restructuring the project.
- Never add ignore patterns that conceal `.kiro` or its contents. Inspect repository, global, and local exclude rules if artifacts appear missing. An empty directory is not evidence and Git does not track empty directories.
- Keep credentials out of those artifacts. Use environment references and secret storage, not an ignored credentials file inside `.kiro`.
- Do not invent a development history or manufacture retrospective Kiro evidence. Record actual work and corrections.
- Preserve user edits. Do not reset, force-push, rewrite history, or delete existing content as routine cleanup.

## Maintain the product boundaries

- Ship one cohesive application with Learn and Battle modes; target Costume Contest.
- Keep simulation rules headless and separate from rendering, execution, storage, and app objectives.
- Never fork shared combat/movement logic into an app to bypass a difficult integration.
- Keep shared modules small and focused on the Learn and Battle modes.
- Make anonymous local play the reliable default. Optional account features (Google sign-in, cloud sync, publishing, gallery, ranked play, leaderboard, moderation) cannot block the core demo. They run in one Worker with D1. Server-side re-checks of ranked matches, private strategies, and deployment are deferred.
- Keep player-facing text about learning and gameplay; do not expose infrastructure jargon in ordinary flows.

## Treat player code as untrusted

- Never evaluate player code in the host JavaScript context.
- Use a bounded interpreter and independently cancellable execution host.
- Limit initialization, execution, serialization, logs, memory, and inputs.
- Validate actions and imported data. A player's returned object is not trusted engine state.
- Keep private data and credentials outside execution capabilities.
- Distinguish local outcomes from server-verified outcomes in UI, API, and database.
- Do not weaken the sandbox to make an example pass. Repair the API or example instead.

## Keep procedural visuals truthful and stable

- Appearance is cosmetic; all silhouettes share the same gameplay rules and hitboxes.
- Store appearance seed and generator version independently from code hashes and match randomness.
- Preserve identity through edits and mode transitions. Reroll only on explicit player action.
- Snapshot appearance in replays and published bot versions.
- Drive reactions from validated actions and actual engine/runtime events, not guessed strategy.
- Use controlled SVG geometry only, bounded texture caches, and accessible non-animation feedback.
- Visually inspect a fixed sample of generated monsters at actual game size before release.

## Keep work reproducible

- Pin package versions through the lockfile; document the supported Node and pnpm versions.
- Make the application build from a fresh clone using documented commands.
- Store schema migrations and challenge fixtures in source.
- Version the player API, engine rules, challenge definitions, and replay schema where compatibility matters.
- Use meaningful tests for behavior and boundaries. Prefer a short real browser journey over extensive mocked UI tests.
- Document actual test results and limitations. Never claim a check passed without running it.
- Update docs when behavior changes; remove stale claims from the submission description.

## Operate within the budget

- Start with static hosting and local execution. Add cloud services only for a shipped user need. The one Worker with D1 serves the account features.
- No mandatory Supabase subscription, always-on server, or paid LLM dependency.
- Measure server execution before choosing a paid runner.
- Do not enable paid plans or incur new recurring charges without owner authorization.
- Separate preview and production resources. Do not run destructive production migrations as a development convenience.
- Preserve existing domain records until their purpose is known.

## Use Kiro deliberately

- Translate the brief into small specs with acceptance criteria and ordered tasks.
- Keep steering short enough to remain useful; reference detailed documents instead of duplicating them.
- Configure only hooks supported by the installed Kiro version. Verify they run, and prevent loops.
- Maintain a development log with evidence, including human corrections and failed approaches that explain final choices.
- Do not add agents, MCP integrations, or powers merely to increase the feature count in the write-up.

## Release checks to implement

Create a `check:release` command that verifies objective repository facts. It should report failures clearly without modifying files or publishing anything.

- Git tracks substantive `.kiro` files and relevant paths are not excluded by ignore rules.
- The app manifest, README, entry point, and Learn/Battle routes exist.
- Documented build, typecheck, and appropriate test commands pass.
- License, notices, provenance, setup guide, player API, and challenge-authoring guide exist.
- Source contains no known placeholder submission URLs or undocumented required secrets.
- The selected release has a recorded commit, engine version, and deployment identifiers.
- `docs/release.md` records the owner authorization, and the production D1 `database_id` in `wrangler.jsonc` is no longer the placeholder. Missing either is reported and the release check fails; no Cloudflare, DNS, deploy, or paid action happens without both.
- No credential value is tracked anywhere, including `.kiro/`; the release check scans tracked text for known credential shapes, including Google client secrets.

Manual review remains necessary for originality, licensing, real Kiro use, eligibility, public access, useful documentation, and video accuracy. A script cannot certify these.

## Completion standard

For every milestone, report what works, how it was verified, remaining limitations, and the next dependency. For release, test both modes from a clean browser profile and rehearse setup from a fresh clone. Keep the submitted deployment stable and maintain an explicit handoff record for its hosting and credentials.
