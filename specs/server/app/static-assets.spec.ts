import { StaticAssets } from "@src/server/app/static-assets";
import { describe, expect, it } from "vitest";

class FakeAssets {
  readonly requested: string[] = [];
  constructor(private readonly responder: (url: string) => Response) {}
  async fetch(input: RequestInfo | URL): Promise<Response> {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    this.requested.push(url);
    return this.responder(url);
  }
}

describe("StaticAssets", () => {
  it("redirects trailing slash to clean asset url", async () => {
    const fake = new FakeAssets(() => new Response("code"));
    const assets = new StaticAssets(fake as unknown as Fetcher);
    const response = await assets.fetch(new Request("https://jsarena.test/assets/file.js/"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://jsarena.test/assets/file.js");
  });

  it("redirects nested asset path to canonical filename", async () => {
    const fake = new FakeAssets(() => new Response("code"));
    const assets = new StaticAssets(fake as unknown as Fetcher);
    const response = await assets.fetch(new Request("https://jsarena.test/assets/route.js/sub.js"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://jsarena.test/assets/sub.js");
  });

  it("does not redirect assets root directory path", async () => {
    const fake = new FakeAssets(
      () => new Response("<html></html>", { headers: { "content-type": "text/html" } }),
    );
    const assets = new StaticAssets(fake as unknown as Fetcher);
    const response = await assets.fetch(new Request("https://jsarena.test/assets/"));
    expect(response.status).toBe(404);
  });

  it("leaves clean asset request unchanged", async () => {
    const fake = new FakeAssets(
      () => new Response("code", { headers: { "content-type": "text/javascript" } }),
    );
    const assets = new StaticAssets(fake as unknown as Fetcher);
    const response = await assets.fetch(new Request("https://jsarena.test/assets/file.js"));
    expect(fake.requested).toEqual(["https://jsarena.test/assets/file.js"]);
    expect(response.status).toBe(200);
  });

  it("converts html fallback to 404 for an asset path", async () => {
    const fake = new FakeAssets(
      () => new Response("<html></html>", { headers: { "content-type": "text/html" } }),
    );
    const assets = new StaticAssets(fake as unknown as Fetcher);
    const response = await assets.fetch(new Request("https://jsarena.test/assets/missing.js"));
    expect(response.status).toBe(404);
  });

  it("permits html response for non-asset navigation paths", async () => {
    const fake = new FakeAssets(
      () => new Response("<html></html>", { headers: { "content-type": "text/html" } }),
    );
    const assets = new StaticAssets(fake as unknown as Fetcher);
    const response = await assets.fetch(new Request("https://jsarena.test/gallery"));
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("<html></html>");
  });

  it("passes through response when content-type header is omitted", async () => {
    const fake = new FakeAssets(() => new Response(null));
    const assets = new StaticAssets(fake as unknown as Fetcher);
    const response = await assets.fetch(new Request("https://jsarena.test/assets/file.bin"));
    expect(response.status).toBe(200);
  });
});
