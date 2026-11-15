export class HeaderName {
  static readonly AUTHORIZATION = new HeaderName("Authorization");
  static readonly CACHE_CONTROL = new HeaderName("Cache-Control");
  static readonly CONTENT_LENGTH = new HeaderName("Content-Length");
  static readonly CONTENT_SECURITY_POLICY = new HeaderName("Content-Security-Policy");
  static readonly CONTENT_TYPE_OPTIONS = new HeaderName("X-Content-Type-Options");
  static readonly ORIGIN = new HeaderName("Origin");
  static readonly REFERRER_POLICY = new HeaderName("Referrer-Policy");
  static readonly FETCH_SITE = new HeaderName("Sec-Fetch-Site");
  private constructor(private readonly text: string) {}
  in(headers: Headers): string | null {
    return headers.get(this.text);
  }
  set(headers: Headers, value: string): void {
    headers.set(this.text, value);
  }
}
