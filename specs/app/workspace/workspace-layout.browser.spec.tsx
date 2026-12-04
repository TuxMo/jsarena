import { render, unmountAll } from "@specs/helpers/ui/render";
import { WorkspaceLayout } from "@src/app/workspace/workspace-layout";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const slots = {
  goal: <p>The goal</p>,
  stage: <p>The arena</p>,
  editor: <p>The code</p>,
  controls: <p>The controls</p>,
  drawer: <p>The details</p>,
};

function textsInOrder(): readonly string[] {
  return [...document.querySelectorAll(".workspace p")].map((paragraph) => paragraph.textContent);
}

describe("WorkspaceLayout", () => {
  it("reads from the goal to the arena, the code, the details and the controls", async () => {
    await render(<WorkspaceLayout {...slots} />);
    expect(textsInOrder()).toEqual([
      "The goal",
      "The arena",
      "The code",
      "The details",
      "The controls",
    ]);
  });

  it("puts a spanning goal before the side column and work surface", async () => {
    await render(<WorkspaceLayout {...slots} side={<p>The side</p>} />);
    expect(textsInOrder()).toEqual([
      "The goal",
      "The side",
      "The arena",
      "The code",
      "The details",
      "The controls",
    ]);
  });

  it("places navigation after the work surface and before its controls", async () => {
    await render(<WorkspaceLayout {...slots} navigation={<p>The navigation</p>} />);
    expect(textsInOrder()).toEqual([
      "The goal",
      "The arena",
      "The code",
      "The details",
      "The navigation",
      "The controls",
    ]);
  });

  it("keeps actions in the lower console without duplicating details", async () => {
    await render(<WorkspaceLayout {...slots} />);
    const console = document.querySelector(".workbench-console");
    expect(console?.textContent).toContain("The controls");
    expect(console?.textContent).not.toContain("The details");
  });

  it("places details after the editor in the work surface", async () => {
    await render(<WorkspaceLayout {...slots} />);
    const surface = document.querySelector(".stage-editor");
    expect(surface?.textContent).toContain("The arenaThe codeThe details");
  });

  it("marks the layout as having a side column only when there is one", async () => {
    await render(<WorkspaceLayout {...slots} />);
    await expect.element(page.getByText("The goal")).toBeVisible();
    expect(document.querySelector(".workspace.with-side")).toBeNull();
  });

  it("marks the layout as having a side column when there is one", async () => {
    await render(<WorkspaceLayout {...slots} side={<p>The side</p>} />);
    expect(document.querySelector(".workspace.with-side")).not.toBeNull();
  });

  it("switches explicitly between arena, code and details on a phone", async () => {
    await page.viewport(390, 844);
    await render(<WorkspaceLayout {...slots} />);
    await userEvent.click(page.getByRole("tab", { name: "Code" }));
    await expect
      .element(page.getByRole("tab", { name: "Code" }))
      .toHaveAttribute("aria-selected", "true");
    await userEvent.click(page.getByRole("tab", { name: "Details" }));
    await expect
      .element(page.getByRole("tab", { name: "Details" }))
      .toHaveAttribute("aria-selected", "true");
  });

  it("reveals phone guidance with the details panel", async () => {
    await page.viewport(390, 844);
    await render(<WorkspaceLayout {...slots} guidance={<p>The guidance</p>} />);
    await expect.element(page.getByText("The guidance")).not.toBeVisible();
    await userEvent.click(page.getByRole("tab", { name: "Details" }));
    await expect.element(page.getByText("Briefing", { exact: true })).toBeVisible();
    await userEvent.click(page.getByText("Briefing", { exact: true }));
    await expect.element(page.getByText("The guidance")).toBeVisible();
  });
});
