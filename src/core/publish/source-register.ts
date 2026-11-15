import { DuplicateSource, NoChange } from "./refusals";
import type { SourceHash } from "./source-hash";

export class SourceRegister {
  readonly #ownerId: string;

  constructor(ownerId: string) {
    this.#ownerId = ownerId;
  }

  decide(hash: SourceHash, holder: string | undefined, latest: SourceHash | undefined): void {
    if (hash.equals(latest)) {
      throw new NoChange();
    }
    if (holder !== undefined && holder !== this.#ownerId) {
      throw new DuplicateSource();
    }
  }
}
