import type { ApiClient } from "../../../../app/api/client";
import { type BotPage, PublishedItems } from "../../../../app/api/endpoints/published";
import EN from "../../../../core/ui/locale/en.json";
import type { PublishIdentity } from "../../publish/identity/identity";

export type UpdaterParts = {
  readonly client: ApiClient;
  readonly bot: BotPage;
};

export class BotUpdater {
  constructor(private readonly parts: UpdaterParts) {}
  async save(identity: PublishIdentity): Promise<string> {
    const { client, bot } = this.parts;
    const body = { ...identity.record(), appearance: bot.appearance, visibility: bot.visibility };
    const outcome = await client.call(PublishedItems.API.edit(bot.id, body));
    return outcome.fold(
      () => EN.published.editSaved,
      (failure) => failure.message(),
    );
  }
}
