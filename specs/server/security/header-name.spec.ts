import { HeaderName } from "@src/server/security/header-name";
import { describe, expect, it } from "vitest";

describe("HeaderName", () => {
  it("sets a header under its canonical name and reads it back", () => {
    const headers = new Headers();
    HeaderName.CONTENT_TYPE_OPTIONS.set(headers, "nosniff");
    expect([
      headers.get("X-Content-Type-Options"),
      HeaderName.CONTENT_TYPE_OPTIONS.in(headers),
    ]).toEqual(["nosniff", "nosniff"]);
  });
  it("reads null when the header is absent", () => {
    expect(HeaderName.ORIGIN.in(new Headers())).toBeNull();
  });
});
