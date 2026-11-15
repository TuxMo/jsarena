import type { AppearanceIdentity } from "../../core/contracts/appearance";
import type { Strategy } from "../../core/contracts/strategy";
import { type Draft, LocalDraft } from "../../core/storage/draft";
import type { DraftSlot } from "./draft-slot";
import type { DraftSource } from "./draft-source";

export class LoadedDraft {
  constructor(
    private readonly slot: DraftSlot,
    private readonly stored: Draft,
  ) {}
  shows(source: DraftSource): boolean {
    return this.slot.shows(source);
  }
  draft(): Draft {
    return this.stored;
  }
  appearance(): AppearanceIdentity {
    return this.stored.appearance;
  }
  persist(): void {
    this.slot.save(this.stored);
  }
  edited(text: string, now: number): LoadedDraft {
    return this.with(LocalDraft.of(this.stored).edited(text, now));
  }
  replaced(text: string, now: number): LoadedDraft {
    return this.with(LocalDraft.of(this.stored).withSource(text, now));
  }
  restored(now: number): LoadedDraft {
    return this.with(LocalDraft.of(this.stored).restoredPrevious(now));
  }
  adopted(strategy: Strategy, appearance: AppearanceIdentity, now: number): LoadedDraft {
    const swapped = LocalDraft.of(this.stored).withStrategy(strategy, now);
    return this.with(swapped.withAppearance(appearance, now));
  }
  reappeared(appearance: AppearanceIdentity, now: number): LoadedDraft {
    return this.with(LocalDraft.of(this.stored).withAppearance(appearance, now));
  }
  private with(local: LocalDraft): LoadedDraft {
    return new LoadedDraft(this.slot, local.record());
  }
}
