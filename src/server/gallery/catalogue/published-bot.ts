import type { BotPageView, EntryView, OwnItemView } from "../../../core/responses/gallery";
import { SourceAccess } from "../../../core/visibility/access";
import { NoEntitlements } from "../../../core/visibility/entitlement";
import type { ItemFacts, OwnerStatusName } from "../../../core/visibility/facts";
import { Listing } from "../../../core/visibility/listing";
import type { LadderRanks } from "../../ladder/ranks";
import { AppearanceJson } from "../appearance-json";
import { ItemCursor } from "../shapes/item-cursor";
import type { ForkLinks } from "./fork-links";

export type BotRow = ItemFacts & {
  readonly id: string;
  readonly displayName: string;
  readonly description: string;
  readonly appearanceJson: string;
  readonly moderationReason: string | null;
  readonly createdAt: Date;
  readonly ownerHandle: string;
  readonly ownerStatus: OwnerStatusName;
  readonly language: string;
  readonly source: string;
  readonly forkItemId: string | null;
  readonly forkRevision: number | null;
  readonly rating: number;
  readonly verifiedMatches: number;
  readonly verifiedWins: number;
};

export class PublishedBot {
  constructor(private readonly row: BotRow) {}
  forkSourceId(): string | null {
    return this.row.forkItemId;
  }
  cursor(): string {
    return ItemCursor.at(this.row.createdAt, this.row.id).text();
  }
  isReachableBy(requester: string | undefined): boolean {
    return new Listing(this.row, { status: this.row.ownerStatus }).isReachableBy(requester);
  }

  entry(links: ForkLinks): EntryView {
    const { row } = this;
    const { createdAt } = row;
    return {
      id: row.id,
      displayName: row.displayName,
      description: row.description,
      ownerHandle: row.ownerHandle,
      appearance: new AppearanceJson(row.appearanceJson).appearance(),
      firstPublishedAt: createdAt.getTime(),
      revision: row.currentRevision,
      rating: row.rating,
      ranked: row.verifiedMatches > 0,
      verifiedMatches: row.verifiedMatches,
      verifiedWins: row.verifiedWins,
      forkedFrom: links.viewOf(row.forkItemId),
    };
  }

  pageFor(requester: string | undefined, links: ForkLinks): BotPageView {
    const { language, source, visibility } = this.row;
    const ownedByRequester = requester === this.row.ownerId;
    const view = { ...this.entry(links), language, ownedByRequester, source, visibility };
    const access = new SourceAccess(this.row, new NoEntitlements()).by({ accountId: requester });
    return access.view(view);
  }

  ownEntry(links: ForkLinks, ranks: LadderRanks): OwnItemView {
    const { moderation, moderationReason } = this.row;
    return { ...this.entry(links), moderation, moderationReason, rank: this.rankIn(ranks) };
  }

  private rankIn(ranks: LadderRanks): number | null {
    const listing = new Listing(this.row, { status: this.row.ownerStatus });
    return listing.isListed() ? ranks.of(this.row.id) : null;
  }
}
