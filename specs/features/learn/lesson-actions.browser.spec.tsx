import { render, unmountAll } from "@specs/helpers/ui/render";
import { LessonBattleAction, LessonResetAction } from "@src/features/learn/lesson-actions";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("LessonResetAction", () => {
  it("resets from its separate strategy-header action", async () => {
    const onReset = vi.fn();
    await render(<LessonResetAction running={false} onReset={onReset} />);
    await userEvent.click(page.getByRole("button", { name: "Reset to starter code" }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("keeps the strategy-header reset disabled while running", async () => {
    await render(<LessonResetAction running onReset={vi.fn()} />);
    await expect
      .element(page.getByRole("button", { name: "Reset to starter code" }))
      .toBeDisabled();
  });
});

describe("LessonBattleAction", () => {
  it("opens Battle", async () => {
    const onBattle = vi.fn();
    await render(<LessonBattleAction onBattle={onBattle} />);
    await userEvent.click(page.getByRole("button", { name: "Try in Battle" }));
    expect(onBattle).toHaveBeenCalledTimes(1);
  });
});
