import EN from "../../core/ui/locale/frame.en.json";
import { VocabularyTerm } from "../../core/vocabulary/terms";

type StatusName = keyof typeof EN.sync.statuses;

export class SyncStatus extends VocabularyTerm<StatusName> {
  private static readonly COPY = EN.sync.statuses;
  static readonly SYNCED = new SyncStatus("synced", SyncStatus.COPY.synced);
  static readonly SYNCING = new SyncStatus("syncing", SyncStatus.COPY.syncing);
  static readonly FAILED = new SyncStatus("failed", SyncStatus.COPY.failed);
  static readonly OFFLINE = new SyncStatus("offline", SyncStatus.COPY.offline);

  private constructor(
    name: StatusName,
    private readonly words: string,
  ) {
    super(name);
  }

  text(): string {
    return this.words;
  }
}

export type StatusListener = (status: SyncStatus) => void;

export class StatusFeed {
  #current = SyncStatus.SYNCED;
  readonly #listeners = new Set<StatusListener>();

  current(): SyncStatus {
    return this.#current;
  }

  set(status: SyncStatus): void {
    if (!status.equals(this.#current)) {
      this.#announce(status);
    }
  }

  subscribe(listener: StatusListener): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  #announce(status: SyncStatus): void {
    this.#current = status;
    for (const listener of this.#listeners) {
      listener(status);
    }
  }
}
