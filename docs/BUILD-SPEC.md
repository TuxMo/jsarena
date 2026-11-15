# JS Arena — Build specification

Build one browser-based JavaScript game at jsarena.com. Hackathon category: Costume Contest.

## 1. Product

Build JS Arena: one browser-based JavaScript learning game with Learn and Battle modes, powered by a shared internal simulation engine. Target Costume Contest.

- **Haunted Runtime:** repair broken monster strategies through guided debugging challenges.
- **Monster Pit:** write a monster strategy, run battles against built-in opponents, and inspect replays to improve it.
- **Internal core:** execution, simulation, replay, editing, and rendering shared by the modes. 

Positioning: **“Conquer the parts of JavaScript that scare you.”**

The connecting story is: repair a monster → understand its decisions → write a strategy → fight → replay → improve. The same movement and combat mechanics appear in both modes, with a direct transition from a repaired strategy to practice battles.

Primary audience: people who know basic JavaScript syntax but struggle to reason about program behavior. Secondary audience: developers who enjoy strategy programming and teachers who want visual exercises.

## 2. Hackathon requirements checked

The following is a compact operational summary, not a replacement for the linked rules. Recheck the live pages before submission; owner eligibility cannot be inferred from this brief.

### Official-rules summary

- Build window: October 30–December 4, 2026. Deadline: December 4, 2 p.m. PST; **December 5, 3:30 a.m. IST**. No extensions.
- Use Kiro meaningfully; insufficient use can disqualify.
- New work only; disclose incorporated pre-existing work. Standard libraries/templates are allowed.
- Confirm age, geography, affiliations, ownership, regional tool access, and team eligibility; maximum three team members.
- Maintain free, unrestricted judge access through January 29, 2027, 1 p.m. PST (**January 30, 2:30 a.m. IST**).
- Submission materials need English or translations.
- Do not alter the submission after the deadline except as permitted by organizers.
- Respect third-party licenses and rights.

