import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { ForkNote } from "@src/features/gallery/entry/fork-note";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("ForkNote", () => {
  it("links to the bot it was forked from, naming the owner's handle", async () => {
    await renderInApp(<ForkNote forkedFrom={{ link: { itemId: "bot 0", handle: "bob" } }} />);
    const link = page.getByRole("link", { name: "Forked from bob" });
    await expect.element(link).toHaveAttribute("href", "/gallery/bot%200");
  });

  it("says the source is gone, with no link and no handle", async () => {
    const { container } = await renderInApp(<ForkNote forkedFrom={{ unavailable: true }} />);
    await expect
      .element(page.getByText("forked from a bot that is no longer available"))
      .toBeVisible();
    expect(container.querySelector("a")).toBeNull();
  });

  it("shows nothing for a bot that was not forked", async () => {
    const { container } = await renderInApp(<ForkNote forkedFrom={null} />);
    expect(container.textContent).toBe("");
  });
});
