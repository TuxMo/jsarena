# Submission

Working notes for the Kiroween submission, Costume Contest category. Recheck the [official rules](https://kiroween.devpost.com/rules) and [requirements](https://kiroween.devpost.com/) before submitting. This page does not replace them.

**Status: not submitted.** Nothing is deployed, nothing is committed, and there is no demo video yet.

## Key dates (IST)

| Milestone | Date |
|---|---|
| Target finish, leaving recovery time | December 3, 2026 |
| Deadline | December 5, 2026, 3:30 a.m. |
| Judge access must last until at least | January 30, 2027, 2:30 a.m. |
| Keep the submitted release online until at least | February 4, 2027 |

## Deliverables

| Item | Where it will come from | State |
|---|---|---|
| Public GitHub repository with an open-source license | Apache-2.0 `LICENSE` and `NOTICE` | License present; repository not yet public |
| Reproducible setup | `README.md` requirements and commands | Present |
| Root `.kiro/` with real development artifacts | `.kiro/specs`, `.kiro/steering`, `.kiro/hooks` | Present and tracked |
| Working application URL | `jsarena.com`, see `docs/deployment.md` | Not deployed |
| Feature description | `README.md` and the summary below | Draft below |
| How Kiro was used | `docs/kiro-development-log.md` and the summary below | Draft below |
| Demo video under three minutes, public on YouTube | Owner | Not recorded |
| Judge credentials | None needed: play works without an account | Nothing to provide |

## Feature summary (draft)

JS Arena teaches the JavaScript that scares people by letting them repair haunted monsters. In Learn, each monster has one bug. The player runs it, watches the replay and turn log show exactly where it goes wrong, takes escalating hints, and fixes it. In Battle, the repaired strategy and the same procedurally generated monster fight built-in opponents, and every match can be replayed turn by turn.

The costume is functional. A monster's expression and pose react to what its code just did: confused at a blocked move, stunned by an error, focused on an attack. That makes a bug visible before the player reads the log. Looks never change the rules.

Player code runs in QuickJS compiled to WebAssembly, inside a Web Worker, with hard limits on time, memory, stack, result size, and logs. An endless loop freezes only the monster, never the page.

## How Kiro was used (draft)

- **Specs:** `.kiro/specs/` holds requirements, designs, and tasks for the arena core, sandbox, procedural appearance, the Learn-to-Battle journey, persistence and deployment, and release readiness.
- **Steering:** product, engineering, and untrusted-code rules in `.kiro/steering/` kept every session inside the same boundaries.
- **Hooks:** engine specs run when engine files are saved, and lesson content checks run when lesson files are saved.
- **Sub-agents and MCP:** sub-agents ran read-only reviews, and the BrowserOS MCP server was used to walk every flow in a real browser.
- **Corrections:** the development log records where the owner corrected the agent and where specs and browser walks caught real defects.

## Before submitting

1. The owner authorizes the commit history, the public repository, and the deployment.
2. Deploy, then run `pnpm e2e` against the preview.
3. Record the release in `docs/release.md`, then run `pnpm check:release` until it passes.
4. Tag the submitted commit with the date and keep that deployment unchanged.
5. Record the video and fill in the submission form.
