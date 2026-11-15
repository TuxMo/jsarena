import { botOf } from "@specs/features/gallery/fixtures/bots";
import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { ServiceComposer } from "@src/app/services/composer";
import { type CopyOutcome, StartFromBot } from "@src/features/gallery/bot/start/from-bot";
import { afterEach, describe, expect, it } from "vitest";

afterEach(disposeServices);

const draftIdOf = (outcome: CopyOutcome) =>
  outcome.show<string | undefined>({ copied: (draftId) => draftId, notCopied: () => undefined });
const copiedFlag = (outcome: CopyOutcome) =>
  outcome.show({ copied: () => ({ copied: true }), notCopied: () => ({ copied: false }) });

describe("StartFromBot", () => {
  it("saves a new draft holding the bot's language and source", async () => {
    const services = await specServices();
    const outcome = await new StartFromBot(services).copy(botOf());
    const draftId = draftIdOf(outcome);
    const saved = draftId ? await services.drafts.battleDraft(draftId) : undefined;
    expect(saved?.strategy).toEqual({ language: "javascript", source: botOf().source });
  });

  it("sets the fork source to the revision that was copied", async () => {
    const services = await specServices();
    const outcome = await new StartFromBot(services).copy(botOf({ id: "bot-9", revision: 4 }));
    const draftId = draftIdOf(outcome);
    const saved = draftId ? await services.drafts.battleDraft(draftId) : undefined;
    expect(saved?.forkSource).toEqual({ itemId: "bot-9", revision: 4 });
  });

  it("gives the draft the player's own monster", async () => {
    const services = await specServices();
    const outcome = await new StartFromBot(services).copy(botOf());
    const draftId = draftIdOf(outcome);
    const saved = draftId ? await services.drafts.battleDraft(draftId) : undefined;
    expect(saved?.appearance).toEqual(await services.profile.appearance());
  });

  it("creates nothing when the bot's source is not public", async () => {
    const services = await specServices();
    const { source, ...withheld } = botOf();
    void source;
    const outcome = await new StartFromBot(services).copy(withheld);
    expect(copiedFlag(outcome)).toEqual({ copied: false });
  });

  it("creates nothing when the draft cannot be saved", async () => {
    const services = await new ServiceComposer({ indexedDB: undefined }).compose();
    const outcome = await new StartFromBot(services).copy(botOf());
    expect(copiedFlag(outcome)).toEqual({ copied: false });
  });
});
