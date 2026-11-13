import { render, unmountAll } from "@specs/helpers/ui/render";
import { expectText } from "@specs/helpers/ui/text";
import { ProblemsPane } from "@src/app/workspace/problems-pane";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("ProblemsPane", () => {
  it("says so when there are no problems", async () => {
    await render(<ProblemsPane diagnostic={undefined} language="javascript" />);
    await expect.element(page.getByText("No problems found.")).toBeVisible();
  });

  it("explains a problem", async () => {
    const diagnostic = { kind: "timeout" as const, detail: "250" };
    await render(<ProblemsPane diagnostic={diagnostic} language="javascript" />);
    await expectText(page.getByRole("alert"), /The strategy ran out of time/);
  });

  it("does not claim there are no problems when there is one", async () => {
    const diagnostic = { kind: "timeout" as const, detail: "250" };
    await render(<ProblemsPane diagnostic={diagnostic} language="javascript" />);
    await expect.element(page.getByText("No problems found.")).not.toBeInTheDocument();
  });
});
