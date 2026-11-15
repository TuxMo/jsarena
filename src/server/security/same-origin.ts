import { HttpMethod } from "../../core/contracts/http-method";
import { AccessProblem } from "../../core/problems/code";
import { ApiError } from "../problems/api-error";
import { HeaderName } from "./header-name";
export class SameOrigin {
  private static readonly CHANGING: readonly string[] = [
    HttpMethod.POST.name,
    HttpMethod.PUT.name,
    HttpMethod.PATCH.name,
    HttpMethod.DELETE.name,
  ];
  private static readonly SAME_ORIGIN_FETCH_SITE = "same-origin";
  constructor(private readonly request: Request) {}
  assertPasses(): void {
    if (!this.passes()) {
      throw ApiError.of(AccessProblem.ORIGIN_REFUSED);
    }
  }
  private passes(): boolean {
    return !SameOrigin.CHANGING.includes(this.request.method) || this.matchesDeclaredOrigin();
  }
  private matchesDeclaredOrigin(): boolean {
    const origin = HeaderName.ORIGIN.in(this.request.headers);
    return origin === null ? this.isMarkedSameOrigin() : this.matchesOrigin(origin);
  }
  private isMarkedSameOrigin(): boolean {
    const site = HeaderName.FETCH_SITE.in(this.request.headers);
    return site === SameOrigin.SAME_ORIGIN_FETCH_SITE;
  }
  private matchesOrigin(origin: string): boolean {
    return origin === new URL(this.request.url).origin;
  }
}
