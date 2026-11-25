import EN from "../../../core/ui/locale/frame.en.json";
import { SessionExit } from "./exit";
import type { AccountGateway } from "./gateway";
import { HandleChange, type HandleResult } from "./handle-change";
import { Notice } from "./notice";
import { Restoration } from "./restoration";
import type { AccountState } from "./state";
import type { SessionStore } from "./store";
import type { AccountSnapshot } from "./view";

export class AccountSession {
  constructor(
    private readonly gateway: AccountGateway,
    private readonly store: SessionStore,
  ) {}

  subscribe(listener: () => void): () => void {
    return this.store.subscribe(listener);
  }

  snapshot(): AccountSnapshot {
    return this.store.snapshot();
  }
  state(): AccountState {
    return this.store.state();
  }
  notice(): Notice {
    return this.store.notice();
  }

  restore(): Promise<void> {
    return new Restoration(this.gateway, this.store).run();
  }

  async signIn(): Promise<void> {
    const outcome = await this.gateway.startSignIn();
    return outcome.fold(
      (started) => this.gateway.visit(started.url),
      () => this.#unavailable(),
    );
  }

  async signOut(): Promise<void> {
    await new SessionExit(this.store).conclude(await this.gateway.end(), EN.account.signedOut);
  }

  async deleteAccount(): Promise<void> {
    await new SessionExit(this.store).conclude(await this.gateway.remove(), EN.account.deleted);
  }

  saveHandle(handle: string): Promise<HandleResult> {
    return new HandleChange(this.gateway, this.store).run(handle);
  }

  #unavailable(): void {
    this.store.say(Notice.of(EN.account.unavailable));
  }
}
