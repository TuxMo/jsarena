import { and, eq } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import type { Database } from "../../db/database";
import { publishedItem, publishedRevision } from "../../db/schema";
import type { ClaimStatements } from "./claim-statements";
import type { NewItem } from "./new-item";
import type { RevisionWrite } from "./revision-write";

export class RevisionCommit {
  constructor(
    private readonly database: Database,
    private readonly claims: ClaimStatements,
  ) {}

  async shelve(item: NewItem, write: RevisionWrite): Promise<void> {
    await this.commit(this.database.insert(publishedItem).values(item.row()), write);
  }

  async revise(write: RevisionWrite): Promise<void> {
    await this.commit(this.advance(write), write);
  }

  private async commit(itemWrite: BatchItem<"sqlite">, write: RevisionWrite): Promise<void> {
    const revision = this.database.insert(publishedRevision).values(write.revisionRow());
    await this.database.batch([itemWrite, revision, ...this.claims.claim(write)]);
  }

  private advance(write: RevisionWrite) {
    const { itemId, from, to, at } = write.advance();
    const expected = and(eq(publishedItem.id, itemId), eq(publishedItem.currentRevision, from));
    return this.database
      .update(publishedItem)
      .set({ currentRevision: to, updatedAt: at })
      .where(expected);
  }
}
