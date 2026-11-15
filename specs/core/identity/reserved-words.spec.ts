import { ReservedWords } from "@src/core/identity/reserved-words";
import { describe, expect, it } from "vitest";

describe("ReservedWords.isReserved", () => {
  const list = new ReservedWords(["admin", "root"]);
  it("matches a whole listed word", () => {
    expect(list.isReserved("admin")).toBe(true);
  });
  it("matches a listed word between separators", () => {
    expect(list.isReserved("the_root-user")).toBe(true);
  });
  it("matches a listed word split by separators", () => {
    expect(list.isReserved("a_d_m_i_n")).toBe(true);
  });
  it("accepts text without a listed word", () => {
    expect(list.isReserved("gardener")).toBe(false);
  });
  it("does not match a listed word buried inside a longer word", () => {
    expect(list.isReserved("administrator1")).toBe(false);
  });
  it("accepts anything against an empty list", () => {
    expect(new ReservedWords([]).isReserved("admin")).toBe(false);
  });
  it("normalizes the words it is given", () => {
    expect(new ReservedWords(["ＡＤＭＩＮ"]).isReserved("admin")).toBe(true);
  });
  it("reserves staff and product words", () => {
    expect(ReservedWords.STANDARD.isReserved("jsarena")).toBe(true);
  });
});
