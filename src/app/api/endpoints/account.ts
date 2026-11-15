import { HttpMethod } from "../../../core/contracts/http-method";
import { DeletionResponse, HandleResponse, ProfileResponse } from "../../../core/responses/account";
import { Endpoint } from "../endpoint";
import { ApiPath } from "./path";
export class AccountApi {
  static readonly API = new AccountApi(ApiPath.of("/api/me"));
  private static readonly HANDLE = "handle";
  constructor(private readonly path: ApiPath) {}
  profile() {
    const request = { method: HttpMethod.GET.name, path: this.path.child() };
    return Endpoint.withSession(request, new ProfileResponse());
  }
  changeHandle(handle: string) {
    const path = this.path.child(AccountApi.HANDLE);
    const request = { method: HttpMethod.PUT.name, path, body: { handle } };
    return Endpoint.withSession(request, new HandleResponse());
  }
  remove() {
    const request = { method: HttpMethod.DELETE.name, path: this.path.child() };
    return Endpoint.withSession(request, new DeletionResponse());
  }
}
