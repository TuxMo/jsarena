# Arena core — Tasks

- [x] 1. Contracts: actions, decisions, events, state, view, versions (Req 1, 2, 4)
- [x] 2. Position, board, seeded random with specs (Req 1, 6)
- [x] 3. Rules: move, blocked move, trap, attack, rejected attack, defeat, invalid, fault (Req 2)
- [x] 4. Reducer and property spec: events reproduce state (Req 5.2)
- [x] 5. View builder: detached, ordered by ID, distances (Req 4)
- [x] 6. Match loop with referee and round cap; duel referee (Req 3)
- [x] 7. Determinism property spec: same seed and actions → same events (Req 6)
- [x] 8. Replay record and frame reconstruction; version check (Req 5)

Note: tasks 1–7 were implemented before their specs and then specified after the fact; see `docs/kiro-development-log.md`.
