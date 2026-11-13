import { render, unmountAll } from "@specs/helpers/ui/render";
import { Sheet } from "@src/app/workspace/sheet";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("Sheet", () => {
  it("opens as a named dialog holding what it is given", async () => {
    await render(
      <Sheet label="Opponent" onClose={vi.fn()}>
        <p>The roster</p>
      </Sheet>,
    );
    await expect.element(page.getByRole("dialog", { name: "Opponent" })).toBeVisible();
    await expect.element(page.getByText("The roster")).toBeVisible();
  });

  it("reports that it closed when its close button is pressed", async () => {
    const onClose = vi.fn();
    await render(
      <Sheet label="Opponent" onClose={onClose}>
        <p>The roster</p>
      </Sheet>,
    );
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    await expect.poll(() => onClose.mock.calls.length).toBe(1);
  });

  it("reports that it closed when the escape key is pressed", async () => {
    const onClose = vi.fn();
    await render(
      <Sheet label="Opponent" onClose={onClose}>
        <p>The roster</p>
      </Sheet>,
    );
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => onClose.mock.calls.length).toBe(1);
  });
});
