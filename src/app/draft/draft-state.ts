import { AppearanceGenerator } from "../../core/appearance/generator";
import type { Draft } from "../../core/storage/draft";
import type { DraftMoment } from "./draft-clock";
import { DraftControls } from "./draft-controls";
import type { DraftSender } from "./draft-sender";
import type { DraftSource } from "./draft-source";
import type { LoadedDraft } from "./loaded-draft";
import { RerollMemory } from "./reroll-memory";

export type DraftTransition = (state: ReadyDraft, moment: DraftMoment) => ReadyDraft;

export abstract class DraftState {
  arrived(loaded: LoadedDraft): DraftState {
    return new ReadyDraft(loaded, RerollMemory.NONE);
  }
  abstract apply(transition: DraftTransition, moment: DraftMoment): DraftState;
  abstract persist(): void;
  abstract controls(source: DraftSource, sender: DraftSender): DraftControls | undefined;
}

export class EmptyDraft extends DraftState {
  static readonly START = new EmptyDraft();
  apply(): DraftState {
    return this;
  }
  persist(): void {
    return;
  }
  controls(): DraftControls | undefined {
    return undefined;
  }
}

export class ReadyDraft extends DraftState {
  constructor(
    private readonly loaded: LoadedDraft,
    private readonly memory: RerollMemory,
  ) {
    super();
  }
  apply(transition: DraftTransition, moment: DraftMoment): DraftState {
    return transition(this, moment);
  }
  persist(): void {
    this.loaded.persist();
  }
  controls(source: DraftSource, sender: DraftSender): DraftControls | undefined {
    return this.loaded.shows(source) ? new DraftControls(this, sender) : undefined;
  }
  draft(): Draft {
    return this.loaded.draft();
  }
  canUndoReroll(): boolean {
    return this.memory.canUndo();
  }
  changed(change: (loaded: LoadedDraft) => LoadedDraft): ReadyDraft {
    return new ReadyDraft(change(this.loaded), this.memory);
  }
  adopted(change: (loaded: LoadedDraft) => LoadedDraft): ReadyDraft {
    return new ReadyDraft(change(this.loaded), RerollMemory.NONE);
  }
  rerolled(moment: DraftMoment): ReadyDraft {
    const current = this.loaded.appearance();
    const next = AppearanceGenerator.CURRENT.reroll(current, moment.entropy());
    return new ReadyDraft(
      this.loaded.reappeared(next, moment.now()),
      this.memory.remembering(current),
    );
  }
  undone(moment: DraftMoment): ReadyDraft {
    return new ReadyDraft(this.memory.undo(this.loaded, moment.now()), RerollMemory.NONE);
  }
}
