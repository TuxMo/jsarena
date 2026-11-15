import type { Challenge, LessonVariant } from "../types";
export type GuestCode = { readonly starter: string; readonly solution: string };
type LessonContent = Omit<Challenge, "variants"> & {
  readonly variants: readonly Omit<LessonVariant, "starter" | "solution">[];
};
export interface ChallengeSource {
  challenge(): Challenge;
}
export class LessonRecord implements ChallengeSource {
  constructor(
    private readonly content: object,
    private readonly code: GuestCode,
  ) {}
  challenge(): Challenge {
    const content = this.content as LessonContent;
    const { variants } = content;
    const merged = variants.map((variant) => ({ ...variant, ...this.code }));
    return { ...content, variants: merged } as unknown as Challenge;
  }
}
