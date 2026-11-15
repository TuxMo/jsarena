import { Notice } from "./notice";
import { type AccountState, Anonymous } from "./state";
export type AccountSnapshot = { readonly state: AccountState; readonly notice: Notice };
export class AccountView {
  #snapshot: AccountSnapshot = { state: new Anonymous(), notice: Notice.none() };
  readonly #listeners = new Set<() => void>();
  snapshot(): AccountSnapshot {
    return this.#snapshot;
  }
  state(): AccountState {
    return this.#snapshot.state;
  }
  notice(): Notice {
    return this.#snapshot.notice;
  }
  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => void this.#listeners.delete(listener);
  }
  replace(state: AccountState, notice: Notice): void {
    this.#snapshot = { state, notice };
    this.#listeners.forEach((listener) => void listener());
  }
  say(notice: Notice): void {
    if (!this.notice().equals(notice)) {
      this.replace(this.state(), notice);
    }
  }
  learnHandle(handle: string | null): void {
    this.replace(this.state().withHandle(handle), this.notice());
  }
}
