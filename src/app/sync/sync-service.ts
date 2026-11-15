import type { LocalImport } from "./import/local-import";
import type { SyncSession } from "./session";

export class SyncService {
  readonly #import: LocalImport;
  #session: SyncSession;
  constructor(local: LocalImport, session: SyncSession) {
    this.#import = local;
    this.#session = session;
  }
  async start(accountId: string): Promise<boolean> {
    const pending = await this.#import.isPending(accountId);
    this.#session = this.#session.signIn(accountId);
    if (!pending) {
      this.#proceed();
    }
    return pending;
  }
  async acceptImport(): Promise<void> {
    await this.#import.accept(this.#session.accountId());
    this.#proceed();
  }
  async declineImport(): Promise<void> {
    await this.#import.decline(this.#session.accountId());
    this.#proceed();
  }
  changed(key: string): Promise<void> {
    return this.#session.changed(key);
  }
  stop(): void {
    this.#session = this.#session.halt();
  }
  #proceed(): void {
    this.#session = this.#session.proceed();
  }
}
