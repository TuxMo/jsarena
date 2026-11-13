import { specController } from "@specs/helpers/game/draft-controller";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { RunControls } from "@src/app/workbench/run-controls";
import { replaceSource } from "@src/core/storage/draft";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const actions = <button type="button">Run</button>;

describe("RunControls", () => {
  it("shows the page's actions and the run status", async () => {
    await render(<RunControls controller={specController()} status="Running…" actions={actions} />);
    await expect.element(page.getByRole("button", { name: "Run" })).toBeVisible();
    await expect.element(page.getByRole("status")).toHaveTextContent("Running…");
  });

  it("names the group of controls", async () => {
    await render(<RunControls controller={specController()} status="" actions={actions} />);
    await expect.element(page.getByRole("group", { name: "Run controls" })).toBeVisible();
  });

  it("offers to restore earlier code only when there is some", async () => {
    const { rerender } = await render(
      <RunControls controller={specController()} status="" actions={actions} />,
    );
    await expect
      .element(page.getByRole("button", { name: "Restore previous code" }))
      .not.toBeInTheDocument();
    const base = specController();
    const controller = specController({ draft: replaceSource(base.draft, "newer", 2) });
    await rerender(<RunControls controller={controller} status="" actions={actions} />);
    await userEvent.click(page.getByRole("button", { name: "Restore previous code" }));
    expect(controller.restore).toHaveBeenCalledTimes(1);
  });

  it("keeps keyboard focus in the controls after restoring the last earlier version", async () => {
    const base = specController();
    const controller = specController({ draft: replaceSource(base.draft, "newer", 2) });
    const { rerender } = await render(
      <RunControls controller={controller} status="" actions={actions} />,
    );
    await userEvent.click(page.getByRole("button", { name: "Restore previous code" }));
    await rerender(<RunControls controller={base} status="" actions={actions} />);
    await expect.element(page.getByRole("button", { name: "Run" })).toHaveFocus();
  });

  it("leaves focus on Restore while earlier versions remain", async () => {
    const base = specController();
    const twice = replaceSource(replaceSource(base.draft, "newer", 2), "newest", 3);
    await render(
      <RunControls controller={specController({ draft: twice })} status="" actions={actions} />,
    );
    await userEvent.click(page.getByRole("button", { name: "Restore previous code" }));
    await expect.element(page.getByRole("button", { name: "Restore previous code" })).toHaveFocus();
  });
});
