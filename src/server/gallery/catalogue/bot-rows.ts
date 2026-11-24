import { and, eq } from "drizzle-orm";
import type { AccountId } from "../../../core/identity/account-id";
import { OwnedItems } from "../../db/owned-items";
import { publishedItem } from "../../db/schema";
import type { Page } from "../../paging/page";
import { PageWindow } from "../../paging/page-window";
import type { ItemCursor } from "../shapes/item-cursor";
import { AfterCursor } from "./after-cursor";
import type { BotQuery } from "./bot-query";
import type { ForkLinks } from "./fork-links";
import type { ForkSources } from "./fork-sources";
import { PublishedBot } from "./published-bot";
import { PublishedMembers } from "./published-members";
export class BotRows {
  constructor(
    private readonly query: BotQuery,
    private readonly forks: ForkSources,
  ) {}
  async listed(after: ItemCursor | undefined): Promise<Page<PublishedBot>> {
    const rows = await this.query.page(this.membersAfter(after), PageWindow.STANDARD.fetchLimit());
    return PageWindow.STANDARD.page(rows.map((row) => new PublishedBot(row)));
  }
  async byId(id: string): Promise<PublishedBot | undefined> {
    const [row] = await this.query.matching(eq(publishedItem.id, id));
    return row === undefined ? undefined : new PublishedBot(row);
  }
  async ownedBy(owner: AccountId): Promise<readonly PublishedBot[]> {
    const rows = await this.query.newestFirst(new OwnedItems(owner).live());
    return rows.map((row) => new PublishedBot(row));
  }
  async forkLinks(bots: readonly PublishedBot[]): Promise<ForkLinks> {
    return this.forks.linksFor(bots);
  }
  private membersAfter(after: ItemCursor | undefined) {
    const members = new PublishedMembers().clause();
    return after === undefined ? members : and(members, new AfterCursor(after).follows());
  }
}
