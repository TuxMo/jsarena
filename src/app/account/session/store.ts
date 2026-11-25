import type { AccountId } from "../../../core/identity/account-id";
import type { AccountFlag } from "../../../core/storage/sync/account-flag";
import EN from "../../../core/ui/locale/frame.en.json";
import { Notice } from "./notice";
import { type AccountState, Anonymous, SignedIn } from "./state";
import type { AccountSnapshot, AccountView } from "./view";

export class SessionStore {
  constructor(
    private readonly view: AccountView,
    private readonly hint: AccountFlag,
  ) {}

  snapshot(): AccountSnapshot {
    return this.view.snapshot();
  }

  subscribe(listener: () => void): () => void {
    return this.view.subscribe(listener);
  }

  state(): AccountState {
    return this.view.state();
  }
  notice(): Notice {
    return this.view.notice();
  }
  require(): void {
    this.state().require();
  }

  remembers(): Promise<boolean> {
    return this.hint.isSet();
  }

  async enter(accountId: AccountId, notice: Notice): Promise<void> {
    this.view.replace(SignedIn.entering(accountId), notice);
    await this.hint.set();
  }

  async leave(notice: Notice): Promise<void> {
    this.view.replace(new Anonymous(), notice);
    await this.hint.clear();
  }

  expire(): Promise<void> {
    return this.leave(Notice.of(EN.account.expired));
  }

  say(notice: Notice): void {
    this.view.say(notice);
  }

  learnHandle(handle: string | null): void {
    this.view.learnHandle(handle);
  }
}
