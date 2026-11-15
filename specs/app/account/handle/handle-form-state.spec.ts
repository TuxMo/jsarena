import { HandleAttempt, HandleFormState } from "@src/app/account/handle/handle-form-state";
import { describe, expect, it } from "vitest";

const view = (attempt: HandleAttempt) => [attempt.busy(), attempt.error()];
describe("HandleAttempt", () => {
  it("is idle or saving, both without an error", () => {
    expect([view(HandleAttempt.IDLE), view(HandleAttempt.SAVING)]).toEqual([
      [false, ""],
      [true, ""],
    ]);
  });
  it("settles without an error when the handle was saved", () => {
    expect(view(HandleAttempt.settled({ ok: true }))).toEqual([false, ""]);
  });
  it("settles with the reason when the handle was refused", () => {
    expect(view(HandleAttempt.settled({ ok: false, message: "taken" }))).toEqual([false, "taken"]);
  });
});
describe("HandleFormState", () => {
  it("starts empty and idle", () => {
    expect([HandleFormState.EMPTY.value, view(HandleFormState.EMPTY.attempt)]).toEqual([
      "",
      [false, ""],
    ]);
  });
  it("keeps what was typed while saving and after a refusal", () => {
    const typed = HandleFormState.EMPTY.typed("ada");
    const refused = typed.saving().settled({ ok: false, message: "taken" });
    expect([typed.saving().value, view(typed.saving().attempt), view(refused.attempt)]).toEqual([
      "ada",
      [true, ""],
      [false, "taken"],
    ]);
  });
});
