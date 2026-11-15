import type { Services } from "../../../app/services/services";
import { Language } from "../../../core/contracts/strategy";
import { type Draft, LocalDraft } from "../../../core/storage/draft";
import starter from "./guest/starter.js?raw";

export type StarterParts = Pick<Services, "profile" | "now">;

export class StarterDraft {
  constructor(private readonly parts: StarterParts) {}

  async fallback(): Promise<Draft> {
    const { profile, now } = this.parts;
    const strategy = { language: Language.JAVASCRIPT.name, source: starter };
    return LocalDraft.fresh(strategy, await profile.appearance(), now()).record();
  }
}
