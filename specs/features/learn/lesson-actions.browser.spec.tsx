import { render, unmountAll } from "@specs/helpers/ui/render";
import { LessonActions, type LessonActionsProps } from "@src/features/learn/lesson-actions";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

function props(overrides: Partial<LessonActionsProps> = {}): LessonActionsProps {
  return {
    running: false,
    runnable: true,
    onRun: vi.fn(),
    onStop: vi.fn(),
    onReset: vi.fn(),
    onBattle: vi.fn(),
    ...overrides,
  };
}

describe("LessonActions", () => {
  it.each([
    ["Run", "onRun"],
    ["Reset to starter code", "onReset"],
    ["Try in Battle", "onBattle"],
  ] as const)("%s calls %s", async (name, handler) => {
    const actions = props();
    await render(<LessonActions {...actions} />);
    await userEvent.click(page.getByRole("button", { name }));
    expect(actions[handler]).toHaveBeenCalledTimes(1);
  });

  it("offers Stop while running and keeps the code from being reset", async () => {
    const actions = props({ running: true });
    await render(<LessonActions {...actions} />);
    await expect
      .element(page.getByRole("button", { name: "Reset to starter code" }))
      .toBeDisabled();
    await userEvent.click(page.getByRole("button", { name: "Stop" }));
    expect(actions.onStop).toHaveBeenCalledTimes(1);
  });

  it("will not run a strategy the arena cannot run", async () => {
    await render(<LessonActions {...props({ runnable: false })} />);
    await expect.element(page.getByRole("button", { name: "Run" })).toBeDisabled();
  });
});
