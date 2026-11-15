import { render, unmountAll } from "@specs/helpers/ui/render";
import { OpponentButton } from "@src/features/battle/opponent/opponent-button";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("OpponentButton", () => {
  it("names the chosen opponent in one line", async () => {
    await render(<OpponentButton selectedId="chaser" onChoose={vi.fn()} disabled={false} />);
    await expect
      .element(page.getByRole("button", { name: "Opponent: The Hungry Chaser" }))
      .toBeVisible();
  });

  it("keeps the full list closed until asked", async () => {
    await render(<OpponentButton selectedId="chaser" onChoose={vi.fn()} disabled={false} />);
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens the list of opponents and reports a new choice", async () => {
    const onChoose = vi.fn();
    await render(<OpponentButton selectedId="chaser" onChoose={onChoose} disabled={false} />);
    await userEvent.click(page.getByRole("button", { name: /^Opponent:/ }));
    await userEvent.click(page.getByRole("radio", { name: /The Lantern Patrol/ }));
    expect(onChoose).toHaveBeenCalledWith("patrol");
  });

  it("closes the list once an opponent is chosen", async () => {
    await render(<OpponentButton selectedId="chaser" onChoose={vi.fn()} disabled={false} />);
    await userEvent.click(page.getByRole("button", { name: /^Opponent:/ }));
    await userEvent.click(page.getByRole("radio", { name: /The Lantern Patrol/ }));
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes the list without a choice on request", async () => {
    const onChoose = vi.fn();
    await render(<OpponentButton selectedId="chaser" onChoose={onChoose} disabled={false} />);
    await userEvent.click(page.getByRole("button", { name: /^Opponent:/ }));
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    expect(onChoose).not.toHaveBeenCalled();
  });

  it("cannot change opponents during a match", async () => {
    await render(<OpponentButton selectedId="chaser" onChoose={vi.fn()} disabled />);
    await expect.element(page.getByRole("button", { name: /^Opponent:/ })).toBeDisabled();
  });
});
