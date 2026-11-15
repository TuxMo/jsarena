import type { BotPage } from "../../../../app/api/endpoints/published";
import { BotSource } from "../../../../core/responses/bot-source";
import { ForkedDraft, type StartServices } from "./forked-draft";

export type CopyViews<Shown> = {
  readonly copied: (draftId: string) => Shown;
  readonly notCopied: () => Shown;
};

export abstract class CopyOutcome {
  abstract show<Shown>(views: CopyViews<Shown>): Shown;
}

export class Copied extends CopyOutcome {
  constructor(private readonly draftId: string) {
    super();
  }

  show<Shown>(views: CopyViews<Shown>): Shown {
    return views.copied(this.draftId);
  }
}

export class NotCopied extends CopyOutcome {
  show<Shown>(views: CopyViews<Shown>): Shown {
    return views.notCopied();
  }
}

export class StartFromBot {
  readonly #services: StartServices;

  constructor(services: StartServices) {
    this.#services = services;
  }

  copy(bot: BotPage): Promise<CopyOutcome> {
    return BotSource.of(bot).show<Promise<CopyOutcome>>({
      published: (source) => this.#save(bot, source),
      withheld: () => Promise.resolve(new NotCopied()),
    });
  }

  async #save(bot: BotPage, source: string): Promise<CopyOutcome> {
    const draftId = this.#services.newId();
    const draft = await new ForkedDraft(this.#services, bot).record(source);
    const { drafts } = this.#services;
    const saved = await drafts.saveBattleDraft(draftId, draft);
    return saved ? new Copied(draftId) : new NotCopied();
  }
}
