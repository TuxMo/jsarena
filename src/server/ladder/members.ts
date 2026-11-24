import { and, eq, type SQL } from "drizzle-orm";
import { Lifecycle, Moderation, OwnerStatus, Visibility } from "../../core/visibility/facts";
import type { Database } from "../db/database";
import { player, publishedItem } from "../db/schema";
import { VerifiedRecords } from "./verified-records";

export class LadderMembers {
  private readonly records: VerifiedRecords;

  constructor(database: Database) {
    this.records = new VerifiedRecords(database);
  }

  clause(): SQL | undefined {
    return and(...this.visibility(), this.records.clause());
  }

  private visibility() {
    return [
      eq(publishedItem.visibility, Visibility.PUBLIC.name),
      eq(publishedItem.lifecycle, Lifecycle.ACTIVE.name),
      eq(publishedItem.moderation, Moderation.VISIBLE.name),
      eq(player.status, OwnerStatus.ACTIVE.name),
    ];
  }
}
