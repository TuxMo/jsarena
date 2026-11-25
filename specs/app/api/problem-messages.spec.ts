import { ApiFailure } from "@src/app/api/failure";
import EN from "@src/core/ui/locale/frame.en.json";
import { describe, expect, it } from "vitest";

const failureWith = (code: string, retryAfterSeconds?: number) =>
  ApiFailure.of(code, retryAfterSeconds);

describe("ApiFailure.message", () => {
  it("explains an ended session", () => {
    expect(failureWith("auth.required").message()).toBe(
      "Your session ended. Sign in again to use cloud features.",
    );
  });

  it("explains a handle that is taken", () => {
    expect(failureWith("handle.taken").message()).toBe(
      "That handle is already taken. Choose another.",
    );
  });

  it("states the allowed handle length", () => {
    expect(failureWith("handle.format").message()).toBe(
      "Use 3 to 20 letters, numbers, or underscores.",
    );
  });

  it("states the wait for a rate limit in seconds", () => {
    expect(failureWith("rate.limited", 90).message()).toBe(
      "You have reached the limit for this action. Try again in 90 seconds.",
    );
  });

  it("uses the singular for a one second wait", () => {
    expect(failureWith("pair.limit", 1).message()).toContain("Try again in 1 second.");
  });

  it.each([
    ["name.empty", "Enter a name for your monster."],
    ["name.too-long", "Use 48 characters or fewer for the name."],
    ["name.control", "Use only letters, numbers, spaces, and punctuation in the name."],
    ["name.disallowed", "That name is not allowed. Choose another."],
  ])("explains the %s name rule", (code, text) => {
    expect(failureWith(code).message()).toBe(text);
  });

  it("explains the description length rule", () => {
    expect(failureWith("description.too-long").message()).toBe(
      "Use 280 characters or fewer for the description.",
    );
  });

  it("falls back to a generic message for an unknown code", () => {
    expect(failureWith("something.new").message()).toBe(
      "Something went wrong. Your local data is unchanged.",
    );
  });

  it("never shows server text for an unknown code", () => {
    expect(failureWith("secret detail from the server").message()).not.toContain("secret");
  });

  it("treats a code named like an object property as unknown", () => {
    expect(failureWith("constructor").message()).toContain("Something went wrong");
  });

  it("explains an unreachable and a timed out request", () => {
    expect(failureWith("network.unreachable").message()).toContain("could not be reached");
    expect(failureWith("network.timeout").message()).toContain("took too long");
  });

  it.each(Object.entries(EN.problems.messages))(
    "keeps vendor names out of the text for %s",
    (_, text) => {
      expect(text).not.toMatch(/cloudflare|google|better auth|d1|worker/i);
    },
  );
});
