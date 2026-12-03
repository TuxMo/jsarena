# Demo recording script

Target: under 3 minutes. Costume Contest category — Kiroween hackathon.
No music. No trademarked assets. Record at 1280 × 900 or higher, export at 1080p.

The automation script at `scripts/demo/record.ts` drives every click and waits.
Run it against the production build on `jsarena.com`, or locally against `pnpm preview`.
Narration is laid in post; the UI tells the story on screen without it.

---

## Segment breakdown

| # | Segment | Approx. duration |
|---|---|---|
| 1 | Landing | 10 s |
| 2 | A lesson: run, fail, read the log | 35 s |
| 3 | Hints and fix | 30 s |
| 4 | The safety demo — endless loop | 20 s |
| 5 | Try in Battle — same monster carries over | 20 s |
| 6 | Run a match, replay it | 30 s |
| 7 | The gallery and lesson tracks | 15 s |
| **Total** | | **~2 min 40 s** |

---

## Narration (read while the automation runs)

Record narration separately and sync to the screen. Keep pace with the automation pauses below.

### 1 — Landing (0:00)
> JS Arena. Two modes. One engine. Your code runs the monster.

### 2 — Lesson: run and fail (0:10)
> This is The Wandering Skeleton. Its strategy has one bug —
> it steps onto traps. Run it and watch exactly where it breaks.
> *(pause while the run plays)*
> The turn log shows what happened. It walked straight onto a trap.

### 3 — Hints and fix (0:45)
> Three escalating hints. The first nudges the concept.
> *(click Show a hint — pause)*
> The second gets more concrete.
> *(click Show a hint — pause)*
> The third gives the exact line.
> Fix it in the editor. Run again.
> *(run plays, lesson completes)*
> Done.

### 4 — Safety (1:15)
> Lessons two and three cover loops and filtering.
> Here is what a non-terminating loop looks like in JS Arena.
> *(navigate to Endless Patrol, play)*
> The strategy ran out of time. Only the monster froze. The page kept working.
> Player code runs in QuickJS inside a Web Worker — a hard limit, independent cancellation.

### 5 — Try in Battle (1:35)
> Take that fixed strategy into the arena.
> Same monster — same seed, same look.
> *(Try in Battle click, Battle page loads)*
> The strategy came along. The monster came along.

### 6 — Match and replay (1:55)
> Pick an opponent. Run.
> *(match runs)*
> Step through the replay. Every turn, every decision, every attack is here.
> *(step a few turns, then autoplay)*

### 7 — Gallery and tracks (2:25)
> Three lesson tracks — JavaScript semantics, algorithms, bot architecture.
> Forty-four lessons. The gallery shows published strategies from other players.
> No account needed to learn or fight.

---

## Automation script

`scripts/demo/record.ts` — run with `pnpm tsx scripts/demo/record.ts`

This is **not** a test. It drives a visible Chrome window so your screen recorder can capture it.
Set your recorder to capture the Chrome window at the resolution you want before you start.

```sh
# Against the live site
BASE_URL=https://jsarena.com node scripts/demo/record.ts

# Against a local production build
pnpm build && pnpm preview &
node scripts/demo/record.ts
```

Node 26 strips TypeScript natively — no extra tooling needed. If your shell's default Node is older, prefix with the nvm path: `~/.nvm/versions/node/v26.13.0/bin/node scripts/demo/record.ts`.
