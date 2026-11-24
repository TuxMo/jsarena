import { and, eq, type SQL } from "drizzle-orm";
import { Lifecycle, Moderation, OwnerStatus, Visibility } from "../../../core/visibility/facts";
import { player, publishedItem } from "../../db/schema";

export class PublishedMembers {
  private readonly tests = [
    eq(publishedItem.visibility, Visibility.PUBLIC.name),
    eq(publishedItem.lifecycle, Lifecycle.ACTIVE.name),
    eq(publishedItem.moderation, Moderation.VISIBLE.name),
    eq(player.status, OwnerStatus.ACTIVE.name),
  ];

  clause(): SQL | undefined {
    return and(...this.tests);
  }
}
