import type { BotPage } from "../../../../app/api/endpoints/published";
import type { Services } from "../../../../app/services/services";
import { type Draft, LocalDraft } from "../../../../core/storage/draft";

export type StartServices = Pick<Services, "drafts" | "profile" | "now" | "newId">;

export class ForkedDraft {
  constructor(
    private readonly services: StartServices,
    private readonly bot: BotPage,
  ) {}

  async record(source: string): Promise<Draft> {
    const { profile, now } = this.services;
    const strategy = { language: this.bot.language, source };
    const fresh = LocalDraft.fresh(strategy, await profile.appearance(), now()).record();
    const forked = LocalDraft.of(fresh).withFork({
      itemId: this.bot.id,
      revision: this.bot.revision,
    });
    return forked.record();
  }
}
