import type { ApiClient } from "../../../app/api/client";
import { type PublishBody, PublishedItems } from "../../../app/api/endpoints/published";
import type { Draft } from "../../../core/storage/draft";
import { Visibility } from "../../../core/visibility/facts";
import type { SandboxCheck } from "./check/sandbox-check";
import type { PublishIdentity } from "./identity/identity";
import { Published, type PublishResult, Rejected } from "./result";

export type PublisherParts = {
  readonly client: ApiClient;
  readonly check: SandboxCheck;
  readonly newId: () => string;
};

export class PublishRequest {
  constructor(
    private readonly draft: Draft,
    private readonly identity: PublishIdentity,
  ) {}

  body(versionId: string): PublishBody {
    const { strategy, appearance, forkSource } = this.draft;
    const { language, source } = strategy;
    const identity = this.identity.record();
    const visibility = Visibility.PUBLIC.name;
    return {
      versionId,
      language,
      source,
      ...identity,
      appearance,
      forkSource: forkSource ?? null,
      visibility,
    };
  }
}

export class Publisher {
  constructor(
    private readonly parts: PublisherParts,
    private readonly draft: Draft,
  ) {}

  async publish(identity: PublishIdentity): Promise<PublishResult> {
    const { check } = this.parts;
    const checked = await check.run(this.draft.strategy);
    return checked.show<Promise<PublishResult>>({
      passed: () => this.send(new PublishRequest(this.draft, identity)),
      failed: (failure) => Promise.resolve(new Rejected(failure.message())),
    });
  }

  private async send(request: PublishRequest): Promise<PublishResult> {
    const body = request.body(this.parts.newId());
    const { client } = this.parts;
    const outcome = await client.call(PublishedItems.API.publish(body));
    return outcome.fold<PublishResult>(
      (published) => new Published(published.itemId),
      (failure) => new Rejected(failure.message()),
    );
  }
}
