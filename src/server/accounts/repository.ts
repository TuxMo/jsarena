import { eq } from "drizzle-orm";
import type { AccountId } from "../../core/identity/account-id";
import { OwnerStatus } from "../../core/visibility/facts";
import { PlayerStanding } from "../../core/visibility/unclaimed-player";
import type { Database } from "../db/database";
import { player } from "../db/schema";
import { UniqueConstraint } from "../db/unique-constraint";
import { HandleTaken } from "./handle-taken";
import type { AccountProfile } from "./shapes";

export class AccountRepository {
  private static readonly TAKEN_HANDLE = new UniqueConstraint("player", "handleKey");

  constructor(private readonly database: Database) {}
  async profile(account: AccountId): Promise<AccountProfile> {
    const columns = { handle: player.handle, status: player.status };
    const [found] = await this.database
      .select(columns)
      .from(player)
      .where(eq(player.userId, account.value()));
    return PlayerStanding.UNCLAIMED.standingFrom(found);
  }
  async claimHandle(account: AccountId, handle: string, at: number): Promise<void> {
    const named = { handle, handleKey: handle };
    await this.database
      .insert(player)
      .values({
        userId: account.value(),
        ...named,
        status: OwnerStatus.ACTIVE.name,
        createdAt: new Date(at),
      })
      .onConflictDoUpdate({ target: player.userId, set: named })
      .catch((failure: unknown) => {
        throw this.failureOf(failure);
      });
  }
  private failureOf(failure: unknown): unknown {
    return AccountRepository.TAKEN_HANDLE.isRaisedBy(failure) ? new HandleTaken(failure) : failure;
  }
}
