import { and, eq, ne } from "drizzle-orm";
import type { AccountId } from "../../../core/identity/account-id";
import { IdentityProblem } from "../../../core/problems/code";
import type { Database } from "../../db/database";
import { OwnedItems } from "../../db/owned-items";
import { publishedItem } from "../../db/schema";
import { ApiError } from "../../problems/api-error";

export class NameAvailability {
  constructor(
    private readonly database: Database,
    private readonly owner: AccountId,
  ) {}
  async assert(key: string, excluded?: string): Promise<void> {
    const owned = and(new OwnedItems(this.owner).live(), eq(publishedItem.displayNameKey, key));
    const available = excluded === undefined ? owned : and(owned, ne(publishedItem.id, excluded));
    if ((await this.database.$count(publishedItem, available)) > 0) {
      throw ApiError.of(IdentityProblem.NAME_TAKEN);
    }
  }
}
