import { javascriptLesson } from "@specs/helpers/game/lessons";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { Hints } from "@src/features/learn/drawer/hints";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const { variant } = javascriptLesson();

async function showHints(count: number) {
  for (const _hint of Array.from({ length: count })) {
    void _hint;
    await userEvent.click(page.getByRole("button", { name: "Show a hint" }));
  }
}

describe("Hints", () => {
  it("starts with no hints shown", async () => {
    const { container } = await render(<Hints variant={variant} onReveal={vi.fn()} />);
    expect(container.querySelectorAll("li")).toHaveLength(0);
  });

  it("shows one more hint each time it is asked", async () => {
    const { container } = await render(<Hints variant={variant} onReveal={vi.fn()} />);
    await showHints(2);
    expect([...container.querySelectorAll("li")].map((item) => item.textContent)).toEqual(
      variant.hints.slice(0, 2),
    );
  });

  it("offers the solution only after the last hint", async () => {
    const onReveal = vi.fn();
    await render(<Hints variant={variant} onReveal={onReveal} />);
    await showHints(3);
    await expect.element(page.getByRole("button", { name: "Show a hint" })).not.toBeInTheDocument();
    await userEvent.click(page.getByRole("button", { name: "Reveal the solution" }));
    expect(onReveal).toHaveBeenCalledTimes(1);
  });
  it("announces each new hint through a region that is there from the start", async () => {
    const { container } = await render(<Hints variant={variant} onReveal={vi.fn()} />);
    const region = container.querySelector("[aria-live=polite]");
    await showHints(1);
    expect([region !== null, region?.textContent]).toEqual([true, variant.hints[0]]);
  });
});
