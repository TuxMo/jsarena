import { ApiPrefix } from "./api-prefix";
import { ContentSecurityPolicy } from "./content-security-policy";
import { HeaderName } from "./header-name";
export class SecurityHeaders {
  private static readonly NO_STORE = "no-store";
  private static readonly NO_SNIFF = "nosniff";
  private static readonly SAME_ORIGIN_REFERRER = "same-origin";
  constructor(
    private readonly policy: ContentSecurityPolicy,
    private readonly prefix: ApiPrefix,
  ) {}
  static standard(): SecurityHeaders {
    return new SecurityHeaders(ContentSecurityPolicy.STANDARD, ApiPrefix.API);
  }
  applyTo(response: Response, request: Request): Response {
    const secured = new Response(response.body, response);
    this.applyFixed(secured.headers);
    if (this.prefix.covers(request.url)) {
      HeaderName.CACHE_CONTROL.set(secured.headers, SecurityHeaders.NO_STORE);
    }
    return secured;
  }
  private applyFixed(headers: Headers): void {
    HeaderName.CONTENT_SECURITY_POLICY.set(headers, this.policy.text());
    HeaderName.CONTENT_TYPE_OPTIONS.set(headers, SecurityHeaders.NO_SNIFF);
    HeaderName.REFERRER_POLICY.set(headers, SecurityHeaders.SAME_ORIGIN_REFERRER);
  }
}
