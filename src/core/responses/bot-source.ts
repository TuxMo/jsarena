import type { ParsedOf } from "../shape/shape";
import type { BotPageView } from "./gallery";
import type { ChallengeOfferResponse } from "./match";

export type OfferedOpponent = ParsedOf<ChallengeOfferResponse>["opponent"];
export type BotSourceViews<Shown> = {
  readonly published: (source: string) => Shown;
  readonly withheld: () => Shown;
};
export class BotSource {
  static of(bot: BotPageView | OfferedOpponent): BotSource {
    return new BotSource("source" in bot ? bot.source : undefined);
  }
  private constructor(private readonly text: string | undefined) {}
  show<Shown>(views: BotSourceViews<Shown>): Shown {
    return this.text === undefined ? views.withheld() : views.published(this.text);
  }
}
