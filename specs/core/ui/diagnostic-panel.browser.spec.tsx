import { render, unmountAll } from "@specs/helpers/ui/render";
import { DiagnosticPanel } from "@src/core/ui/diagnostic-panel";
import { afterEach, describe, expect, it } from "vitest";

afterEach(unmountAll);

async function alertText(element: Parameters<typeof render>[0]): Promise<string> {
  const { container } = await render(element);
  return container.querySelector('[role="alert"]')?.textContent ?? "";
}

describe("DiagnosticPanel", () => {
  it("announces the problem as an alert with a heading", async () => {
    const { container } = await render(
      <DiagnosticPanel diagnostic={{ kind: "runtime-error", detail: "TypeError: x", line: 4 }} />,
    );
    expect(container.querySelector('[role="alert"] h3')?.textContent).toBe(
      "Your strategy threw an error",
    );
  });

  it("shows the player's error message with its line", async () => {
    expect(
      await alertText(
        <DiagnosticPanel
          diagnostic={{ kind: "runtime-error", detail: "TypeError: cannot read x", line: 4 }}
        />,
      ),
    ).toContain("Line 4: TypeError: cannot read x");
  });

  it("says how to recover", async () => {
    expect(
      await alertText(
        <DiagnosticPanel diagnostic={{ kind: "runtime-error", detail: "TypeError: x" }} />,
      ),
    ).toContain("Read the message and the marked line.");
  });

  it("explains that a timeout froze only the monster", async () => {
    expect(
      await alertText(<DiagnosticPanel diagnostic={{ kind: "timeout", detail: "250" }} />),
    ).toContain("Only the monster froze");
  });

  it("shows nothing without a diagnostic", async () => {
    const { container } = await render(<DiagnosticPanel diagnostic={undefined} />);
    expect(container.textContent).toBe("");
  });

  it("does not repeat a detail that is only a limit number", async () => {
    expect(
      await alertText(<DiagnosticPanel diagnostic={{ kind: "timeout", detail: "250" }} />),
    ).not.toContain("250");
  });
  it("explains the problem in the strategy's language", async () => {
    expect(
      await alertText(
        <DiagnosticPanel
          diagnostic={{ kind: "unsupported-result", detail: "decide" }}
          language="javascript"
        />,
      ),
    ).toContain("Remove async and await");
  });
});
