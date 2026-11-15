import type { Clock } from "../../platform/clock";
import type { IdSource } from "../../platform/id-source";
import type { PublishBody } from "../shapes/publish-request";
import type { PublishAdmission } from "./publish-admission";
import type { Release } from "./release";
import type { Offering, Published, Submission } from "./submission";
export class Publishing {
  constructor(
    private readonly admission: PublishAdmission,
    private readonly release: Release,
  ) {}
  async publish(offering: Offering<PublishBody>, ids: IdSource, clock: Clock): Promise<Published> {
    const submission = await this.admitted(offering, clock);
    return this.release.first(submission, ids.newId());
  }
  async republish(
    offering: Offering<PublishBody>,
    itemId: string,
    clock: Clock,
  ): Promise<Published> {
    const submission = await this.admitted(offering, clock);
    return this.release.next(submission, itemId);
  }
  private async admitted(
    offering: Offering<PublishBody>,
    clock: Clock,
  ): Promise<Submission<PublishBody>> {
    const submission = { ...offering, now: clock.now() };
    await this.admission.admit(submission.ownerId, submission.body, submission.now);
    return submission;
  }
}
