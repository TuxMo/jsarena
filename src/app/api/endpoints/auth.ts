import { HttpMethod } from "../../../core/contracts/http-method";
import { RequestTimeout } from "../deadline";
import { Endpoint, type EndpointTerms, PublicAccess } from "../endpoint";
import { CurrentSessionShape, SignInStartedShape, SignOutShape } from "./auth-shapes";
import { ApiPath } from "./path";
export type PageReturn = { readonly callbackURL: string; readonly errorCallbackURL: string };
export class AuthApi {
  static readonly API = new AuthApi(ApiPath.of("/api/auth"));
  private static readonly PROVIDER = "google";
  constructor(private readonly path: ApiPath) {}
  current() {
    return Endpoint.read(this.path.child("get-session"), new CurrentSessionShape());
  }
  startSignIn(pageReturn: PageReturn) {
    const terms: EndpointTerms = {
      method: HttpMethod.POST.name,
      path: this.path.child("sign-in", "social"),
      access: PublicAccess.HERE.name,
      timeoutMilliseconds: RequestTimeout.PATIENT.milliseconds(),
      body: { provider: AuthApi.PROVIDER, ...pageReturn },
    };
    return new Endpoint(terms, new SignInStartedShape());
  }
  end() {
    const request = { method: HttpMethod.POST.name, path: this.path.child("sign-out"), body: {} };
    return Endpoint.withSession(request, new SignOutShape());
  }
}
