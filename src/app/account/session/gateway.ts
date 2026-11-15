import type { ApiClient } from "../../api/client";
import type { AccountCalls } from "../../api/endpoints/account-calls";
import { Deferred } from "../../services/deferred";
import type { PageLocation } from "./callback/browser-page";
import { type CallbackMarker, Done, Failed, MarkerUrl } from "./callback/marker";
export class AccountGateway {
  readonly #calls: Deferred<AccountCalls>;
  readonly #page: PageLocation;
  constructor(api: Pick<ApiClient, "call">, page: PageLocation) {
    this.#calls = new Deferred(() =>
      import("../../api/endpoints/account-calls").then((module) => new module.AccountCalls(api)),
    );
    this.#page = page;
  }
  marker(): CallbackMarker {
    return new MarkerUrl(this.#page.current()).marker();
  }
  tidy(marker: CallbackMarker): void {
    marker.tidy(this.#page);
  }
  current() {
    return this.#call((calls) => calls.current());
  }
  profile() {
    return this.#call((calls) => calls.profile());
  }
  changeHandle(handle: string) {
    return this.#call((calls) => calls.changeHandle(handle));
  }
  remove() {
    return this.#call((calls) => calls.remove());
  }
  end() {
    return this.#call((calls) => calls.end());
  }
  startSignIn() {
    const here = new MarkerUrl(this.#page.current()).without();
    const callbackURL = new Done().appendedTo(here);
    const errorCallbackURL = new Failed().appendedTo(here);
    return this.#call((calls) => calls.startSignIn({ callbackURL, errorCallbackURL }));
  }
  visit(url: string): void {
    this.#page.go(url);
  }
  #call<Answer>(send: (calls: AccountCalls) => Promise<Answer>): Promise<Answer> {
    return this.#calls.use(send);
  }
}
