import type { NavigateFunction } from "react-router";
import { BattleLink } from "../../../app/routes/battle-link";
import type { Services } from "../../../app/services/services";
import type { Lesson } from "../../../core/challenges/catalog";
import { type Draft, LocalDraft } from "../../../core/storage/draft";
export class BattleCarry {
  constructor(
    private readonly services: Services,
    private readonly navigate: NavigateFunction,
  ) {}
  async carry(lessonId: string, draft: Draft): Promise<void> {
    const { drafts } = this.services;
    const draftId = this.services.newId();
    const battleDraft = this.battleDraftFrom(draft);
    await drafts.saveBattleDraft(draftId, battleDraft);
    this.navigate(new BattleLink(draftId, lessonId).path(), { state: { draft: battleDraft } });
  }
  private battleDraftFrom(draft: Draft): Draft {
    const { strategy, appearance } = draft;
    return LocalDraft.fresh(strategy, appearance, this.services.now()).record();
  }
}
export class FirstUse {
  constructor(private readonly used: { current: boolean }) {}
  claim(): boolean {
    const first = !this.used.current;
    this.used.current = true;
    return first;
  }
}
export class LessonCarry {
  constructor(
    private readonly battle: BattleCarry,
    private readonly first: FirstUse,
  ) {}
  async once(lesson: Lesson, draft: Draft): Promise<void> {
    const { challenge } = lesson;
    if (this.first.claim()) {
      await this.battle.carry(challenge.id, draft);
    }
  }
}
