import { describe, expect, it } from "vitest";

describe("network guard", () => {
  it("rejects a connection to a Google host", async () => {
    await expect(fetch("https://accounts.google.com/o/oauth2/v2/auth")).rejects.toThrow(
      /blocked host/i,
    );
  });

  it("rejects a connection to a Cloudflare host", async () => {
    await expect(fetch("https://api.cloudflare.com/client/v4/user")).rejects.toThrow(
      /blocked host/i,
    );
  });

  it("rejects a subdomain of a blocked host", async () => {
    await expect(fetch("https://oauth2.googleapis.com/token")).rejects.toThrow(/blocked host/i);
  });
});
