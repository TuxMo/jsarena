import { type ItemFacts, type OwnerFacts, OwnerStatus, OwnerStatuses } from "./facts";
import { ItemStanding } from "./standing";
export class Listing {
  private readonly standing: ItemStanding;
  constructor(
    item: ItemFacts,
    private readonly owner: OwnerFacts,
  ) {
    this.standing = new ItemStanding(item);
  }
  isListed(): boolean {
    return this.standing.isPublic() && this.standing.isOpen() && this.isOwnerActive();
  }
  isReachableBy(requester: string | undefined): boolean {
    return this.standing.isReachableBy(requester);
  }
  isOnLadderAt(revision: number): boolean {
    return this.isListed() && this.standing.isAtRevision(revision);
  }
  private isOwnerActive(): boolean {
    return OwnerStatus.ACTIVE.equals(OwnerStatuses.ALL.termNamed(this.owner.status));
  }
}
