import { specController } from "@specs/helpers/game/draft-controller";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { expectText } from "@specs/helpers/ui/text";
import { EditorPanel } from "@src/app/workbench/editor-panel";
import { LocalDraft } from "@src/core/storage/draft";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("EditorPanel", () => {
  it("explains when an edit would make the strategy too long", async () => {
    const draft = LocalDraft.fresh(
      { language: "javascript", source: "x".repeat(32 * 1024) },
      {
        seed: 1,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      },
      1,
    ).record();
    await render(<EditorPanel controller={specController({ draft })} diagnostic={undefined} />);
    await userEvent.click(page.getByRole("textbox", { name: "Strategy code" }));
    await userEvent.keyboard("{Control>}{End}{/Control}y");
    await expect
      .element(page.getByText("Strategies are limited to 32 KiB, so that change was not made."))
      .toBeVisible();
  });

  it("shows the strategy's code without repeating its language", async () => {
    await render(<EditorPanel controller={specController()} diagnostic={undefined} />);
    await expectText(page.getByRole("textbox", { name: "Strategy code" }), /function decide/);
    await expect.element(page.getByText("Written in JavaScript")).not.toBeInTheDocument();
  });

  it("identifies an imported strategy in another language", async () => {
    const draft = LocalDraft.fresh(
      { language: "cobol", source: "STOP RUN." },
      specController().draft().appearance,
      1,
    ).record();
    await render(<EditorPanel controller={specController({ draft })} diagnostic={undefined} />);
    await expect.element(page.getByText("Written in cobol")).toBeVisible();
  });

  it("marks the line of a problem", async () => {
    const diagnostic = { kind: "runtime-error" as const, detail: "TypeError: x", line: 1 };
    await render(<EditorPanel controller={specController()} diagnostic={diagnostic} />);
    await expect.poll(() => document.querySelectorAll(".cm-lintRange-error").length).toBe(1);
  });

  it("shows the monster and the transfer controls it is given in its header", async () => {
    await render(
      <EditorPanel
        controller={specController()}
        diagnostic={undefined}
        transfer={<button type="button">Export it</button>}
      />,
    );
    await expect.element(page.getByRole("img", { name: /^Your monster: / })).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Export it" })).toBeVisible();
  });

  it("places a strategy action in its header", async () => {
    await render(
      <EditorPanel
        controller={specController()}
        diagnostic={undefined}
        action={<button type="button">Reset strategy</button>}
      />,
    );
    const header = document.querySelector(".panel-head");
    const actions = [...(header?.querySelectorAll("button") ?? [])].map(
      (button) => button.textContent,
    );
    expect(actions).toContain("Reset strategy");
  });

  it("names its region for the code", async () => {
    await render(<EditorPanel controller={specController()} diagnostic={undefined} />);
    await expect.element(page.getByRole("region", { name: "Your strategy" })).toBeVisible();
    await expect
      .element(page.getByRole("heading", { level: 2, name: "Your strategy" }))
      .toBeVisible();
  });
});
