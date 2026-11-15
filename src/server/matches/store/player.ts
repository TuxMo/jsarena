import type { AccountId } from "../../../core/identity/account-id";
import { OwnerStatus } from "../../../core/visibility/facts";
import type { StandingFacts } from "../../../core/visibility/unclaimed-player";
import type { Bot } from "./bot";

export class Player {
  constructor(
    private readonly identity: AccountId,
    private readonly standing: StandingFacts,
  ) {}

  account(): AccountId {
    return this.identity;
  }

  hasHandle(): boolean {
    return this.standing.handle !== null;
  }

  isActive(): boolean {
    return this.standing.status === OwnerStatus.ACTIVE.name;
  }

  owns(bot: Bot): boolean {
    return bot.isOwnedBy(this.identity);
  }

  sourceOf(bot: Bot) {
    return bot.sourceFor(this.identity);
  }
}
