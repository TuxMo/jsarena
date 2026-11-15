import { render, unmountAll } from "@specs/helpers/ui/render";
import { DrawerPane } from "@src/app/workspace/drawer-pane";
import { useDrawerTab } from "@src/app/workspace/use-drawer-tab";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

type ProbeProps = { readonly problem: boolean; readonly results: unknown };

function Probe({ problem, results }: ProbeProps) {
  const tabs = useDrawerTab(problem, results);
  return (
    <button type="button" onClick={() => tabs.show(DrawerPane.HINTS.name)}>
      {tabs.active()}
    </button>
  );
}

describe("useDrawerTab", () => {
  it("starts on the results", async () => {
    await render(<Probe problem={false} results={undefined} />);
    await expect.element(page.getByRole("button", { name: DrawerPane.RESULTS.name })).toBeVisible();
  });

  it("starts on the problems when there is a problem", async () => {
    await render(<Probe problem results={undefined} />);
    await expect
      .element(page.getByRole("button", { name: DrawerPane.PROBLEMS.name }))
      .toBeVisible();
  });

  it("keeps the tab the player chose", async () => {
    const { rerender } = await render(<Probe problem={false} results="a" />);
    await userEvent.click(page.getByRole("button"));
    await rerender(<Probe problem={false} results="a" />);
    await expect.element(page.getByRole("button", { name: DrawerPane.HINTS.name })).toBeVisible();
  });

  it("returns to the results when new results arrive", async () => {
    const { rerender } = await render(<Probe problem={false} results="a" />);
    await userEvent.click(page.getByRole("button"));
    await rerender(<Probe problem={false} results="b" />);
    await expect.element(page.getByRole("button", { name: DrawerPane.RESULTS.name })).toBeVisible();
  });

  it("jumps to the problems when one appears and back when it clears", async () => {
    const { rerender } = await render(<Probe problem={false} results="a" />);
    await rerender(<Probe problem results="a" />);
    await expect
      .element(page.getByRole("button", { name: DrawerPane.PROBLEMS.name }))
      .toBeVisible();
    await rerender(<Probe problem={false} results="a" />);
    await expect.element(page.getByRole("button", { name: DrawerPane.RESULTS.name })).toBeVisible();
  });
});
