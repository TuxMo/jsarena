import { CHALLENGES, type Lesson, variantFor } from "@src/core/challenges/catalog";
import type { ChallengeRun, FixtureResult } from "@src/core/challenges/evaluate";
import { HERO_ID } from "@src/core/challenges/objectives";
import type { Challenge, ChallengeReason, LessonVariant } from "@src/core/challenges/types";
import { LANGUAGES } from "@src/core/contracts/strategy";
import { createReplay } from "@src/core/replay/record";
import { specActor, specArena } from "./arena";

export function javascriptVariant(challenge: Challenge): LessonVariant {
  const variant = variantFor(challenge, LANGUAGES.javascript);
  if (variant === undefined) {
    throw new Error(`${challenge.id} has no JavaScript variant`);
  }
  return variant;
}

export function javascriptLesson(challenge: Challenge = CHALLENGES[0]): Lesson {
  return { challenge, variant: javascriptVariant(challenge) };
}

export type FixtureOutcome = {
  readonly fixtureId: string;
  readonly title: string;
  readonly passed: boolean;
  readonly reason: ChallengeReason;
};

export function specFixtureResult(outcome: FixtureOutcome): FixtureResult {
  const initial = specArena(["..."], [specActor(HERO_ID, { x: 0, y: 0 })]);
  const verdict = { passed: outcome.passed, reason: outcome.reason };
  const replay = createReplay({
    scenario: { id: `spec/${outcome.fixtureId}`, version: 1 },
    seed: 1,
    combatants: [
      { actorId: HERO_ID, role: "player", appearance: { seed: 1, generatorVersion: 1 } },
    ],
    match: { initial, turns: [], final: initial, verdict },
  });
  return { fixtureId: outcome.fixtureId, title: outcome.title, verdict, replay };
}

export function specChallengeRun(outcomes: readonly FixtureOutcome[]): ChallengeRun {
  const results = outcomes.map(specFixtureResult);
  return { passed: results.every((result) => result.verdict.passed), results };
}

export const PASSED_CRYPT: FixtureOutcome = {
  fixtureId: "crypt",
  title: "The crypt",
  passed: true,
  reason: "reached-exit",
};

export const FAILED_EDGE: FixtureOutcome = {
  fixtureId: "edge",
  title: "The edge of the map",
  passed: false,
  reason: "stepped-on-trap",
};
