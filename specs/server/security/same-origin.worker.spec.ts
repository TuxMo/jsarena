import { SameOrigin } from "@src/server/security/same-origin";
import { describe, expect, it } from "vitest";

const ORIGIN = "https://jsarena.test";
const REFUSED = expect.objectContaining({ status: 403, code: "origin.refused" });
const passes = (request: Request) => new SameOrigin(request).assertPasses();

function requestWith(method: string, headers: Record<string, string> = {}) {
  return new Request(`${ORIGIN}/api/me/handle`, { method, headers });
}

describe("SameOrigin.assertPasses", () => {
  it.each(["GET", "HEAD", "OPTIONS"])("allows %s without any origin header", (method) => {
    expect(() => passes(requestWith(method))).not.toThrow();
  });

  it.each(["POST", "PUT", "PATCH", "DELETE"])("accepts %s with a matching Origin", (method) => {
    expect(() => passes(requestWith(method, { Origin: ORIGIN }))).not.toThrow();
  });

  it("accepts a state-changing request marked same-origin by the browser", () => {
    expect(() => passes(requestWith("POST", { "Sec-Fetch-Site": "same-origin" }))).not.toThrow();
  });

  it("refuses a state-changing request with a different Origin", () => {
    expect(() => passes(requestWith("POST", { Origin: "https://evil.test" }))).toThrow(REFUSED);
  });

  it("refuses a different Origin even when the fetch site claims same-origin", () => {
    const headers = { Origin: "https://evil.test", "Sec-Fetch-Site": "same-origin" };
    expect(() => passes(requestWith("POST", headers))).toThrow(REFUSED);
  });

  it("refuses a state-changing request with neither header", () => {
    expect(() => passes(requestWith("DELETE"))).toThrow(REFUSED);
  });

  it("refuses a cross-site fetch without an Origin", () => {
    expect(() => passes(requestWith("POST", { "Sec-Fetch-Site": "cross-site" }))).toThrow(REFUSED);
  });

  it("refuses the opaque null Origin", () => {
    expect(() => passes(requestWith("POST", { Origin: "null" }))).toThrow(REFUSED);
  });

  it("refuses a different scheme or port on the same host", () => {
    expect(() => passes(requestWith("POST", { Origin: "http://jsarena.test" }))).toThrow(REFUSED);
    expect(() => passes(requestWith("POST", { Origin: `${ORIGIN}:8443` }))).toThrow(REFUSED);
  });
});
