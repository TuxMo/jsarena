import { ApiFailure } from "@src/app/api/failure";
import { Failed, Pending, Ready } from "@src/app/remote/remote";
import { describe, expect, it } from "vitest";

const VIEWS = {
  loading: () => "loading view",
  failed: (failure: { readonly code: string }) => `failed view ${failure.code}`,
  ready: (value: number) => `ready view ${value}`,
};
describe("Remote states", () => {
  it("shows the loading view while pending", () => {
    expect(new Pending().show(VIEWS)).toBe("loading view");
  });
  it("shows the failed view with the failure", () => {
    expect(new Failed(ApiFailure.of("db.failed")).show(VIEWS)).toBe("failed view db.failed");
  });
  it("shows the ready view with the value", () => {
    expect(new Ready(5).show(VIEWS)).toBe("ready view 5");
  });
});
