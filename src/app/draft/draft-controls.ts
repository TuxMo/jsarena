import type { AppearanceIdentity } from "../../core/contracts/appearance";
import type { Strategy } from "../../core/contracts/strategy";
import type { Draft } from "../../core/storage/draft";
import type { DraftSender } from "./draft-sender";
import type { ReadyDraft } from "./draft-state";

export class DraftControls {
  constructor(
    private readonly state: ReadyDraft,
    private readonly sender: DraftSender,
  ) {}
  draft(): Draft {
    return this.state.draft();
  }
  strategy(): Strategy {
    const { strategy } = this.draft();
    return strategy;
  }
  appearance(): AppearanceIdentity {
    const { appearance } = this.draft();
    return appearance;
  }
  canUndoReroll(): boolean {
    return this.state.canUndoReroll();
  }
  edit(text: string): void {
    this.sender.send((state, moment) => state.changed((draft) => draft.edited(text, moment.now())));
  }
  replace(text: string): void {
    this.sender.send((state, moment) =>
      state.changed((draft) => draft.replaced(text, moment.now())),
    );
  }
  restore(): void {
    this.sender.send((state, moment) => state.changed((draft) => draft.restored(moment.now())));
  }
  adopt(strategy: Strategy, appearance: AppearanceIdentity): void {
    this.sender.send((state, moment) =>
      state.adopted((draft) => draft.adopted(strategy, appearance, moment.now())),
    );
  }
  adoptAppearance(appearance: AppearanceIdentity): void {
    this.adopt(this.strategy(), appearance);
  }
  reroll(): void {
    this.sender.send((state, moment) => state.rerolled(moment));
  }
  undoReroll(): void {
    this.sender.send((state, moment) => state.undone(moment));
  }
}
