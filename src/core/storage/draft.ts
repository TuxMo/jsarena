import type { AppearanceIdentity } from "../contracts/appearance";
import type { Strategy } from "../contracts/strategy";
import type { ForkSource } from "../versions/draft";
export class DraftSchema {
  static readonly CURRENT = new DraftSchema(2);
  private constructor(private readonly number: number) {}
  version(): number {
    return this.number;
  }
}
export class HistoryLimit {
  static readonly STANDARD = new HistoryLimit(10);
  private constructor(private readonly entries: number) {}
  count(): number {
    return this.entries;
  }
}
export type Draft = {
  readonly schemaVersion: number;
  readonly strategy: Strategy;
  readonly appearance: AppearanceIdentity;
  readonly updatedAt: number;
  readonly history: readonly Strategy[];
  readonly forkSource?: ForkSource;
};
export class LocalDraft {
  readonly #record: Draft;
  private constructor(record: Draft) {
    this.#record = record;
  }
  static fresh(strategy: Strategy, appearance: AppearanceIdentity, now: number): LocalDraft {
    const schemaVersion = DraftSchema.CURRENT.version();
    return new LocalDraft({ schemaVersion, strategy, appearance, updatedAt: now, history: [] });
  }
  static of(record: Draft): LocalDraft {
    return new LocalDraft(record);
  }
  record(): Draft {
    return this.#record;
  }
  edited(source: string, now: number): LocalDraft {
    const strategy = { ...this.#record.strategy, source };
    return this.#changed({ strategy }, now);
  }
  withSource(source: string, now: number): LocalDraft {
    return this.withStrategy({ ...this.#record.strategy, source }, now);
  }
  withStrategy(strategy: Strategy, now: number): LocalDraft {
    const { strategy: current, history } = this.#record;
    const unchanged = strategy.language === current.language && strategy.source === current.source;
    const kept = [current, ...history].slice(0, HistoryLimit.STANDARD.count());
    return unchanged ? this : this.#changed({ strategy, history: kept }, now);
  }
  restoredPrevious(now: number): LocalDraft {
    const [previous, ...older] = this.#record.history;
    return previous === undefined
      ? this
      : this.#changed({ strategy: previous, history: older }, now);
  }
  withAppearance(appearance: AppearanceIdentity, now: number): LocalDraft {
    return this.#changed({ appearance }, now);
  }
  withFork(forkSource: ForkSource): LocalDraft {
    return new LocalDraft({ ...this.#record, forkSource });
  }
  #changed(changes: Partial<Draft>, now: number): LocalDraft {
    return new LocalDraft({ ...this.#record, ...changes, updatedAt: now });
  }
}
