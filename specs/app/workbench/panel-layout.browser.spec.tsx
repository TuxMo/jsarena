import { render, unmountAll } from "@specs/helpers/ui/render";
import { PanelLayout } from "@src/app/workbench/panel-layout";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  await page.viewport(1280, 900);
});

const layout = <PanelLayout stage={<p>The arena</p>} work={<p>The code</p>} />;

describe("PanelLayout", () => {
  it("shows the arena and the code side by side on a wide screen", async () => {
    await render(layout);
    await expect.element(page.getByText("The arena")).toBeVisible();
    await expect.element(page.getByText("The code")).toBeVisible();
    await expect.element(page.getByRole("group", { name: "Show" })).not.toBeInTheDocument();
  });

  it("shows one panel at a time on a narrow screen, starting with the code", async () => {
    await page.viewport(800, 600);
    await render(layout);
    await expect.element(page.getByText("The code")).toBeVisible();
    await expect.element(page.getByText("The arena")).not.toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Code" }))
      .toHaveAttribute("aria-pressed", "true");
  });

  it("points to new results waiting in the hidden arena until it is opened", async () => {
    await page.viewport(800, 600);
    const { rerender } = await render(
      <PanelLayout stage={<p>The arena</p>} work={<p>The code</p>} results={undefined} />,
    );
    await rerender(
      <PanelLayout stage={<p>The arena</p>} work={<p>The code</p>} results={{ run: 1 }} />,
    );
    await userEvent.click(page.getByRole("button", { name: "Arena, new results" }));
    await expect.element(page.getByRole("button", { name: "Arena", exact: true })).toBeVisible();
    await expect.element(page.getByText("The arena")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Code" }));
    await expect.element(page.getByRole("button", { name: "Arena", exact: true })).toBeVisible();
  });

  it("switches to the arena on request", async () => {
    await page.viewport(800, 600);
    await render(layout);
    await userEvent.click(page.getByRole("button", { name: "Arena" }));
    await expect.element(page.getByText("The arena")).toBeVisible();
    await expect.element(page.getByText("The code")).not.toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Arena" }))
      .toHaveAttribute("aria-pressed", "true");
  });
});
