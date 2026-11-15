import { IdToken } from "@src/server/auth/google/id-token";
import { describe, expect, it } from "vitest";
import { unsignedIdToken } from "./id-token";

const CLIENT_ID = "client-1";
describe("IdToken.subject", () => {
  it("returns the subject when the audience is this client", () => {
    const token = unsignedIdToken({ sub: "1234", aud: CLIENT_ID, email: "a@example.com" });
    expect(new IdToken(token).subject(CLIENT_ID)).toBe("1234");
  });
  it("returns null when the audience is another client", () => {
    const token = unsignedIdToken({ sub: "1234", aud: "someone-else" });
    expect(new IdToken(token).subject(CLIENT_ID)).toBeNull();
  });
  it.each([
    ["a missing subject", { aud: CLIENT_ID }],
    ["an empty subject", { sub: "", aud: CLIENT_ID }],
    ["a numeric subject", { sub: 12, aud: CLIENT_ID }],
    ["claims that are not an object", "text"],
  ])("returns null for %s", (_label, claims) => {
    expect(new IdToken(unsignedIdToken(claims)).subject(CLIENT_ID)).toBeNull();
  });
  it.each([
    ["no token", undefined],
    ["an empty token", ""],
    ["a token without three parts", "only.two"],
    ["a payload that is not base64", "a.%%%.c"],
    ["a payload that is not JSON", `a.${btoa("not json")}.c`],
  ])("returns null for %s", (_label, token) => {
    expect(new IdToken(token).subject(CLIENT_ID)).toBeNull();
  });
});
