import { specController } from "@specs/helpers/game/draft-controller";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { expectText } from "@specs/helpers/ui/text";
import { Workbench, type WorkbenchProps } from "@src/app/workbench/workbench";
import { newDraft, replaceSource } from "@src/core/storage/draft";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

function props(overrides: Partial<WorkbenchProps> = {}): WorkbenchProps {
  return {
    controller: specController(),
    diagnostic: undefined,
    runnable: true,
    status: "",
    actions: <button type="button">Run</button>,
    ...overrides,
  };
}

describe("Workbench", () => {
  it("explains when an edit would make the strategy too long", async () => {
    const draft = newDraft(
      { language: "javascript", source: "x".repeat(32 * 1024) },
      { seed: 1, generatorVersion: 1 },
      1,
    );
    await render(<Workbench {...props({ controller: specController({ draft }) })} />);
    await userEvent.click(page.getByRole("textbox", { name: "Strategy code" }));
    await userEvent.keyboard("{Control>}{End}{/Control}y");
    await expect
      .element(page.getByText("Strategies are limited to 32 KiB, so that change was not made."))
      .toBeVisible();
  });

  it("shows the strategy's code and names its language", async () => {
    await render(<Workbench {...props()} />);
    await expectText(page.getByRole("textbox", { name: "Strategy code" }), /function decide/);
    await expect.element(page.getByText("Written in JavaScript")).toBeVisible();
  });

  it("keeps the player API reference beside the code", async () => {
    await render(<Workbench {...props()} />);
    await expect.element(page.getByText("Player API")).toBeVisible();
  });
  it("keeps keyboard focus in the toolbar after restoring the last earlier version", async () => {
    const base = specController();
    const controller = specController({ draft: replaceSource(base.draft, "newer", 2) });
    const { rerender } = await render(<Workbench {...props({ controller })} />);
    await userEvent.click(page.getByRole("button", { name: "Restore previous code" }));
    await rerender(<Workbench {...props({ controller: base })} />);
    await expect.element(page.getByRole("button", { name: "Run" })).toHaveFocus();
  });
  it("leaves focus on Restore while earlier versions remain", async () => {
    const base = specController();
    const twice = replaceSource(replaceSource(base.draft, "newer", 2), "newest", 3);
    await render(<Workbench {...props({ controller: specController({ draft: twice }) })} />);
    await userEvent.click(page.getByRole("button", { name: "Restore previous code" }));
    await expect.element(page.getByRole("button", { name: "Restore previous code" })).toHaveFocus();
  });
  it("shows the page's actions and the run status", async () => {
    await render(<Workbench {...props({ status: "Running…" })} />);
    await expect.element(page.getByRole("button", { name: "Run" })).toBeVisible();
    await expect.element(page.getByRole("status")).toHaveTextContent("Running…");
  });

  it("offers to restore earlier code only when there is some", async () => {
    const { rerender } = await render(<Workbench {...props()} />);
    await expect
      .element(page.getByRole("button", { name: "Restore previous code" }))
      .not.toBeInTheDocument();
    const base = specController();
    const controller = specController({ draft: replaceSource(base.draft, "newer", 2) });
    await rerender(<Workbench {...props({ controller })} />);
    await userEvent.click(page.getByRole("button", { name: "Restore previous code" }));
    expect(controller.restore).toHaveBeenCalledTimes(1);
  });

  it("explains a problem and marks its line", async () => {
    const diagnostic = { kind: "runtime-error" as const, detail: "TypeError: x", line: 1 };
    await render(<Workbench {...props({ diagnostic })} />);
    await expectText(page.getByRole("alert"), /Your strategy threw an error/);
    await expect.poll(() => document.querySelectorAll(".cm-lintRange-error").length).toBe(1);
  });

  it("explains a strategy in a language the arena cannot run, instead of any other problem", async () => {
    const draft = newDraft(
      { language: "cobol", source: "MOVE." },
      { seed: 1, generatorVersion: 1 },
      1,
    );
    const diagnostic = { kind: "timeout" as const, detail: "250" };
    await render(
      <Workbench
        {...props({ controller: specController({ draft }), diagnostic, runnable: false })}
      />,
    );
    await expectText(page.getByRole("alert"), /This language cannot play here yet/);
  });
});
