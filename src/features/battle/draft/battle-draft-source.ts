import type { DraftSource } from "../../../app/draft/draft-source";
import type { Services } from "../../../app/services/services";
import type { Draft } from "../../../core/storage/draft";
import { StarterDraft } from "./starter-draft";

export type BattleDraftParts = Pick<Services, "drafts" | "profile" | "now">;
export type BattleDraftTerms = {
  readonly draftId: string;
  readonly carried: Draft | undefined;
};

export class BattleDraftSource implements DraftSource {
  constructor(
    private readonly terms: BattleDraftTerms,
    private readonly parts: BattleDraftParts,
  ) {}

  async load(): Promise<Draft | undefined> {
    const { drafts } = this.parts;
    const { draftId, carried } = this.terms;
    return (await drafts.battleDraft(draftId)) ?? carried;
  }

  save(draft: Draft): Promise<boolean> {
    const { drafts } = this.parts;
    return drafts.saveBattleDraft(this.terms.draftId, draft);
  }

  fallback(): Promise<Draft> {
    return new StarterDraft(this.parts).fallback();
  }
}
