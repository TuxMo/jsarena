import { and, eq, notExists, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import type { AccountId } from "../../../core/identity/account-id";
import type { Database } from "../../db/database";
import { sourceClaim, sourceOwner } from "../../db/schema";
import type { RevisionWrite } from "./revision-write";

export class ClaimStatements {
  constructor(private readonly database: Database) {}

  claim(write: RevisionWrite): BatchItem<"sqlite">[] {
    const holder = this.database.insert(sourceOwner).values(write.holderRow());
    const claim = this.database.insert(sourceClaim).values(write.claimRow());
    return [holder.onConflictDoNothing(), claim];
  }

  release(owner: AccountId, itemId: string): BatchItem<"sqlite">[] {
    const unclaimed = and(eq(sourceOwner.ownerId, owner.value()), notExists(this.stillClaimed()));
    return [
      this.database.delete(sourceClaim).where(eq(sourceClaim.itemId, itemId)),
      this.database.delete(sourceOwner).where(unclaimed),
    ];
  }

  private stillClaimed() {
    const sameOwner = and(
      eq(sourceClaim.language, sourceOwner.language),
      eq(sourceClaim.sourceHash, sourceOwner.sourceHash),
      eq(sourceClaim.ownerId, sourceOwner.ownerId),
    );
    return this.database.select({ held: sql`1` }).from(sourceClaim).where(sameOwner);
  }
}
