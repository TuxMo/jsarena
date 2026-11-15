import type { ApiClient } from "../client";
import { AccountApi } from "./account";
import { AuthApi, type PageReturn } from "./auth";
export class AccountCalls {
  constructor(private readonly api: Pick<ApiClient, "call">) {}
  current() {
    return this.api.call(AuthApi.API.current());
  }
  profile() {
    return this.api.call(AccountApi.API.profile());
  }
  changeHandle(handle: string) {
    return this.api.call(AccountApi.API.changeHandle(handle));
  }
  remove() {
    return this.api.call(AccountApi.API.remove());
  }
  end() {
    return this.api.call(AuthApi.API.end());
  }
  startSignIn(pageReturn: PageReturn) {
    return this.api.call(AuthApi.API.startSignIn(pageReturn));
  }
}
