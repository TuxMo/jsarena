import { render, unmountAll } from "@specs/helpers/ui/render";
import { useLessonList } from "@src/features/learn/navigation/use-lesson-list";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  await page.viewport(1280, 900);
});

function Probe() {
  const list = useLessonList();
  return (
    <button type="button" onClick={() => list.toggle()}>
      {list.isOpen() ? "open" : "closed"}
    </button>
  );
}

describe("useLessonList", () => {
  it("starts closed on a wide screen", async () => {
    await render(<Probe />);
    await expect.element(page.getByRole("button", { name: "closed" })).toBeVisible();
  });

  it("starts closed on a narrow screen", async () => {
    await page.viewport(800, 900);
    await render(<Probe />);
    await expect.element(page.getByRole("button", { name: "closed" })).toBeVisible();
  });

  it("opens and closes on request", async () => {
    await render(<Probe />);
    await userEvent.click(page.getByRole("button"));
    await expect.element(page.getByRole("button", { name: "open" })).toBeVisible();
    await userEvent.click(page.getByRole("button"));
    await expect.element(page.getByRole("button", { name: "closed" })).toBeVisible();
  });
});
