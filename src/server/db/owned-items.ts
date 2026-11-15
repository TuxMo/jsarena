import { and, eq, type SQL } from "drizzle-orm";
import type { AccountId } from "../../core/identity/account-id";
import { Lifecycle } from "../../core/visibility/facts";
import { publishedItem } from "./schema";
export class OwnedItems {
  constructor(private readonly owner: AccountId) {}
  live(): SQL | undefined {
    return and(
      eq(publishedItem.ownerId, this.owner.value()),
      eq(publishedItem.lifecycle, Lifecycle.ACTIVE.name),
    );
  }
}
