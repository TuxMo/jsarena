import { MotionChoice } from "@src/app/motion/motion-choice";
import { describe, expect, it } from "vitest";

describe("MotionChoice", () => {
  it("follows the system until something is saved or chosen", () => {
    expect(MotionChoice.INITIAL.look(false).preference()).toBe("system");
  });
  it("shows the saved preference once it is loaded", () => {
    expect(MotionChoice.INITIAL.loaded("full").look(false).preference()).toBe("full");
  });
  it("keeps a choice made before the saved preference loaded", () => {
    const choice = MotionChoice.INITIAL.chosenBy("reduced").loaded("full");
    expect(choice.look(false).preference()).toBe("reduced");
  });
  it("stays the same choice when the loaded preference is already shown", () => {
    expect(MotionChoice.INITIAL.loaded("system")).toBe(MotionChoice.INITIAL);
  });
  it("reduces motion when asked to, whatever the system prefers", () => {
    expect(MotionChoice.INITIAL.chosenBy("reduced").look(false).isReduced()).toBe(true);
  });
  it("animates when full motion is chosen, whatever the system prefers", () => {
    expect(MotionChoice.INITIAL.chosenBy("full").look(true).isReduced()).toBe(false);
  });
  it("follows the system setting when the system is chosen", () => {
    expect(MotionChoice.INITIAL.look(true).isReduced()).toBe(true);
  });
});
