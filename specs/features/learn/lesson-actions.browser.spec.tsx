import { render, unmountAll } from "@specs/helpers/ui/render";
import {
  LessonActions,
  type LessonActionsProps,
  LessonResetAction,
} from "@src/features/learn/lesson-actions";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

function props(overrides: Partial<LessonActionsProps> = {}): LessonActionsProps {
  return {
    running: false,
    runnable: true,
    onRun: vi.fn(),
    onStop: vi.fn(),
    onBattle: vi.fn(),
    ...overrides,
  };
}

describe("LessonActions", () => {
  it.each([
    ["Run", "onRun"],
    ["Try in Battle", "onBattle"],
  ] as const)("%s calls %s", async (name, handler) => {
    const actions = props();
    await render(<LessonActions {...actions} />);
    await userEvent.click(page.getByRole("button", { name }));
    expect(actions[handler]).toHaveBeenCalledTimes(1);
  });

  it("offers Stop while running", async () => {
    const actions = props({ running: true });
    await render(<LessonActions {...actions} />);
    await userEvent.click(page.getByRole("button", { name: "Stop" }));
    expect(actions.onStop).toHaveBeenCalledTimes(1);
  });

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

  it("will not run a strategy the arena cannot run", async () => {
    await render(<LessonActions {...props({ runnable: false })} />);
    await expect.element(page.getByRole("button", { name: "Run" })).toBeDisabled();
  });
});
