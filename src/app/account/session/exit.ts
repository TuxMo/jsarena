import type { ApiFailure } from "../../api/failure";
import type { Outcome } from "../../api/outcome";
import { Notice } from "./notice";
import type { SessionStore } from "./store";
export class SessionExit {
  constructor(private readonly store: SessionStore) {}
  async expireWhenEnded(failure: ApiFailure): Promise<void> {
    if (failure.isSessionEnded()) {
      await this.store.expire();
    }
  }
  conclude(outcome: Outcome<unknown>, text: string): Promise<void> {
    return outcome.fold(
      () => this.store.leave(Notice.of(text)),
      (failure) => this.refuse(failure),
    );
  }
  private async refuse(failure: ApiFailure): Promise<void> {
    if (failure.isSessionEnded()) {
      return this.store.expire();
    }
    this.store.say(Notice.of(failure.message()));
  }
}
