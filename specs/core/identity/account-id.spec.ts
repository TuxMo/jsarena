import { AccountId } from "@src/core/identity/account-id";
import { IdentityRejected } from "@src/core/identity/identity-rejected";
import { AccessProblem } from "@src/core/problems/code";
import { describe, expect, it } from "vitest";

describe("AccountId", () => {
  it("keeps the text of a well-formed account identifier", () => {
    expect(AccountId.parse("player-1.a_b").value()).toBe("player-1.a_b");
  });
  it("accepts an identifier of the longest length", () => {
    expect(AccountId.parse("a".repeat(64)).value()).toHaveLength(64);
  });
  it.each(["", "has space", "slash/inside", "a".repeat(65)])("rejects %j", (text) => {
    expect(() => AccountId.parse(text)).toThrow(IdentityRejected);
  });
  it("rejects with the internal problem code", () => {
    expect(() => AccountId.parse("")).toThrow(
      expect.objectContaining({ code: AccessProblem.INTERNAL }),
    );
  });
  it("equals an account identifier with the same text only", () => {
    const ada = AccountId.parse("ada");
    expect([ada.equals(AccountId.parse("ada")), ada.equals(AccountId.parse("bob"))]).toEqual([
      true,
      false,
    ]);
  });
});
