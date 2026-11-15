import { DatabaseFailed } from "../../problems/database-failed";
import type { NewItem } from "./new-item";
import type { RevisionCommit } from "./revision-commit";
import type { RevisionWrite } from "./revision-write";
import type { SourceClaims } from "./source-claims";

export class Revisions {
  constructor(
    private readonly commit: RevisionCommit,
    private readonly claims: SourceClaims,
  ) {}

  async shelve(item: NewItem, write: RevisionWrite): Promise<void> {
    await this.claims.assertAvailable(write);
    await this.guarded(write, this.commit.shelve(item, write));
  }

  async revise(write: RevisionWrite): Promise<void> {
    await this.claims.assertAvailable(write);
    await this.guarded(write, this.commit.revise(write));
  }

  private async guarded(write: RevisionWrite, commit: Promise<void>): Promise<void> {
    try {
      await commit;
    } catch (cause) {
      await this.lost(write, cause);
    }
  }
  private async lost(write: RevisionWrite, cause: unknown): Promise<never> {
    await this.claims.assertAvailable(write);
    throw new DatabaseFailed(cause);
  }
}
