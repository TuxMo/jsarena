import type { BotPage } from "../../../../app/api/endpoints/published";
import { DraftLink } from "../../../../app/routes/battle-link";
import type { FlagControls } from "../../../../app/state/flag";
import type { StartFromBot } from "./from-bot";

export class StartAction {
  constructor(
    private readonly copy: StartFromBot,
    private readonly navigate: (path: string) => void,
  ) {}

  async run(bot: BotPage, failure: FlagControls): Promise<void> {
    const outcome = await this.copy.copy(bot);
    outcome.show({
      copied: (draftId) => {
        failure.lower();
        this.navigate(new DraftLink(draftId).path());
      },
      notCopied: () => failure.raise(),
    });
  }
}
