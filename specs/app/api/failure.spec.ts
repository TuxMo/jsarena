import { ApiFailure, FailureCodes, RetryWait } from "@src/app/api/failure";
import { describe, expect, it } from "vitest";

describe("ApiFailure", () => {
  it("names the four failures the client raises itself", () => {
    expect([
      ApiFailure.UNREACHABLE.code,
      ApiFailure.TIMED_OUT.code,
      ApiFailure.RESPONSE_INVALID.code,
      ApiFailure.SESSION_ENDED.code,
    ]).toEqual(["network.unreachable", "network.timeout", "response.invalid", "auth.required"]);
  });
  it("carries the wait the server asked for", () => {
    expect([
      ApiFailure.of("rate.limited", 30).wait().inSeconds(),
      ApiFailure.of("x").wait().inSeconds(),
    ]).toEqual([30, undefined]);
  });
  it("knows when the session ended", () => {
    expect([
      ApiFailure.SESSION_ENDED.isSessionEnded(),
      ApiFailure.of("handle.taken").isSessionEnded(),
    ]).toEqual([true, false]);
  });
});
describe("FailureCodes", () => {
  it("contains a failure whose code it lists", () => {
    const codes = FailureCodes.of("a.one", "a.two");
    expect([
      codes.contains(ApiFailure.of("a.two")),
      codes.contains(ApiFailure.of("a.three")),
    ]).toEqual([true, false]);
  });
});
describe("RetryWait", () => {
  it("leaves the text alone when there is no wait", () => {
    expect(RetryWait.NONE.appendedTo("Hello.", (text, seconds) => `${text}${seconds}`)).toBe(
      "Hello.",
    );
  });
  it("hands the text and the seconds to the join when there is a wait", () => {
    const join = (text: string, seconds: number) => `${text} in ${seconds}`;
    expect(RetryWait.seconds(5).appendedTo("Hello.", join)).toBe("Hello. in 5");
  });
});
