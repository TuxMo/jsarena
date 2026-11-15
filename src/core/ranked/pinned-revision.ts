import { Revision } from "../publish/revision";
import { IdentifierShape } from "../shape/text";
import type { Listing } from "../visibility/listing";
export type PinnedFields = { readonly itemId: string; readonly revision: number };
export class PinnedRevision {
  private static readonly INVALID_MESSAGE = "Pinned item identifier is not valid.";
  readonly #itemId: string;
  readonly #revision: Revision;
  constructor(itemId: string, revision: number) {
    const parsed = new IdentifierShape().parse(itemId);
    if (!parsed.isAccepted()) {
      throw new RangeError(PinnedRevision.INVALID_MESSAGE);
    }
    this.#itemId = itemId;
    this.#revision = Revision.of(revision);
  }
  equals(other: PinnedRevision): boolean {
    return this.#itemId === other.#itemId && this.#revision.equals(other.#revision);
  }
  isCurrentIn(listing: Listing): boolean {
    return listing.isOnLadderAt(this.#revision.value());
  }
  record(): PinnedFields {
    return { itemId: this.#itemId, revision: this.#revision.value() };
  }
}
