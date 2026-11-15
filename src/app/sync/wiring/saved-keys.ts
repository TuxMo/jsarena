import type { SavedListener } from "../../../core/storage/saved-listener";
import { SyncKeyShape } from "../../../core/versions/sync-key";
export interface ChangeTarget {
  changed(key: string): Promise<void>;
}
export class SavedKeys {
  readonly #target: () => ChangeTarget;
  constructor(target: () => ChangeTarget) {
    this.#target = target;
  }
  readonly saved: SavedListener = (key) => {
    if (new SyncKeyShape().accepts(key)) {
      void this.#target().changed(key);
    }
  };
}
