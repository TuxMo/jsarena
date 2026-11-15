import { eq } from "drizzle-orm";
import type { AccountId } from "../../../core/identity/account-id";
import { PlayerStanding } from "../../../core/visibility/unclaimed-player";
import type { Database } from "../../db/database";
import { player } from "../../db/schema";
import { Player } from "./player";

export class Players {
  private static readonly FIELDS = { handle: player.handle, status: player.status };

  constructor(private readonly database: Database) {}

  async find(account: AccountId): Promise<Player> {
    const where = eq(player.userId, account.value());
    const [stored] = await this.database.select(Players.FIELDS).from(player).where(where);
    return new Player(account, PlayerStanding.UNCLAIMED.standingFrom(stored));
  }
}
