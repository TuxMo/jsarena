import { and, eq } from "drizzle-orm";
import { SourceHash } from "../../../core/publish/source-hash";
import type { Database } from "../../db/database";
import { ItemClause } from "../../db/item-clause";
import { publishedItem, publishedRevision, sourceOwner } from "../../db/schema";
import type { RevisionWrite } from "./revision-write";

export class SourceClaims {
  constructor(private readonly database: Database) {}

  async assertAvailable(write: RevisionWrite): Promise<void> {
    const { language, sourceHash, itemId } = write.claimRow();
    const holder = await this.holderOf(language, sourceHash);
    write.decide(holder, await this.latestOf(itemId));
  }

  private async holderOf(language: string, sourceHash: string): Promise<string | undefined> {
    const [row] = await this.database
      .select({ ownerId: sourceOwner.ownerId })
      .from(sourceOwner)
      .where(and(eq(sourceOwner.language, language), eq(sourceOwner.sourceHash, sourceHash)));
    return row?.ownerId;
  }

  private async latestOf(itemId: string): Promise<SourceHash | undefined> {
    const [row] = await this.database
      .select({ sourceHash: publishedRevision.sourceHash })
      .from(publishedItem)
      .innerJoin(publishedRevision, ItemClause.LATEST_REVISION.sql())
      .where(eq(publishedItem.id, itemId));
    return row === undefined ? undefined : new SourceHash(row.sourceHash);
  }
}
