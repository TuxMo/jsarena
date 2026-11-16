export class ContentSecurityPolicy {
  private static readonly DIRECTIVES = [
    "default-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval' https://static.cloudflareinsights.com",
    "worker-src 'self'",
    "img-src 'self' data: blob:",
    "style-src 'self' 'unsafe-inline'",
    "connect-src 'self' https://cloudflareinsights.com",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ];
  static readonly STANDARD = new ContentSecurityPolicy(ContentSecurityPolicy.DIRECTIVES);
  private constructor(private readonly directives: readonly string[]) {}
  text(): string {
    return this.directives.join("; ");
  }
}
