import { render, unmountAll } from "@specs/helpers/ui/render";
import { Drawer } from "@src/app/workspace/drawer";
import { DrawerPane } from "@src/app/workspace/drawer-pane";
import EN from "@src/core/ui/locale/en.json";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const tabs = [
  { id: DrawerPane.RESULTS.name, label: EN.drawer.results, content: <p>The results</p> },
  { id: DrawerPane.PROBLEMS.name, label: EN.drawer.problems, content: <p>The problems</p> },
  { id: DrawerPane.HINTS.name, label: EN.drawer.hints, content: <p>The hints</p> },
];

describe("Drawer", () => {
  it("shows the results first and keeps the other panels hidden", async () => {
    await render(<Drawer tabs={tabs} problem={false} results={undefined} />);
    await expect.element(page.getByText("The results")).toBeVisible();
    await expect.element(page.getByText("The hints")).not.toBeVisible();
  });

  it("shows the panel of the chosen tab and marks the tab as pressed", async () => {
    await render(<Drawer tabs={tabs} problem={false} results={undefined} />);
    await userEvent.click(page.getByRole("button", { name: EN.drawer.hints }));
    await expect.element(page.getByText("The hints")).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: EN.drawer.hints }))
      .toHaveAttribute("aria-pressed", "true");
  });

  it("opens the problems by itself when there is one", async () => {
    await render(<Drawer tabs={tabs} problem results={undefined} />);
    await expect.element(page.getByText("The problems")).toBeVisible();
    await expect.element(page.getByText("The results")).not.toBeVisible();
  });

  it("flags the problems tab when there is a problem", async () => {
    await render(<Drawer tabs={tabs} problem results={undefined} />);
    await expect
      .element(page.getByRole("button", { name: `${EN.drawer.problems} ${EN.drawer.attention}` }))
      .toBeVisible();
  });

  it("leaves the problems tab unflagged when everything is fine", async () => {
    await render(<Drawer tabs={tabs} problem={false} results={undefined} />);
    await expect
      .element(page.getByRole("button", { name: EN.drawer.problems, exact: true }))
      .toBeVisible();
  });

  it("heads the open panel with the name of its tab", async () => {
    await render(<Drawer tabs={tabs} problem={false} results={undefined} />);
    await expect
      .element(page.getByRole("heading", { level: 2, name: EN.drawer.results }))
      .toBeInTheDocument();
  });

  it("lets keyboard users focus the open scrollable panel", async () => {
    const { container } = await render(<Drawer tabs={tabs} problem={false} results={undefined} />);
    expect(container.querySelector(".drawer-pane:not([hidden])")).toHaveAttribute("tabindex", "0");
    expect(container.querySelector(".drawer-pane[hidden]")).not.toHaveAttribute("tabindex");
  });

  it("names the area it fills", async () => {
    await render(<Drawer tabs={tabs} problem={false} results={undefined} />);
    await expect.element(page.getByRole("region", { name: EN.drawer.label })).toBeVisible();
  });
});
