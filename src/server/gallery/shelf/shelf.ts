import { and, eq, sql } from "drizzle-orm";
import type { AccountId } from "../../../core/identity/account-id";
import { DisplayName } from "../../../core/identity/display-name";
import { PublishProblem } from "../../../core/problems/code";
import { LiveItemCap } from "../../../core/publish/live-item-cap";
import { Lifecycle } from "../../../core/visibility/facts";
import type { Database } from "../../db/database";
import { OwnedItems } from "../../db/owned-items";
import { Rows } from "../../db/rows";
import { publishedItem, publishedRevision } from "../../db/schema";
import { ApiError } from "../../problems/api-error";
import type { ClaimStatements } from "./claim-statements";
import { NameAvailability } from "./name-availability";
import type { ItemEdit } from "./new-item";
import type { ForkReference } from "./revision-write";

export class Shelf {
  private static readonly OWNED_COLUMNS = {
    id: publishedItem.id,
    currentRevision: publishedItem.currentRevision,
  };
  constructor(
    private readonly database: Database,
    private readonly claims: ClaimStatements,
  ) {}
  async ownedLive(owner: AccountId, id: string) {
    const here = and(eq(publishedItem.id, id), new OwnedItems(owner).live());
    const rows = await this.database.select(Shelf.OWNED_COLUMNS).from(publishedItem).where(here);
    return new Rows(rows).first();
  }
  async assertRoom(owner: AccountId): Promise<void> {
    const count = await this.database.$count(publishedItem, new OwnedItems(owner).live());
    if (!LiveItemCap.STANDARD.allows(count)) {
      throw ApiError.of(PublishProblem.CAP_REACHED);
    }
  }
  async assertNameAvailable(owner: AccountId, proposed: string, excluded?: string): Promise<void> {
    const key = DisplayName.of(proposed).key();
    await new NameAvailability(this.database, owner).assert(key, excluded);
  }
  async forkTarget(fork: ForkReference) {
    const [row] = await this.database
      .select({ visibility: publishedItem.visibility })
      .from(publishedItem)
      .innerJoin(publishedRevision, eq(publishedRevision.itemId, publishedItem.id))
      .where(and(eq(publishedItem.id, fork.itemId), eq(publishedRevision.number, fork.revision)));
    return row;
  }

  async edit(id: string, edit: ItemEdit): Promise<void> {
    await this.database.update(publishedItem).set(edit.values()).where(eq(publishedItem.id, id));
  }

  async withdraw(owner: AccountId, itemId: string, now: number): Promise<void> {
    const displayNameKey = sql`${publishedItem.displayNameKey} || ':unpublished:' || ${itemId}`;
    const values = {
      lifecycle: Lifecycle.UNPUBLISHED.name,
      displayNameKey,
      updatedAt: new Date(now),
    };
    await this.database.batch([
      this.database.update(publishedItem).set(values).where(eq(publishedItem.id, itemId)),
      ...this.claims.release(owner, itemId),
    ]);
  }
}
