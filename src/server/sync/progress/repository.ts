import type { AccountId } from "../../../core/identity/account-id";
import type { SqlGateway } from "../../db/sql-gateway";
import { PageWindow } from "../../paging/page-window";
import { ProgressPage } from "./page";
import { type ProgressData, ProgressRow, type StoredProgress } from "./row";
import { ProgressStatements } from "./statements";

export class ProgressRepository {
  constructor(private readonly database: SqlGateway) {}

  async find(owner: AccountId, key: string): Promise<StoredProgress | undefined> {
    const row = await this.database.first<ProgressData>(new ProgressStatements(owner).find(key));
    return row && new ProgressRow(row).stored();
  }

  async page(owner: AccountId, cursor: string | undefined): Promise<ProgressPage> {
    const request = new ProgressStatements(owner).page(cursor, PageWindow.STANDARD.fetchLimit());
    const page = PageWindow.STANDARD.page(await this.database.all<ProgressData>(request));
    const next = page.overflow();
    const rows = page.shown();
    return new ProgressPage(
      rows.map((row) => new ProgressRow(row).stored()),
      next?.key ?? null,
    );
  }

  async insert(owner: AccountId, entry: StoredProgress): Promise<void> {
    const changes = await this.database.run(new ProgressStatements(owner).insert(entry));
    changes.assertWon();
  }

  async replace(owner: AccountId, entry: StoredProgress, previous: StoredProgress): Promise<void> {
    const changes = await this.database.run(new ProgressStatements(owner).replace(entry, previous));
    changes.assertWon();
  }
}
