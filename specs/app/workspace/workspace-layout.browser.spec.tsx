import { render, unmountAll } from "@specs/helpers/ui/render";
import { WorkspaceLayout } from "@src/app/workspace/workspace-layout";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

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
  it("reads from the goal to the arena, the code, the controls and the details", async () => {
    await render(<WorkspaceLayout {...slots} />);
    expect(textsInOrder()).toEqual([
      "The goal",
      "The arena",
      "The code",
      "The controls",
      "The details",
    ]);
  });

  it("puts a side column before everything else", async () => {
    await render(<WorkspaceLayout {...slots} side={<p>The side</p>} />);
    expect(textsInOrder()[0]).toBe("The side");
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
});
