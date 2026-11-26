import { render, unmountAll } from "@specs/helpers/ui/render";
import { GoalBar } from "@src/app/workspace/goal-bar";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  await page.viewport(1280, 900);
});

describe("GoalBar", () => {
  it("names the page and states its goal", async () => {
    await render(<GoalBar title="The Endless Patrol" goal="Reach the exit." />);
    await expect
      .element(page.getByRole("heading", { level: 1, name: "The Endless Patrol" }))
      .toBeVisible();
    await expect.element(page.getByText("Reach the exit.", { exact: true })).toBeVisible();
  });

  it("sets the document title from the page title", async () => {
    await render(<GoalBar title="The Endless Patrol" goal="Reach the exit." />);
    expect(document.title).toBe("The Endless Patrol · JS Arena");
  });

  it("shows the briefing under the goal when there is one", async () => {
    await render(<GoalBar title="Title" goal="Goal" detail="Read this first." />);
    await expect.element(page.getByText("Read this first.")).toBeVisible();
  });

  it("keeps a phone briefing available behind disclosure", async () => {
    await page.viewport(390, 844);
    await render(<GoalBar title="Title" goal="Goal" detail="Read this first." />);
    await expect.element(page.getByText("Read this first.")).not.toBeVisible();
    await page.getByText("Briefing", { exact: true }).click();
    await expect.element(page.getByText("Read this first.")).toBeVisible();
  });

  it("shows what comes before and after the goal", async () => {
    await render(
      <GoalBar title="Title" goal="Goal" leading={<b>Before</b>} trailing={<b>After</b>} />,
    );
    await expect.element(page.getByText("Before")).toBeVisible();
    await expect.element(page.getByText("After")).toBeVisible();
  });

  it("names its region the goal", async () => {
    await render(<GoalBar title="Title" goal="Goal" />);
    await expect.element(page.getByRole("region", { name: "Goal" })).toBeVisible();
  });
});
