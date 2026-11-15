# Product

JS Arena is one browser app with Learn (Haunted Runtime) and Battle (Monster Pit) modes sharing one headless engine. Target: Kiroween Costume Contest.

- Read `docs/BUILD-SPEC.md` for scope and `docs/PROJECT-RULES.md` for policy before non-trivial work.
- Core play works anonymously with local saves. Optional Google sign-in, cloud sync, publishing, the gallery, ranked play, the leaderboard, and moderation run in one Cloudflare Worker with D1. Server-side re-checks, private strategies, and deployment are deferred.
- Player-facing text is about learning and gameplay, not infrastructure.
- Appearance is cosmetic only. All silhouettes share identical gameplay rules.
- Local results are labeled local/unverified.
