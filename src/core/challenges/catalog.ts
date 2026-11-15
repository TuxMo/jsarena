import type { LanguageId } from "../contracts/strategy";
import { BlindHunter } from "./lessons/blind-hunter";
import { EndlessPatrol } from "./lessons/endless-patrol";
import { WanderingSkeleton } from "./lessons/wandering-skeleton";
import type { Challenge, LessonVariant } from "./types";
export type Lesson = { readonly challenge: Challenge; readonly variant: LessonVariant };
export type ChallengeList = readonly [Challenge, ...Challenge[]];
export class Challenges {
  static readonly ALL = new Challenges([
    new WanderingSkeleton().challenge(),
    new EndlessPatrol().challenge(),
    new BlindHunter().challenge(),
  ]);
  private constructor(private readonly members: ChallengeList) {}
  all(): ChallengeList {
    return this.members;
  }
  find(id: string | undefined): Challenge | undefined {
    return this.members.find((challenge) => challenge.id === id);
  }
  variantFor(challenge: Challenge, language: LanguageId): LessonVariant | undefined {
    const { variants } = challenge;
    return variants.find((variant) => variant.language === language);
  }
  lesson(id: string | undefined, language: LanguageId): Lesson | undefined {
    const challenge = this.find(id);
    const variant = challenge && this.variantFor(challenge, language);
    return challenge && variant && { challenge, variant };
  }
}
