import { PublicAccess } from "@src/server/app/access/public";
import { describe, expect, it } from "vitest";

describe("PublicAccess", () => {
  it("admits the request without consulting any guard", async () => {
    expect(await new PublicAccess().principalFor()).toBeUndefined();
  });
});
