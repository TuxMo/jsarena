import type { AccountId } from "../../../core/identity/account-id";
import type { DraftState } from "../../../core/versions/draft";
import type { Query } from "../../db/query";
import { GuardedStatements } from "./guarded-statements";
import { DraftWrites } from "./writes";

export type DraftChange = {
  readonly merged: DraftState;
  readonly dropped: readonly string[];
  readonly revision: number;
  readonly now: number;
};

export type DraftEdit = Omit<DraftChange, "now">;

export class DraftCommit {
  constructor(
    private readonly owner: AccountId,
    private readonly change: DraftChange,
  ) {}

  queries(): Query[] {
    const guarded = new GuardedStatements(this.owner, this.change);
    const writes = new DraftWrites(this.owner, this.change);
    const guards = [...guarded.links(), ...guarded.unlinks(), ...guarded.prunes()];
    return [writes.insert(), ...guards, writes.bump()];
  }
}
