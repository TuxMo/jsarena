import { Digest } from "../../../core/publish/digest";
import { ForkTarget } from "../../../core/publish/fork";
import { Revision } from "../../../core/publish/revision";
import { SourceHash } from "../../../core/publish/source-hash";
import { ApiError } from "../../problems/api-error";
import type { PublishBody } from "../shapes/publish-request";
import { NewItem } from "../shelf/new-item";
import { type RevisionTarget, RevisionWrite } from "../shelf/revision-write";
import type { Revisions } from "../shelf/revisions";
import type { Shelf } from "../shelf/shelf";
import type { Published, Submission } from "./submission";

export class Release {
  constructor(
    private readonly shelf: Shelf,
    private readonly revisions: Revisions,
  ) {}
  async first(submission: Submission<PublishBody>, itemId: string): Promise<Published> {
    const { ownerId, body, now } = submission;
    const number = Revision.first().value();
    await Promise.all([
      this.shelf.assertRoom(ownerId),
      this.shelf.assertNameAvailable(ownerId, body.displayName),
    ]);
    await this.#shelve({ ownerId, itemId, number, now }, body);
    return { itemId, revision: number };
  }

  async next(submission: Submission<PublishBody>, itemId: string): Promise<Published> {
    const { ownerId, body, now } = submission;
    const item = await this.shelf.ownedLive(ownerId, itemId);
    const next = Revision.of(item.currentRevision).next();
    await this.#revise({ ownerId, itemId: item.id, number: next.value(), now }, body);
    return { itemId: item.id, revision: next.value() };
  }
  async #shelve(target: RevisionTarget, body: PublishBody): Promise<void> {
    const { ownerId, itemId, now } = target;
    const item = new NewItem({ id: itemId, ownerId }, { ...body, now });
    await this.revisions.shelve(item, await this.writeOf(target, body));
  }

  async #revise(target: RevisionTarget, body: PublishBody): Promise<void> {
    await this.revisions.revise(await this.writeOf(target, body));
  }

  private async writeOf(target: RevisionTarget, body: PublishBody): Promise<RevisionWrite> {
    await this.assertForkable(body);
    const hash = await SourceHash.of(body.language, body.source, Digest.SHA256);
    const { language, source, forkSource } = body;
    return new RevisionWrite(target, { language, source, hash, fork: forkSource });
  }

  private async assertForkable(body: PublishBody): Promise<void> {
    if (body.forkSource === null) {
      return;
    }
    const verdict = new ForkTarget(await this.shelf.forkTarget(body.forkSource)).validate();
    if (!verdict.ok) {
      throw ApiError.of(verdict.code);
    }
  }
}
