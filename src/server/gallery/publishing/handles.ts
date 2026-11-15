import { and, eq, isNotNull } from "drizzle-orm";
import type { AccountId } from "../../../core/identity/account-id";
import type { Database } from "../../db/database";
import { player } from "../../db/schema";

export class Handles {
  constructor(private readonly database: Database) {}

  async isSet(account: AccountId): Promise<boolean> {
    const named = and(eq(player.userId, account.value()), isNotNull(player.handle));
    const [row] = await this.database.select({ userId: player.userId }).from(player).where(named);
    return row !== undefined;
  }
}
