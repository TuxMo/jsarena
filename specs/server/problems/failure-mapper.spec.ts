import { IdentityRejected } from "@src/core/identity/identity-rejected";
import { RateLimited } from "@src/core/limits/rate-limited";
import { RetryAfter } from "@src/core/limits/retry-after";
import { AccessProblem, IdentityProblem } from "@src/core/problems/code";
import { ApiError } from "@src/server/problems/api-error";
import { FailureMapper } from "@src/server/problems/failure-mapper";
import { describe, expect, it } from "vitest";

const mapper = FailureMapper.internal();
const limited = () => new RateLimited(RetryAfter.fromWait(7_000, 60_000));
const shape = (error: unknown) => {
  const { status, code, retryAfterSeconds } = error as ApiError;
  return { status, code, retryAfterSeconds };
};
describe("FailureMapper.around", () => {
  it("returns what the work resolves to", async () => {
    expect(
      await FailureMapper.storing(AccessProblem.DATABASE_FAILED).around(async () => "ada"),
    ).toBe("ada");
  });
  it("turns a domain refusal into its problem", async () => {
    const work = async () => Promise.reject(limited());
    await expect(FailureMapper.storing(AccessProblem.DATABASE_FAILED).around(work)).rejects.toEqual(
      expect.objectContaining({ code: "rate.limited", retryAfterSeconds: 7 }),
    );
  });
  it("answers an unknown failure with the storage problem", async () => {
    const work = async () => Promise.reject(new Error("D1_ERROR"));
    await expect(FailureMapper.storing(AccessProblem.DELETION_FAILED).around(work)).rejects.toEqual(
      expect.objectContaining({ code: "deletion.failed", status: 500 }),
    );
  });
});
describe("FailureMapper.map", () => {
  it("keeps an api error as it is", () => {
    const refused = ApiError.of(AccessProblem.NOT_FOUND);
    expect(mapper.map(refused)).toBe(refused);
  });
  it("maps a known domain failure", () => {
    expect(shape(mapper.map(limited()))).toEqual({
      status: 429,
      code: "rate.limited",
      retryAfterSeconds: 7,
    });
  });
  it("turns an identity rejection into an unprocessable problem with its code", () => {
    const rejected = new IdentityRejected(IdentityProblem.HANDLE_FORMAT);
    expect(shape(mapper.map(rejected))).toMatchObject({ code: "handle.format", status: 422 });
  });

  it("keeps an identity rejection of the internal code an internal failure", () => {
    const rejected = new IdentityRejected(AccessProblem.INTERNAL);
    expect(shape(mapper.map(rejected))).toMatchObject({ code: "internal", status: 500 });
  });

  it("answers any unknown failure with the generic internal problem", () => {
    expect(shape(mapper.map(new RangeError("SELECT * FROM player")))).toEqual({
      status: 500,
      code: "internal",
      retryAfterSeconds: undefined,
    });
  });
});
