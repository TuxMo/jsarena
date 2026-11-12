import { render, unmountAll } from "@specs/helpers/ui/render";
import { BattleActions, type BattleActionsProps } from "@src/features/battle/battle-actions";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

function props(overrides: Partial<BattleActionsProps> = {}): BattleActionsProps {
  return {
    running: false,
    runnable: true,
    onRun: vi.fn(),
    onStop: vi.fn(),
    transfer: <span>transfer controls</span>,
    ...overrides,
  };
}

describe("BattleActions", () => {
  it("runs a match", async () => {
    const actions = props();
    await render(<BattleActions {...actions} />);
    await userEvent.click(page.getByRole("button", { name: "Run match" }));
    expect(actions.onRun).toHaveBeenCalledTimes(1);
  });

  it("stops a running match", async () => {
    const actions = props({ running: true });
    await render(<BattleActions {...actions} />);
    await userEvent.click(page.getByRole("button", { name: "Stop" }));
    expect(actions.onStop).toHaveBeenCalledTimes(1);
  });

  it("will not run a strategy the arena cannot run", async () => {
    await render(<BattleActions {...props({ runnable: false })} />);
    await expect.element(page.getByRole("button", { name: "Run match" })).toBeDisabled();
  });

  it("includes the strategy file controls", async () => {
    await render(<BattleActions {...props()} />);
    await expect.element(page.getByText("transfer controls")).toBeVisible();
  });
});
