import { AccountId } from "../../../core/identity/account-id";
import { PinnedRevision } from "../../../core/ranked/pinned-revision";
import { SourceAccess } from "../../../core/visibility/access";
import { NoEntitlements } from "../../../core/visibility/entitlement";
import { type ItemFacts, OwnerStatus, type OwnerStatusName } from "../../../core/visibility/facts";
import { Listing } from "../../../core/visibility/listing";

export type BotRow = ItemFacts & {
  readonly itemId: string;
  readonly ownerStatus: OwnerStatusName;
  readonly language: string;
  readonly source: string;
};

export class Bot {
  private static readonly ANONYMOUS = { accountId: undefined };

  constructor(private readonly row: BotRow) {}

  itemId(): string {
    return this.row.itemId;
  }

  isOwnedBy(account: AccountId): boolean {
    return this.row.ownerId === account.value();
  }

  sharesOwnerWith(other: Bot): boolean {
    return other.isOwnedBy(AccountId.parse(this.row.ownerId));
  }

  isOwnerActive(): boolean {
    return this.row.ownerStatus === OwnerStatus.ACTIVE.name;
  }

  isPublic(): boolean {
    const access = new SourceAccess(this.row, new NoEntitlements()).by(Bot.ANONYMOUS);
    return access.isFull();
  }

  isListed(): boolean {
    return this.listing().isListed();
  }

  listing(): Listing {
    return new Listing(this.row, { status: this.row.ownerStatus });
  }

  pin(): PinnedRevision {
    return new PinnedRevision(this.row.itemId, this.row.currentRevision);
  }

  sourceFor(account: AccountId) {
    const accountId = account.value();
    const access = new SourceAccess(this.row, new NoEntitlements()).by({ accountId });
    const { language, source } = access.view(this.row);
    return { language, source };
  }
}
