import { Challenges } from "@src/core/challenges/catalog";
import type { ChallengeRun, FixtureResult } from "@src/core/challenges/evaluate";
import { Hero } from "@src/core/challenges/objectives";
import type { TrackLesson } from "@src/core/challenges/track-catalog";
import { TracksRegistry } from "@src/core/challenges/track-types";
import type { Challenge, ChallengeReasonName, LessonVariant } from "@src/core/challenges/types";
import { Language } from "@src/core/contracts/strategy";
import { ReplayBuilder } from "@src/core/replay/record";
import { specActor, specArena } from "./arena";

function allChallenges(): Challenges {
  return Challenges.createAll();
}

export function javascriptVariant(challenge: Challenge): LessonVariant {
  const variant = allChallenges().variantFor(challenge, Language.JAVASCRIPT.name);
  if (variant === undefined) {
    throw new Error(`${challenge.id} has no JavaScript variant`);
  }
  return variant;
}

export function javascriptLesson(challenge: Challenge = allChallenges().all()[0]): TrackLesson {
  const track = TracksRegistry.INSTANCE.getLessonTrack(challenge.id);
  if (!track) {
    throw new Error(`No track found for lesson ${challenge.id}`);
  }
  const variant = javascriptVariant(challenge);
  return { challenge, variant, track };
}

export function javascriptTrackLesson(
  challenge: Challenge = allChallenges().all()[0],
): TrackLesson {
  return javascriptLesson(challenge);
}

export type FixtureOutcome = {
  readonly fixtureId: string;
  readonly title: string;
  readonly passed: boolean;
  readonly reason: ChallengeReasonName;
};

export function specFixtureResult(outcome: FixtureOutcome): FixtureResult {
  const initial = specArena(["..."], [specActor(Hero.ACTOR.id, { x: 0, y: 0 })]);
  const verdict = { passed: outcome.passed, reason: outcome.reason };
  const replay = new ReplayBuilder({
    scenario: { id: `spec/${outcome.fixtureId}`, version: 1 },
    seed: 1,
    combatants: [
      {
        actorId: Hero.ACTOR.id,
        role: "player",
        appearance: {
          seed: 1,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
      },
    ],
    match: { initial, turns: [], final: initial, verdict },
  }).build();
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
