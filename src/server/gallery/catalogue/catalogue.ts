import type { AccountId } from "../../../core/identity/account-id";
import { AccessProblem } from "../../../core/problems/code";
import type { LadderStandings } from "../../ladder/standings";
import { ApiError } from "../../problems/api-error";
import { DiscoveryPageCursor } from "../discovery/page-cursor";
import type { GalleryQuery } from "../shapes/gallery-query";
import type { BotRows } from "./bot-rows";
import type { PublishedBot } from "./published-bot";

export class Catalogue {
  constructor(
    private readonly rows: BotRows,
    private readonly standings: LadderStandings,
  ) {}

  async page(query: GalleryQuery) {
    const page = await this.rows.listed(query);
    const shown = page.shown();
    const items = await this.itemsOf(shown);
    const cursor = new DiscoveryPageCursor(query);
    return { items, nextCursor: cursor.after(page) };
  }

  private async itemsOf(bots: readonly PublishedBot[]) {
    const links = await this.rows.forkLinks(bots);
    return bots.map((bot) => bot.entry(links));
  }

  async byId(requester: string | undefined, id: string) {
    const bot = await this.rows.byId(id);
    if (bot === undefined || !bot.isReachableBy(requester)) {
      throw ApiError.of(AccessProblem.NOT_FOUND);
    }
    return bot.pageFor(requester, await this.rows.forkLinks([bot]));
  }

  async ownedBy(owner: AccountId) {
    const bots = await this.rows.ownedBy(owner);
    const links = await this.rows.forkLinks(bots);
    const ranks = await this.standings.ranksOf(owner);
    return { items: bots.map((bot) => bot.ownEntry(links, ranks)) };
  }
}
