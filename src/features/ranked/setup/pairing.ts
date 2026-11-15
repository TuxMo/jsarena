import type { BotPage } from "../../../app/api/endpoints/published";
import { BotSource } from "../../../core/responses/bot-source";
import type { RankedAttempt } from "../duel/challenge";
import type { OwnItem } from "./options";

export type PairingViews<Shown> = {
  readonly ready: (attempt: RankedAttempt) => Shown;
  readonly withheld: () => Shown;
};

export class RankedPairing {
  constructor(
    private readonly bot: BotPage,
    private readonly own: OwnItem,
  ) {}

  show<Shown>(opponentId: string, views: PairingViews<Shown>): Shown {
    return BotSource.of(this.bot).show({
      published: (source) => views.ready(this.attemptWith(source, opponentId)),
      withheld: views.withheld,
    });
  }

  private attemptWith(source: string, opponentId: string): RankedAttempt {
    const strategy = { language: this.bot.language, source };
    const { id, appearance } = this.own;
    return { ownItemId: id, opponentItemId: opponentId, strategy, appearance };
  }
}
