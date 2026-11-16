export class StaticAssets {
  private static readonly PREFIX = "/assets/";
  private static readonly HTML = "text/html";
  constructor(private readonly assets: Fetcher) {}
  async fetch(request: Request): Promise<Response> {
    const redirection = this.redirected(request);
    if (redirection) {
      return redirection;
    }
    const response = await this.assets.fetch(request);
    return this.filtered(response, request);
  }
  private redirected(request: Request): Response | undefined {
    const { pathname } = new URL(request.url);
    const canonical = this.canonical(pathname);
    if (canonical && pathname !== canonical) {
      return this.toCanonical(request, canonical);
    }
    return undefined;
  }
  private canonical(pathname: string): string | undefined {
    if (!pathname.startsWith(StaticAssets.PREFIX)) {
      return undefined;
    }
    const filename = this.lastSegment(pathname);
    return filename && filename !== "assets" ? `${StaticAssets.PREFIX}${filename}` : undefined;
  }
  private lastSegment(pathname: string): string | undefined {
    const parts = pathname.split("/");
    const segments = parts.filter(Boolean);
    return segments.at(-1);
  }
  private toCanonical(request: Request, canonical: string): Response {
    const url = new URL(canonical, request.url);
    return Response.redirect(url.toString(), 307);
  }
  private filtered(response: Response, request: Request): Response {
    const { pathname } = new URL(request.url);
    const isAsset = pathname.startsWith(StaticAssets.PREFIX);
    if (isAsset && this.isHtml(response)) {
      return new Response("Asset not found", { status: 404 });
    }
    return response;
  }
  private isHtml(response: Response): boolean {
    const { headers } = response;
    const type = headers.get("content-type") ?? "";
    return type.includes(StaticAssets.HTML);
  }
}
