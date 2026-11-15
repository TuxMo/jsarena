import { PublishProblem } from "../problems/code";
import {
  type ItemFacts,
  type OwnerStatusName,
  Visibility,
  type VisibilityName,
} from "../visibility/facts";
import { Listing } from "../visibility/listing";

export type ForkValidation =
  | { readonly ok: true }
  | { readonly ok: false; readonly code: typeof PublishProblem.FORK_INVALID };
export type ForkTargetFacts = { readonly visibility: VisibilityName };
export type ForkSourceFacts = ItemFacts & {
  readonly ownerStatus: OwnerStatusName;
  readonly itemId: string;
  readonly handle: string;
};
export type ForkView =
  | { readonly link: { readonly itemId: string; readonly handle: string } }
  | { readonly unavailable: true };

export class ForkTarget {
  constructor(private readonly facts: ForkTargetFacts | undefined) {}

  validate(): ForkValidation {
    const valid = this.facts?.visibility === Visibility.PUBLIC.name;
    return valid ? { ok: true } : { ok: false, code: PublishProblem.FORK_INVALID };
  }
}

export class ForkSource {
  constructor(private readonly facts: ForkSourceFacts | undefined) {}

  view(): ForkView {
    const facts = this.facts;
    if (facts === undefined || !this.isAvailable(facts)) {
      return { unavailable: true };
    }
    return { link: { itemId: facts.itemId, handle: facts.handle } };
  }

  private isAvailable(facts: ForkSourceFacts): boolean {
    const listing = new Listing(facts, { status: facts.ownerStatus });
    return listing.isListed();
  }
}
