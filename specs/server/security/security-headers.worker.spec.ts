import { ContentSecurityPolicy } from "@src/server/security/content-security-policy";
import { SecurityHeaders } from "@src/server/security/security-headers";
import { describe, expect, it } from "vitest";

const ORIGIN = "https://jsarena.test";
const CONTENT_SECURITY_POLICY = ContentSecurityPolicy.STANDARD.text();
function secured(path: string, response = new Response("body")) {
  return SecurityHeaders.standard().applyTo(response, new Request(`${ORIGIN}${path}`));
}
describe("CONTENT_SECURITY_POLICY", () => {
  it("allows only own origin and whitelisted Cloudflare analytics", () => {
    expect(CONTENT_SECURITY_POLICY).toContain(
      "script-src 'self' 'wasm-unsafe-eval' https://static.cloudflareinsights.com",
    );
    expect(CONTENT_SECURITY_POLICY).toContain("connect-src 'self' https://cloudflareinsights.com");
  });
  it("matches the policy with Cloudflare insights whitelisted", () => {
    expect(CONTENT_SECURITY_POLICY).toBe(
      "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://static.cloudflareinsights.com; worker-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' https://cloudflareinsights.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    );
  });
});
describe("SecurityHeaders.applyTo", () => {
  it("sets the policy and fixed headers on an application response", () => {
    const { headers } = secured("/learn");
    expect(headers.get("Content-Security-Policy")).toBe(CONTENT_SECURITY_POLICY);
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("Referrer-Policy")).toBe("same-origin");
  });
  it("sets the fixed headers on an error response", () => {
    const { headers } = secured("/api/x", new Response("no", { status: 500 }));
    expect(headers.get("Content-Security-Policy")).toBe(CONTENT_SECURITY_POLICY);
  });
  it("marks api responses as not cacheable", () => {
    expect(secured("/api/me").headers.get("Cache-Control")).toBe("no-store");
  });
  it("leaves static response caching untouched", () => {
    const response = new Response("x", { headers: { "Cache-Control": "max-age=60" } });
    expect(secured("/assets/a.js", response).headers.get("Cache-Control")).toBe("max-age=60");
  });
  it("keeps status, body, and existing headers", async () => {
    const response = new Response("hello", { status: 201, headers: { "X-Kept": "yes" } });
    const result = secured("/api/x", response);
    expect(result.status).toBe(201);
    expect(result.headers.get("X-Kept")).toBe("yes");
    expect(await result.text()).toBe("hello");
  });
  it("replaces a conflicting policy set earlier", () => {
    const response = new Response("x", { headers: { "Content-Security-Policy": "default-src *" } });
    expect(secured("/", response).headers.get("Content-Security-Policy")).toBe(
      CONTENT_SECURITY_POLICY,
    );
  });
});
