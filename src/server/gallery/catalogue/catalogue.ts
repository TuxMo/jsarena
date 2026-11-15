import type { AccountId } from "../../../core/identity/account-id";
import { AccessProblem } from "../../../core/problems/code";
import type { LadderStandings } from "../../ladder/standings";
import type { Page } from "../../paging/page";
import { ApiError } from "../../problems/api-error";
import type { ItemCursor } from "../shapes/item-cursor";
import type { BotRows } from "./bot-rows";
import type { PublishedBot } from "./published-bot";

export class Catalogue {
  constructor(
    private readonly rows: BotRows,
    private readonly standings: LadderStandings,
  ) {}

  async page(after: ItemCursor | undefined) {
    const page = await this.rows.listed(after);
    const shown = page.shown();
    const links = await this.rows.forkLinks(shown);
    const items = shown.map((bot) => bot.entry(links));
    return { items, nextCursor: this.nextCursor(page) };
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

  private nextCursor(page: Page<PublishedBot>): string | null {
    const boundary = page.boundary();
    return boundary === undefined ? null : boundary.cursor();
  }
}
