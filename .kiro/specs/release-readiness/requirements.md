# Release readiness — Requirements

Source: `docs/PROJECT-RULES.md` "Release checks to implement" and `docs/BUILD-SPEC.md` section 15.

1. `pnpm check:release` SHALL report, without modifying or publishing anything:
   - substantive `.kiro` files are tracked and none are ignored;
   - the manifest, README, entry point, Learn and Battle routes, license, notices, provenance, setup guide, player API, and challenge-authoring guide exist;
   - documented build, typecheck, lint, and coverage commands pass;
   - no placeholder submission URLs or credential-shaped text are tracked;
   - the release commit, engine version, and deployment identifier are recorded in `docs/release.md`.
2. Each failure SHALL name what is missing.
3. THE command SHALL state that originality, licensing, real Kiro use, eligibility, public access, documentation quality, and video accuracy need human review.
