import { AccountId } from "../../../core/identity/account-id";
import type { CurrentSession } from "../../api/endpoints/auth-shapes";
import type { ApiFailure } from "../../api/failure";
import type { CallbackMarker } from "./callback/marker";
import { SessionExit } from "./exit";
import type { AccountGateway } from "./gateway";
import type { SessionStore } from "./store";
export class Restoration {
  constructor(
    private readonly gateway: AccountGateway,
    private readonly store: SessionStore,
  ) {}
  async run(): Promise<void> {
    const marker = this.gateway.marker();
    this.gateway.tidy(marker);
    if (await marker.shouldCheck(this.store)) {
      return this.check(marker);
    }
    this.store.say(marker.declinedNotice());
  }
  private async check(marker: CallbackMarker): Promise<void> {
    const outcome = await this.gateway.current();
    if (!outcome.isDelivered()) {
      return this.store.say(marker.unreachedNotice());
    }
    await this.settle(marker, outcome.value());
  }
  private async settle(marker: CallbackMarker, session: CurrentSession): Promise<void> {
    if (session === null) {
      return this.store.leave(marker.endedNotice());
    }
    const { user } = session;
    await this.store.enter(AccountId.parse(user.id), marker.signedInNotice());
    await this.loadProfile();
  }
  private async loadProfile(): Promise<void> {
    const outcome = await this.gateway.profile();
    await outcome.fold(
      (profile) => this.store.learnHandle(profile.handle),
      (failure) => this.expire(failure),
    );
  }
  private expire(failure: ApiFailure): Promise<void> {
    return new SessionExit(this.store).expireWhenEnded(failure);
  }
}
