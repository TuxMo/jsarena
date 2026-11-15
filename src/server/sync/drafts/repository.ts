import type { AccountId } from "../../../core/identity/account-id";
import type { SqlGateway } from "../../db/sql-gateway";
import type { Page } from "../../paging/page";
import { PageWindow } from "../../paging/page-window";
import type { Clock } from "../../platform/clock";
import { DraftCommit, type DraftEdit } from "./commit";
import { DraftLinks, type LinkData } from "./links";
import { type DraftData, DraftRow } from "./row";
import { DraftStatements } from "./statements";
import type { StoredDraft } from "./stored";
import { DraftPage } from "./transfer";

export class DraftRepository {
  constructor(
    private readonly database: SqlGateway,
    private readonly clock: Clock,
  ) {}

  async find(owner: AccountId, key: string): Promise<StoredDraft | undefined> {
    const row = await this.database.first<DraftData>(new DraftStatements(owner).find(key));
    return row === undefined ? undefined : this.stored(owner, row);
  }

  async page(owner: AccountId, cursor: string | undefined): Promise<DraftPage> {
    const request = new DraftStatements(owner).page(cursor, PageWindow.STANDARD.fetchLimit());
    const page = PageWindow.STANDARD.page(await this.database.all<DraftData>(request));
    return this.pageOf(owner, page);
  }

  async commit(owner: AccountId, edit: DraftEdit): Promise<void> {
    const change = { ...edit, now: this.clock.now() };
    const results = await this.database.batch(new DraftCommit(owner, change).queries());
    const decider = results.last();
    decider.assertWon();
  }
  private async pageOf(owner: AccountId, page: Page<DraftData>): Promise<DraftPage> {
    const rows = page.shown();
    const links = await this.links(owner, rows);
    const next = page.overflow();
    return new DraftPage(
      rows.map((row) => new DraftRow(row, links).state()),
      next?.key ?? null,
    );
  }

  private async stored(owner: AccountId, row: DraftData): Promise<StoredDraft> {
    const links = await this.links(owner, [row]);
    return new DraftRow(row, links).stored();
  }

  private async links(owner: AccountId, rows: readonly DraftData[]): Promise<DraftLinks> {
    const keys = rows.map((row) => row.key);
    const request = new DraftStatements(owner).links(keys);
    return DraftLinks.grouping(await this.database.all<LinkData>(request));
  }
}
