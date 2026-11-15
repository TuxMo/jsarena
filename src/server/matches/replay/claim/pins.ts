import type { Pinning } from "../../../../core/ranked/challenge";
import { type PinnedFields, PinnedRevision } from "../../../../core/ranked/pinned-revision";

export class ReplayPins {
  constructor(
    private readonly challenger: PinnedFields,
    private readonly opponent: PinnedFields,
  ) {}

  pinning(): Pinning {
    return { challenger: this.pinned(this.challenger), opponent: this.pinned(this.opponent) };
  }

  private pinned({ itemId, revision }: PinnedFields): PinnedRevision {
    return new PinnedRevision(itemId, revision);
  }
}
