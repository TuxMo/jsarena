import { and, eq, gt, lt, or, type SQL } from "drizzle-orm";
import { publishedItem } from "../../db/schema";
import type { ItemCursor } from "../shapes/item-cursor";
export class AfterCursor {
  constructor(private readonly cursor: ItemCursor) {}
  follows(): SQL | undefined {
    const created = this.cursor.createdAt();
    const sameTime = and(
      eq(publishedItem.createdAt, created),
      gt(publishedItem.id, this.cursor.id()),
    );
    return or(lt(publishedItem.createdAt, created), sameTime);
  }
}
