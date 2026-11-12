import { render, unmountAll } from "@specs/helpers/ui/render";
import { RunToggle } from "@src/app/workbench/run-toggle";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

function toggle(overrides: { running?: boolean; runnable?: boolean } = {}) {
  const onRun = vi.fn();
  const onStop = vi.fn();
  const element = (
    <RunToggle
      running={overrides.running ?? false}
      runnable={overrides.runnable ?? true}
      label="Run match"
      onRun={onRun}
      onStop={onStop}
    />
  );
  return { element, onRun, onStop };
}

describe("RunToggle", () => {
  it("starts a run with the page's own wording", async () => {
    const { element, onRun } = toggle();
    await render(element);
    await userEvent.click(page.getByRole("button", { name: "Run match" }));
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("offers to stop while a run is going", async () => {
    const { element, onStop } = toggle({ running: true });
    await render(element);
    await userEvent.click(page.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("cannot start code this arena cannot run", async () => {
    const { element } = toggle({ runnable: false });
    await render(element);
    await expect.element(page.getByRole("button", { name: "Run match" })).toBeDisabled();
  });
});
