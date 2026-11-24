import { SourceEditor } from "@src/core/ui/source-editor";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

let parent: HTMLDivElement;
let editor: SourceEditor | undefined;

beforeEach(() => {
  parent = document.createElement("div");
  document.body.append(parent);
});

afterEach(() => {
  editor?.destroy();
  editor = undefined;
  parent.remove();
});

function open(value = "function decide() {}", onChange = vi.fn(), onLimit = vi.fn()) {
  editor = new SourceEditor(parent, {
    label: "Strategy",
    language: "javascript",
    value,
    onChange,
    maxBytes: 10,
    onLimit,
  });
  return { editor, onChange, onLimit };
}

function spans(): number {
  return parent.querySelectorAll(".cm-line span").length;
}

describe("SourceEditor", () => {
  it("uses the dark workbench theme with distinct syntax colors", () => {
    open("function decide(state) { return state.self; }");
    const surface = parent.querySelector<HTMLElement>(".cm-editor");
    const colors = [...parent.querySelectorAll<HTMLElement>(".cm-line span")].map(
      (token) => getComputedStyle(token).color,
    );
    expect(getComputedStyle(surface as HTMLElement).backgroundColor).toBe("rgb(18, 13, 26)");
    expect(new Set(colors).size).toBeGreaterThan(2);
  });

  it("shows its code in a labeled text box", async () => {
    open();
    await expect
      .element(page.getByRole("textbox", { name: "Strategy" }))
      .toHaveTextContent("function decide() {}");
  });

  it("is an explicit stop in the Tab order, so a scrolling editor is reachable by keyboard", async () => {
    open();
    const content = page.getByRole("textbox", { name: "Strategy" }).element();
    expect(content.getAttribute("tabindex")).toBe("0");
  });

  it("reports what the player types", async () => {
    const { onChange } = open("");
    await userEvent.click(page.getByRole("textbox", { name: "Strategy" }));
    await userEvent.keyboard("x");
    expect(onChange).toHaveBeenLastCalledWith("x");
  });

  it("replaces its code when given different code", async () => {
    open().editor.setValue("let fresh;");
    await expect
      .element(page.getByRole("textbox", { name: "Strategy" }))
      .toHaveTextContent("let fresh;");
  });

  it("leaves its code alone when given the code it already has", () => {
    const { editor: opened, onChange } = open("same");
    opened.setValue("same");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("renames its text box", async () => {
    open().editor.setLabel("Battle code");
    await expect.element(page.getByRole("textbox", { name: "Battle code" })).toBeVisible();
  });

  it("switches syntax highlighting with the language, keeping the code", async () => {
    const { editor: opened } = open();
    const highlighted = spans();
    opened.setLanguage("unknown");
    expect([highlighted > 0, spans(), parent.textContent]).toEqual([
      true,
      0,
      expect.stringContaining("function decide() {}"),
    ]);
  });

  it("marks the line of a problem and clears the mark", async () => {
    const { editor: opened } = open("one\ntwo");
    opened.setProblem({ line: 2, message: "broken" });
    await expect.poll(() => parent.querySelectorAll(".cm-lintRange-error").length).toBe(1);
    opened.setProblem(undefined);
    await expect.poll(() => parent.querySelectorAll(".cm-lintRange-error").length).toBe(0);
  });

  it("ignores a problem on a line the code does not have", async () => {
    open("one").editor.setProblem({ line: 9, message: "broken" });
    expect(parent.querySelectorAll(".cm-lintRange-error").length).toBe(0);
  });

  it("refuses typing that would make the code larger than its limit, and says so", async () => {
    const onLimit = vi.fn();
    const { onChange } = open("123456789", vi.fn(), onLimit);
    await userEvent.click(page.getByRole("textbox", { name: "Strategy" }));
    await userEvent.keyboard("{End}ab");
    expect([
      parent.querySelector(".cm-content")?.textContent,
      onChange.mock.calls.at(-1)?.[0],
      onLimit.mock.calls.length > 0,
    ]).toEqual(["123456789a", "123456789a", true]);
  });

  it("counts the limit in bytes, not characters", async () => {
    const onLimit = vi.fn();
    open("12345678", vi.fn(), onLimit);
    await userEvent.click(page.getByRole("textbox", { name: "Strategy" }));
    await userEvent.keyboard("{End}é");
    expect([parent.querySelector(".cm-content")?.textContent, onLimit.mock.calls.length]).toEqual([
      "12345678é",
      0,
    ]);
    await userEvent.keyboard("é");
    expect(onLimit).toHaveBeenCalled();
  });

  it("removes itself from the page when destroyed", () => {
    open().editor.destroy();
    editor = undefined;
    expect(parent.children.length).toBe(0);
  });
});
