import type { DraftSource } from "../../../app/draft/draft-source";
import type { Services } from "../../../app/services/services";
import type { Lesson } from "../../../core/challenges/catalog";
import { type Draft, LocalDraft } from "../../../core/storage/draft";
export type LessonDraftParts = Pick<Services, "drafts" | "profile" | "now">;
export class LessonDraftSource implements DraftSource {
  constructor(
    private readonly lesson: Lesson,
    private readonly parts: LessonDraftParts,
  ) {}
  load(): Promise<Draft | undefined> {
    const { challenge, variant } = this.lesson;
    const { drafts } = this.parts;
    return drafts.learnDraft(challenge.id, variant.language);
  }
  save(draft: Draft): Promise<boolean> {
    const { challenge } = this.lesson;
    const { drafts } = this.parts;
    return drafts.saveLearnDraft(challenge.id, draft);
  }
  async fallback(): Promise<Draft> {
    const { variant } = this.lesson;
    const { profile, now } = this.parts;
    const strategy = { language: variant.language, source: variant.starter };
    return LocalDraft.fresh(strategy, await profile.appearance(), now()).record();
  }
}