Source: [Official rules, sections 1–6](https://kiroween.devpost.com/rules), checked November 9, 2026.

### Submission deliverables

- Target Costume Contest: the haunting visual experience should improve the application’s function.
- Public GitHub repository, recognized open-source license, source, assets, and reproducible setup instructions.
- Root `.kiro/` with authentic development artifacts; never ignore it or its subfolders.
- Working application URLs, feature description, and Kiro-use write-up.
- Public YouTube demonstration under three minutes; permitted media only.
- Put required judge credentials in the private submission field.
- Select optional bonuses only after checking their individual requirements.

Source: [Hackathon requirements](https://kiroween.devpost.com/), checked November 9, 2026.

### Application structure

Use one app at `jsarena.com` with `/learn` and `/battle` routes and one deployment.

Use a dated submission tag and a stable deployment tied to its commit. Continue future development on a different deployment. Aim to finish the submission by December 3 IST, leaving recovery time. Keep the submitted release accessible at least through February 4 IST as an operational buffer.

### Judging implication

Costume Contest still uses the overall evaluation rubric: impact, implementation, design, innovation, and presentation each carry 20%. Visual polish does not replace usefulness or meaningful Kiro use. [Official judging criteria](https://kiroween.devpost.com/rules).

## 3. Scope and priorities

### P0 — complete before optional features

1. One functional app with Learn and Battle modes, accessible without login.
2. Shared, headless, deterministic simulation engine.
3. Bounded player-code execution with useful errors and cancellation.
4. Three complete Haunted Runtime challenges, each with starter code, hints, reference solution, tests, explanation, and replay.
5. One Monster Pit map, one monster class, three built-in opponent strategies, code editing, and battle replay.
6. Local draft persistence and a validated JSON export/import format.
7. Seeded procedural monster visuals, stable bot identity, useful expressions, and coherent haunted presentation; original or appropriately licensed supporting assets.
8. Clear onboarding, player API documentation, and a tested Learn → Battle transition that preserves the player’s strategy.
9. Automated checks, reproducible builds, deployment instructions, and submission materials.

### P1 — after P0 is reliable

- Built (local workerd and D1, not deployed): Google sign-in, cloud-saved drafts, immutable published bot versions, public bot links, gallery, ranked play, leaderboard, and moderation, in one Worker. See `.kiro/specs/accounts-cloud-ranked/`.
- Cloud synchronization of local drafts and published bot IDs.
- Anonymous shared replays only if storage and abuse limits are implemented.
- Server-verified matches, only after a runtime and cost benchmark passes.

### Explicitly deferred
Server-side re-checks of ranked matches, private strategies, and deployment to production.

Live matchmaking, WebSocket multiplayer, multiplayer lobbies, ranked ladders without authoritative execution, multiple monster classes, inventories, complex unlock systems, user-uploaded assets, arbitrary npm imports, arbitrary browser APIs, LLM-generated levels, AI hints, and mobile code editing as a first-class experience.

Real browser event-loop and memory-leak lessons are deferred. The first puzzles teach synchronous strategy code, not full browser JavaScript semantics.

## 4. User experience

### Haunted Runtime

Entry screen explains the goal in one sentence and offers “Start debugging.” Do not require registration. Present the arena, editor, objective, run/reset controls, turn log, and hints. Keep instructions beside the editor on desktop. On narrow screens, offer clear panel switching and a read-only replay experience.

Every challenge follows: observe failure → edit → run → examine feedback → retry → complete → read explanation. Hints escalate from a conceptual nudge to a concrete example; revealing a solution is explicit. Never silently replace a user's draft.

| Challenge | Bug and lesson | Visible goal | Validation |
|---|---|---|---|
| The Wandering Skeleton | Incorrect boundary/obstacle condition; conditionals | Reach a marked exit without stepping into traps | Several small map fixtures, not just the displayed route |
| The Endless Patrol | Non-progressing loop; termination | Select a legal route and return a decision | Valid answer plus bounded execution; timeout is an educational failure |
| The Blind Hunter | Wrong array filtering/sorting; target selection | Attack a reachable enemy rather than an unreachable one | Empty list, ties, defeated enemies, and multiple distances |

The campaign supports movement/exit objectives and multi-enemy fixtures. Monster Pit uses a two-combatant map. Both use the same engine; goal evaluation belongs to the application/challenge layer.

### Monster Pit

Choose an opponent, inspect the small player API, edit a strategy, and run a match. Built-ins: predictable patrol, aggressive chaser, defensive survivor. Make all three strategies legal under the same API and limits as player bots.

Show outcome, turn count, health changes, and reasons for rejected actions. Replay supports play/pause, previous/next turn, restart, and speed adjustment. Include a textual event log so meaning does not depend on animation or sound.

Browser results must be labeled local/unverified. A public bot listing is not a ranked leaderboard. Do not imply server validation where none occurred.

### Learning and transfer checks

Treat educational benefit and repeat-play appeal as hypotheses. Test the first complete lesson with three to five people who know basic JavaScript. Observe whether they can explain the bug, fix a changed example, and understand a battle loss without coaching. This is formative feedback, not proof of measured learning gains.

A campaign solution may solve a narrow objective without being a strong combat strategy. The first transfer experience must make that limitation explicit, preserve the same action API, and provide a small next objective such as adding an adjacent-enemy attack. Do not promise that every repaired puzzle solution can immediately win a duel.

### Visual direction

Haunted laboratory for debugging; colosseum for battles. Start the vertical slice with one readable generated skeleton, then expand to the bounded procedural appearance system below. All appearances share one gameplay class. Prioritize readable code and clear state over decorative effects. Provide keyboard-accessible controls, visible focus, reduced motion, mute, high-contrast status labels, and non-color-only indicators. Sound begins only after user interaction.

Make the theme functional: blocked movement highlights the blocking cell; attack range is visible; damage events connect action and health change; a timeout leaves a responsive haunted warning and a repair hint. Never intentionally freeze the interface to depict an infinite loop. A conventional editor with decorative pumpkins is not sufficient for our design goal.

### Procedural monster appearance

Generate layered SVG geometry in code, then rasterize/load the layers as Phaser textures. Validate SVG texture loading in the first browser spike. It needs no image-generation API or per-character service. If SVG texture loading is troublesome, use Canvas drawing behind the same appearance interface; preserve the visual contract.

MVP art scope: four curated silhouettes (blob, ghost, skeleton, imp), six palettes, a small library of eyes/mouths and compatible horns/ears/stitches/accessories, and five facial expressions (neutral, focused, confused, stunned, joyful). Movement, hit, defeat, and victory poses use simple transforms independently of expressions. Silhouettes are cosmetic; hitboxes, health, reach, and all other rules remain identical.

Use seeded, constrained selection rather than independent random choices. Define face anchors, accessory attachment points, allowable combinations, minimum feature sizes, and safe bounding boxes per silhouette. Keep consistent outlines, transparent backgrounds, and readable features at actual board size. Do not add arbitrary user-supplied SVG, external image links, or fonts.

Each bot has a stable `appearanceSeed` and `generatorVersion`, separate from its source hash and the match seed. A seed produces reproducible geometry within its generator version, not necessarily pixel-identical rendering across browsers. Editing code preserves appearance. An explicit “Reroll appearance” changes only appearance, with undo before saving. A Learn → Battle copy retains the chosen appearance. Repeated silhouettes are acceptable; this is not a globally unique avatar system.

Use a separate cosmetic random stream. Rerolling, animation speed, or hiding the renderer must never change gameplay results. Assign non-color-only player/opponent labels or base markers so similar monsters remain distinguishable.

Generate body and face/accessory layers separately, cache textures by seed/version/layer/expression, and animate Phaser containers through bobbing, squashing, blinking, lunging, and fading. Generate outside the per-frame loop. Destroy unused generated textures on teardown or apply a bounded cache. Prototype the smallest useful layer set before producing every combination.

Map visuals to actual events:

| Event | Visual feedback | Text/accessibility counterpart |
|---|---|---|
| Selected valid attack target | Eyes face target; focused expression and range marker | Target ID and action in turn log |
| Successful attack | Brief lunge and hit reaction; health change | Damage and remaining health |
| Illegal move | Confused expression and blocking-cell highlight | Explicit rejection reason |
| Runtime fault or timeout | Stunned expression; responsive warning panel | Actual diagnostic and recovery action |
| Victory / defeat | Joyful pose / subdued collapse | Explicit outcome label |

Do not infer a player's internal intent from appearance or claim to trace arbitrary source execution. For movement with no explicit target, face the returned move direction. Cosmetic personality is not evidence of aggressive or defensive strategy. Reduced motion replaces animated cues with static outlines, icons, and text. All meaningful states remain understandable with sound disabled.

Persist appearance metadata in local bot records, exported strategies, and replays. A replay snapshots each combatant’s appearance metadata so later rerolls do not change old matches. Keep prior generator versions available for supported replays; if unavailable, show a labeled neutral fallback without changing the recorded battle result.

Acceptance: same seed/version yields the same generated structure; edits preserve identity; reroll does not affect simulation; replays retain appearance; all four silhouettes remain readable with every palette at board size; role markers distinguish opponents; expression changes correspond to actual events. Review a fixed contact sheet of at least 24 seeds and a real battle at normal and reduced-motion settings. These visual checks complement unit tests rather than replacing them.

## 5. Stack and rationale

| Layer | Decision | Reason |
|---|---|---|
| Language | TypeScript internally; JavaScript player API | Typed shared contracts without requiring players to learn TypeScript |
| Interface | React + Vite | An editor-heavy interactive app; no need for server rendering in gameplay |
| Editor | CodeMirror | Focused, themeable editor with diagnostics and accessible escape from editor focus |
| Rendering | Phaser | 2D sprites, scenes, effects, and audio; no authoritative rules inside scenes |
| Simulation | Plain TypeScript package | Testable and reusable in browsers and future server runners |
| Execution | QuickJS WASM inside a browser Web Worker | Interpreter-level capability control and limits; worker-level cancellation |
| Package management | pnpm | One application and one lockfile; add workspace packages only when justified |
| Persistence | IndexedDB first; Cloudflare D1 for cloud features | Local-first play and low fixed infrastructure cost |
| Backend | Cloudflare Workers; small typed HTTP API | Suitable for metadata and account operations |
| Tests | Vitest, fast-check, Playwright | Rules, generated invariants, and real browser flows |

Pin compatible stable versions after the initial spike. Record tool/runtime versions and avoid major upgrades during the submission freeze. Do not add an ORM, state machine library, global state library, queue, or object store without a concrete requirement.

Official references: [Phaser templates](https://phaser.io/oss/docs/phaser/getting-started/project-templates), [QuickJS runtime controls](https://github.com/justjake/quickjs-emscripten/blob/main/doc/quickjs-emscripten-core/classes/QuickJSRuntime.md), [fast-check](https://fast-check.dev/).

## 6. Repository layout

```text
/
  .kiro/
    steering/
    specs/
    hooks/                       # Actual supported Kiro artifacts, not placeholder evidence
  src/
    app/                        # Landing, /learn, /battle, shared navigation
    features/
      learn/                    # Haunted Runtime campaign
      battle/                   # Monster Pit practice
    core/                       # Internal modules, not separate packages initially
      contracts/                  # Schemas and serializable public types
      engine/                     # Pure rules and seeded randomness
      sandbox/                    # Execution adapters and limits
      replay/                     # Versioned event formats and playback reducer
      renderer/                   # Phaser presentation shared by both modes
      appearance/                 # Seeded SVG geometry, palettes, anchors, generator versions
      ui/                         # Editor, console, replay controls
      challenges/                 # Content, fixtures, hints, reference solutions
  services/
    api/                        # Add when cloud persistence is implemented
  docs/
    architecture.md
    challenge-authoring.md
    player-api.md
    deployment.md
    decisions.md
    kiro-development-log.md
    provenance.md
    submission.md
  scripts/
  AGENTS.md
  README.md
  LICENSE
  THIRD_PARTY_NOTICES.md
  .env.example
  package.json
  pnpm-lock.yaml
```

Core modules cannot import mode-specific feature modules. The engine cannot import React, Phaser, browser APIs, Cloudflare bindings, or QuickJS. Use small explicit adapter interfaces. Extraction should follow actual shared behavior; avoid building a general game-platform framework.

## 7. Player API and simulation contract

Proposed v1 API:

```js
function decide(state) {
  const target = state.enemies.find(enemy => enemy.distance <= 1);
  if (target) return { type: "attack", target: target.id };
  return { type: "move", direction: "east" };
}
```

Input contains a detached JSON snapshot: turn, self, map cells, living enemies, positions, health, and documented Manhattan distances. Full board visibility is acceptable for v1. Expose no opponent source, hidden host state, secrets, functions, or mutable host objects. Order lists predictably by ID unless explicitly documented otherwise.

Actions are a discriminated union: `move(north|east|south|west)`, `attack(targetId)`, and `wait`. Only synchronous return values are supported. Async functions/promises produce a helpful unsupported-result error.

Initial proposed rules, to be fixed in the first engine spec:

- Integer square grid; no diagonal movement. One cell per move.
- Walls and occupied cells block movement. Traps apply fixed damage after a legal move.
- Attack requires an alive, orthogonally adjacent target and applies fixed damage.
- Round order is chosen by seeded setup and remains stable; each alive actor receives one turn per round.
- Each actor receives a fresh view reflecting prior actions. Defeated actors do not act.
- Schema-invalid/illegal actions become a wait plus a diagnostic event. Runtime faults or execution exhaustion end that bot's participation, with an explicit fault result.
- Duel victory occurs when only one combatant remains. At the round cap, higher remaining health wins; equal health draws. Campaign objectives are evaluated separately.
- Do not score wall-clock speed. Use mirrored starting positions for any future competitive comparison.

Start with an 8×8 duel map, 10 health, 2 attack damage, and a 100-round cap as tuning defaults, not immutable requirements. Fix finalized values and rule version before demo recording.

Host engine responsibilities: validate action, update state, emit events, and decide outcome. Renderer responsibilities: display snapshots and animate events. Player code never directly mutates world state.

## 8. Sandbox and determinism

A Web Worker alone is not the security boundary. Run player source inside QuickJS and expose only deliberately constructed capabilities. Never run source through host `eval`, `new Function`, or Node's `vm` as the security mechanism.

For v1, use a fresh guest context per decision. Top-level source initialization and `decide()` both count toward the execution budget. Global variables do not persist between turns; teach this explicitly. Persistent strategy memory can be a later versioned JSON field.

Required controls:

- Cap source length, interpreter memory, stack, guest execution, output size, and captured logs.
- Start the outer cancellation timer before guest setup and parsing; terminate and recreate the worker after a hard deadline.
- Wrap serialization and guest property access within the execution limits; malicious getters/stringification must not bypass the budget.
- Expose neither fetch, sockets, DOM, filesystem, timers, imports, nor host handles.
- Remove or replace wall-clock APIs and uncontrolled randomness. The v1 API need not offer randomness to players.
- Parse returned JSON and validate its exact allowed shape before the engine sees it.
- Map syntax/runtime errors back to player lines where feasible; do not promise an interactive debugger or exact statement tracing in v1.
- Dispose guest handles and contexts, and ignore stale worker messages using run IDs.

Suggested spike values: 32 KiB source, 16 MiB guest heap, 4 KiB result, 100 log entries/8 KiB total log, and 250 ms outer deadline per decision. Benchmark and revise these; they are project defaults, not verified library guarantees. Test interrupted startup, allocation floods, recursion, huge returns, and repeated cancellation.

Determinism means fixed rules, versioned engine, integer arithmetic, stable ordering, seeded setup, and no time-dependent game state. A watchdog timeout can differ across devices. Do not claim identical timeout outcomes across hardware or cross-runtime execution until tested.

## 9. Replay design

Store schema version, engine version, challenge/map version, initial state, seed, bot version/source hashes, per-bot appearance metadata, action sequence, faults, and resulting events. For a reproducible exported local replay, include bounded source snapshots or explicitly identify it as an action-only replay.

Playback consumes recorded events; it does not re-execute arbitrary code. Seeking reconstructs state from the initial snapshot and actions/events. With short matches, recomputing from the start is sufficient. Add checkpoints only if measured latency warrants them.

Detect unsupported replay versions and provide a clear message. Do not silently reinterpret old replays using new rules. Export/import must validate size, schema, text fields, and versions before allocating large structures. Render user strings as text.

## 10. Local and cloud data

IndexedDB stores drafts by app/challenge ID and schema version, settings, progress, and bounded recent replays. Keep source snapshots before reset. Handle unavailable storage without losing the active editor buffer. Export provides a fallback.

Both modes share one origin and local store. “Try in Battle” copies the selected strategy into a new battle draft, preserves the original, and checks API compatibility. Use a local draft ID in navigation, not executable source in a query string. JSON export/import remains a backup and sharing option.

Proposed D1 entities for P1:

| Entity | Essential fields |
|---|---|
| users | Internal ID, provider user ID, display name, created time |
| sessions | Hashed session token, user ID, expiry |
| bots | ID, owner ID, name, visibility, current draft, appearance seed/version |
| bot_versions | Immutable ID, bot ID, source, source hash, API version, appearance snapshot, created time |
| progress | User ID, challenge ID/version, completion state |
| matches | ID, bot version IDs, engine version, seed, status, verification type, outcome |
| replays | Match ID, schema version, bounded replay JSON |

Initial endpoints: `/me`, `/bots`, `/bots/:id`, `/bots/:id/versions`, `/public/bots/:id`, and optional `/matches/:id`. Server derives ownership from a validated session, not submitted user IDs. Private drafts never appear in public endpoints.

Use a maintained authentication library compatible with Workers/D1 after checking its current support. GitHub OAuth with state validation and secure, HttpOnly sessions is the preferred first provider. Keep the API same-origin and restrict any optional CORS configuration to explicit trusted origins, validate write origins/CSRF protections, and minimize requested provider scopes. Keep anonymous play available.

A browser cannot set a match's authoritative verification status. A future runner writes verified results via a separate service capability. Rate-limit publishing and match requests, bound record sizes, and document retention. SQL migrations live in source; test migrations on local/staging data before production.

## 11. Hosting and budget

Deploy one static app with Cloudflare Workers Static Assets at `jsarena.com`, with `/learn` and `/battle` routes. Add same-origin `/api/*` Worker routes only when cloud features are implemented. Inspect existing DNS before changing it; preserve unrelated records and services.

Initial target is $0 recurring infrastructure within free quotas, excluding domain renewal and development tools. Static assets are free to serve. Workers Free currently allows 100,000 requests/day with 10 ms CPU per invocation; D1 includes 5 million rows read/day, 100,000 written/day, and 5 GB aggregate storage. Individual database limits also apply. Paid Workers starts at $5/month plus applicable usage. Recheck before provisioning.

Sources: [static asset billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/).

Serve asset paths directly rather than invoking API code for every file. Keep procedural geometry and palettes in source and supporting audio/assets bundled initially. Do not introduce R2 until larger replay or asset storage actually requires it. Deploy previews separately from production; use separate development and production databases and secrets.

Ranked execution is a separate feasibility gate: benchmark QuickJS/WASM initialization, compatible bundling, memory, cancellation, and match CPU on the actual Workers runtime. Browser worker code is not automatically portable to Workers. Do not assume the free CPU budget supports simulation. If it fails, keep local unranked play and evaluate a paid isolated runner as a documented follow-up.

Deployment acceptance: Learn and Battle deep links load directly, WASM loads with correct headers, UI stays usable on runtime failure, configured domains use HTTPS, API errors are friendly, and fresh-browser play works without credentials. Apply a CSP suited to the tested WASM build rather than broadly allowing arbitrary scripts.

## 12. Implementation plan

Suggested schedule; adapt to actual progress without sacrificing a complete single-app release.

| Stage | Target IST | Deliverable and exit criterion |
|---|---|---|
| 0. Specs and risk spike | Nov 9–11 | Workspace, engine contract, sandbox spike. Infinite-loop and allocation tests end cleanly; one bot returns a valid action; one layered generated monster renders and changes expression. |
| 1. Shared vertical slice | Nov 12–16 | Edit → execute → simulate → animate → replay. Runs in a real browser, not just mocks; appearance stays stable through edits and reflects events. |
| 2. Both modes | Nov 17–22 | Three campaign challenges, playable duels, and direct Learn → Battle transfer; shared engine tests pass. |
| 3. Product finish | Nov 23–27 | Local saves, export/import, keyboard controls, reduced motion, procedural variants and contact-sheet review, audio, documentation. |
| 4. Cloud options | Nov 28–30 | Add P1 only if P0 is stable. Otherwise spend this time on usability and bugs. |
| 5. Submission release | Dec 1–3 | Fresh-clone rehearsal, live demo checks, tagged release, video and submission materials. |

If behind schedule, cut cloud accounts and public sharing first. Preserve the complete Learn → Battle journey, safe execution, replay, clear teaching content, and functional visual polish.

## 13. Testing and acceptance

Engine examples: boundaries, occupied cells, damage, defeated actors, turn ordering, cap/ties, invalid actions, traps, and campaign goals. Generated properties: legal moves stay in bounds; health follows defined bounds; rejected actions cannot mutate unrelated state; event reduction reproduces the final state; same seed and action sequence yield the same result. Use fast-check seeds in regression reports.

Sandbox tests: syntax errors, missing entry point, thrown exceptions, promises, recursion, infinite loops, allocation floods, malicious output accessors, oversized logs/results, unavailable APIs, cancellation, and recovery. Tests use bounded workloads so the test runner itself cannot hang.

Browser journeys: solve a challenge; fail and recover; run each opponent; step through replay; refresh a draft; transfer a strategy between modes and export/import a backup; reset safely; navigate with keyboard; run with reduced motion. Test current Chrome and Firefox, plus Safari where available. Report unavailable coverage honestly.

Cloud tests, if implemented: cross-user access denied, private bot not exposed, malformed source rejected, session expiry, CSRF/CORS boundaries, migration consistency, and forged verified-result writes rejected.

Performance targets to validate on a documented reference device: editor remains responsive during execution; cancel responds within one second; replay stepping feels immediate for the 100-round cap. Report measured results rather than fabricated benchmark claims.

## 14. Kiro workflow and evidence

Read `PROJECT-RULES.md` before implementation. Import its project policies into root `AGENTS.md` and concise `.kiro/steering/` documents using the installed Kiro version's supported format.

Create specs for arena-core, sandbox, procedural-appearance, learn-mode, battle-mode, persistence/deployment, and release-readiness. Each spec needs observable requirements, design decisions, and ordered tasks. Keep security/execution assumptions explicit. Update acceptance criteria when design changes.

Useful hooks: run targeted engine tests after rule changes; validate challenge fixtures after content changes; check submission packaging before release. Use Kiro's current supported hook schema/UI, not invented configuration. Keep hooks bounded and avoid recursive file-edit loops.

Record meaningful Kiro-assisted changes in `docs/kiro-development-log.md`: date, spec/task, feature used, output artifact, verification, and what the developer corrected. Do not fabricate benefits, usage, agents, or test discoveries.

Kiro references: [steering](https://kiro.dev/docs/steering/), [specs](https://kiro.dev/docs/specs/), [hooks](https://kiro.dev/docs/hooks/). Use current documentation for exact configuration shapes.

## 15. Release package and demonstration

Produce a fresh-clone README, environment-variable reference, local commands, cloud setup instructions, tested limitations, architecture diagram, player API, and internal challenge-authoring guide. Include source art or clear asset provenance and retain dependency licenses. Use MIT as the proposed project-code license, with the actual owner/year confirmed; do not apply it indiscriminately to third-party assets.

The internal authoring guide explains challenge maps, objectives, hints, fixtures, and reference solutions. Keep the guide focused on maintaining and adding lessons.

Suggested 2:40 demo:

- 0:00–0:15: audience, problem, and JS Arena promise.
- 0:15–0:55: broken skeleton, code fix, successful challenge.
- 0:55–1:40: Monster Pit strategy change, battle, replay explaining the result.
- 1:40–2:05: show how state overlays and replay explain a decision, then demonstrate the Learn → Battle connection with the same generated monster.
- 2:05–2:30: actual Kiro spec/hook artifacts and one concrete development example.
- 2:30–2:40: working URLs and project takeaway.

Record a real working release. Keep code readable, captions legible, and background audio optional. Do not claim accounts, ranking, server verification, or AI features that the release does not contain.

Owner inputs needed later: repository/account destination, domain access, confirmed copyright holder, participant eligibility, optional bonus choices, and approval of any paid infrastructure. Continue local implementation while those inputs are unavailable. Obtain authorization before enabling paid services or submitting contest materials.

## 16. Implementation instructions

Inspect the repository and existing instructions. Preserve user files. Establish the project policies and requirements, then implement Stage 0 and a small vertical slice. Resolve routine choices using this brief; document tradeoffs. Ask only for information that blocks the next concrete step. End each milestone with working behavior, verification results, known limitations, and the next task.
