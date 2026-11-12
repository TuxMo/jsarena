import type { LanguageId } from "../contracts/strategy";
import { blindHunter } from "./lessons/blind-hunter";
import { endlessPatrol } from "./lessons/endless-patrol";
import { wanderingSkeleton } from "./lessons/wandering-skeleton";
import type { Challenge, LessonVariant } from "./types";

export const CHALLENGES: readonly [Challenge, ...Challenge[]] = [
  wanderingSkeleton,
  endlessPatrol,
  blindHunter,
];

export function findChallenge(id: string): Challenge | undefined {
  return CHALLENGES.find((challenge) => challenge.id === id);
}
export function variantFor(challenge: Challenge, language: LanguageId): LessonVariant | undefined {
  return challenge.variants.find((variant) => variant.language === language);
}

export type Lesson = { readonly challenge: Challenge; readonly variant: LessonVariant };

export function findLesson(
  challenges: readonly Challenge[],
  id: string | undefined,
  language: LanguageId,
): Lesson | undefined {
  const challenge = challenges.find((candidate) => candidate.id === id);
  if (challenge === undefined) {
    return undefined;
  }
  const variant = variantFor(challenge, language);
  return variant === undefined ? undefined : { challenge, variant };
}
