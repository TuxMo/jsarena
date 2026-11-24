import type { AccountId } from "../../../core/identity/account-id";
import type { Clock } from "../../platform/clock";
import type { EditBody } from "../shapes/publish-request";
import { ItemEdit } from "../shelf/new-item";
import type { Shelf } from "../shelf/shelf";
import type { PublishAdmission } from "./publish-admission";
import type { Offering } from "./submission";
export class Showcase {
  constructor(
    private readonly admission: PublishAdmission,
    private readonly shelf: Shelf,
  ) {}
  async edit(offering: Offering<EditBody>, itemId: string, clock: Clock) {
    const { ownerId, body } = offering;
    this.admission.assertContent(body);
    await Promise.all([
      this.shelf.ownedLive(ownerId, itemId),
      this.shelf.assertNameAvailable(ownerId, body.displayName, itemId),
    ]);
    await this.shelf.edit(itemId, new ItemEdit({ ...body, now: clock.now() }));
    return { itemId };
  }
  async withdraw(ownerId: AccountId, itemId: string, clock: Clock) {
    await this.shelf.ownedLive(ownerId, itemId);
    await this.shelf.withdraw(ownerId, itemId, clock.now());
    return { itemId };
  }
}
