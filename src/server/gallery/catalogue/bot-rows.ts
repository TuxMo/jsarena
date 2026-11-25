import { eq } from "drizzle-orm";
import type { AccountId } from "../../../core/identity/account-id";
import { OwnedItems } from "../../db/owned-items";
import { publishedItem } from "../../db/schema";
import type { Page } from "../../paging/page";
import { PageWindow } from "../../paging/page-window";
import { GallerySelection } from "../discovery/selection";
import type { GalleryQuery } from "../shapes/gallery-query";
import type { BotQuery } from "./bot-query";
import type { ForkLinks } from "./fork-links";
import type { ForkSources } from "./fork-sources";
import { PublishedBot } from "./published-bot";
export class BotRows {
  constructor(
    private readonly query: BotQuery,
    private readonly forks: ForkSources,
  ) {}
  async listed(query: GalleryQuery): Promise<Page<PublishedBot>> {
    const selection = new GallerySelection(query);
    const rows = await this.query.discovered(selection, PageWindow.STANDARD.fetchLimit());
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
}
