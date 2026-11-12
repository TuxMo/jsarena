import { render, unmountAll } from "@specs/helpers/ui/render";
import { StagePlaceholder } from "@src/core/ui/stage-placeholder";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("StagePlaceholder", () => {
  it("invites the player to run their strategy", async () => {
    await render(<StagePlaceholder />);
    await expect
      .element(page.getByText("No turns yet. Run your strategy to see what happens."))
      .toBeVisible();
  });
});
