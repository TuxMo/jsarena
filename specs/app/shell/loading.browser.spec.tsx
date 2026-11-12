import { render, unmountAll } from "@specs/helpers/ui/render";
import { Loading } from "@src/app/shell/loading";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("Loading", () => {
  it("tells the player what is being prepared", async () => {
    await render(<Loading text="Opening your strategy…" />);
    await expect.element(page.getByRole("status")).toHaveTextContent("Opening your strategy…");
  });
});
