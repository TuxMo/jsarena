import type { ApiFailure } from "../../api/failure";
import { SessionExit } from "./exit";
import type { AccountGateway } from "./gateway";
import type { SessionStore } from "./store";
export type HandleResult = { readonly ok: true } | { readonly ok: false; readonly message: string };
export class HandleChange {
  constructor(
    private readonly gateway: AccountGateway,
    private readonly store: SessionStore,
  ) {}
  async run(handle: string): Promise<HandleResult> {
    const outcome = await this.gateway.changeHandle(handle);
    return outcome.fold(
      (changed) => this.accepted(changed.handle),
      (failure) => this.refused(failure),
    );
  }
  private async accepted(handle: string | null): Promise<HandleResult> {
    this.store.learnHandle(handle);
    return { ok: true };
  }
  private async refused(failure: ApiFailure): Promise<HandleResult> {
    await new SessionExit(this.store).expireWhenEnded(failure);
    return { ok: false, message: failure.message() };
  }
}
