import { AccountId } from "../../core/identity/account-id";
import { Holding } from "./holding";

export interface Running {
  track(key: string): Promise<void>;
  begin(): void;
  end(): void;
}
export interface SyncSession {
  accountId(): string;
  signIn(accountId: string): SyncSession;
  proceed(): SyncSession;
  halt(): SyncSession;
  changed(key: string): Promise<void>;
}
export class Anonymous implements SyncSession {
  private static readonly NO_ACCOUNT = "";

  readonly #running: Running;
  constructor(running: Running) {
    this.#running = running;
  }
  accountId(): string {
    return AccountId.parse(Anonymous.NO_ACCOUNT).value();
  }
  signIn(accountId: string): SyncSession {
    return new Pending(accountId, new Holding(this.#running));
  }
  proceed(): SyncSession {
    return this;
  }
  halt(): SyncSession {
    this.#running.end();
    return this;
  }
  changed(): Promise<void> {
    return Promise.resolve();
  }
}
class Pending implements SyncSession {
  readonly #accountId: string;
  readonly #held: Holding;
  constructor(accountId: string, held: Holding) {
    this.#accountId = accountId;
    this.#held = held;
  }
  accountId(): string {
    return this.#accountId;
  }
  signIn(accountId: string): SyncSession {
    return new Pending(accountId, this.#held);
  }
  proceed(): SyncSession {
    return new Active(this.#accountId, this.#held.released());
  }
  halt(): SyncSession {
    return new Anonymous(this.#held.abandoned());
  }
  changed(key: string): Promise<void> {
    return this.#held.track(key);
  }
}
class Active implements SyncSession {
  readonly #accountId: string;
  readonly #running: Running;
  constructor(accountId: string, running: Running) {
    this.#accountId = accountId;
    this.#running = running;
  }
  accountId(): string {
    return this.#accountId;
  }
  signIn(accountId: string): SyncSession {
    return new Active(accountId, this.#running);
  }
  proceed(): SyncSession {
    this.#running.begin();
    return this;
  }
  halt(): SyncSession {
    this.#running.end();
    return new Anonymous(this.#running);
  }
  changed(key: string): Promise<void> {
    return this.#running.track(key);
  }
}
