import {
  type ItemFacts,
  Lifecycle,
  Lifecycles,
  Moderation,
  Moderations,
  Visibilities,
  Visibility,
} from "./facts";
export class ItemStanding {
  constructor(private readonly facts: ItemFacts) {}
  isPublic(): boolean {
    return Visibility.PUBLIC.equals(Visibilities.ALL.termNamed(this.facts.visibility));
  }
  isOpen(): boolean {
    return this.isLive() && this.isVisible();
  }
  isOwnedBy(accountId: string | undefined): boolean {
    return this.facts.ownerId === accountId;
  }
  isAtRevision(revision: number): boolean {
    return this.facts.currentRevision === revision;
  }
  isReachableBy(accountId: string | undefined): boolean {
    return this.isOpen() || (this.isLive() && this.isOwnedBy(accountId));
  }
  private isLive(): boolean {
    return Lifecycle.ACTIVE.equals(Lifecycles.ALL.termNamed(this.facts.lifecycle));
  }
  private isVisible(): boolean {
    return Moderation.VISIBLE.equals(Moderations.ALL.termNamed(this.facts.moderation));
  }
}
