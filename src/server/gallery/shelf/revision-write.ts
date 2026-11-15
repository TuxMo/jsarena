import type { AccountId } from "../../../core/identity/account-id";
import type { SourceHash } from "../../../core/publish/source-hash";
import { SourceRegister } from "../../../core/publish/source-register";
import type { PublishBody } from "../shapes/publish-request";

export type ForkReference = NonNullable<PublishBody["forkSource"]>;

export type RevisionTarget = {
  readonly ownerId: AccountId;
  readonly itemId: string;
  readonly number: number;
  readonly now: number;
};

export type RevisionContent = {
  readonly language: string;
  readonly source: string;
  readonly hash: SourceHash;
  readonly fork: ForkReference | null;
};

export class RevisionWrite {
  constructor(
    private readonly target: RevisionTarget,
    private readonly content: RevisionContent,
  ) {}

  revisionRow() {
    const { itemId, number, now } = this.target;
    const { language, source, fork } = this.content;
    const sourceHash = this.hashText();
    return {
      itemId,
      number,
      language,
      source,
      sourceHash,
      forkItemId: fork?.itemId ?? null,
      forkRevision: fork?.revision ?? null,
      publishedAt: new Date(now),
    };
  }

  holderRow() {
    const { language, sourceHash, ownerId } = this.claimRow();
    return { language, sourceHash, ownerId };
  }

  claimRow() {
    const { ownerId, itemId, number } = this.target;
    const sourceHash = this.hashText();
    const language = this.content.language;
    return { language, sourceHash, ownerId: ownerId.value(), itemId, revision: number };
  }

  advance() {
    const { itemId, number, now } = this.target;
    return { itemId, from: number - 1, to: number, at: new Date(now) };
  }

  private hashText(): string {
    const { hash } = this.content;
    return hash.value();
  }
  decide(holder: string | undefined, latest: SourceHash | undefined): void {
    const { ownerId } = this.target;
    new SourceRegister(ownerId.value()).decide(this.content.hash, holder, latest);
  }
}
