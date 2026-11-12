import { render, unmountAll } from "@specs/helpers/ui/render";
import { CodeEditor } from "@src/core/ui/code-editor";
import { SourceEditor } from "@src/core/ui/source-editor";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const LIMIT = { maxBytes: 1024, onLimit: () => undefined };

describe("CodeEditor", () => {
  it("shows the code it is given in a labeled editor", async () => {
    await render(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value="function decide() {}"
        onChange={() => undefined}
      />,
    );
    await expect
      .element(page.getByRole("textbox", { name: "Strategy" }))
      .toHaveTextContent("function decide() {}");
  });

  it("reports edits as they are typed", async () => {
    const onChange = vi.fn();
    await render(
      <CodeEditor {...LIMIT} label="Strategy" language="javascript" value="" onChange={onChange} />,
    );
    await userEvent.click(page.getByRole("textbox", { name: "Strategy" }));
    await userEvent.keyboard("let x");
    expect(onChange).toHaveBeenLastCalledWith("let x");
  });

  it("does not trap Tab, so keyboard users can leave the editor", async () => {
    await render(
      <>
        <CodeEditor
          {...LIMIT}
          label="Strategy"
          language="javascript"
          value=""
          onChange={() => undefined}
        />
        <button type="button">Run</button>
      </>,
    );
    await userEvent.click(page.getByRole("textbox", { name: "Strategy" }));
    await userEvent.keyboard("{Tab}");
    await expect.element(page.getByRole("button", { name: "Run" })).toHaveFocus();
  });

  it("marks the line a diagnostic points to", async () => {
    const { container } = await render(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value={"one\ntwo\nthree"}
        onChange={() => undefined}
        problem={{ line: 2, message: "TypeError: lost" }}
      />,
    );
    await vi.waitFor(() =>
      expect(container.querySelector(".cm-lintRange-error")?.textContent).toBe("two"),
    );
  });

  it("clears the mark when the problem goes away", async () => {
    const { container, rerender } = await render(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value={"one\ntwo"}
        onChange={() => undefined}
        problem={{ line: 2, message: "bad" }}
      />,
    );
    await rerender(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value={"one\ntwo"}
        onChange={() => undefined}
      />,
    );
    await vi.waitFor(() => expect(container.querySelector(".cm-lintRange-error")).toBeNull());
  });

  it("replaces its contents when given new code from outside", async () => {
    const { rerender } = await render(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value="old"
        onChange={() => undefined}
      />,
    );
    await rerender(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value="new code"
        onChange={() => undefined}
      />,
    );
    await expect
      .element(page.getByRole("textbox", { name: "Strategy" }))
      .toHaveTextContent("new code");
  });

  it("leaves the editor alone when it is given an equal problem again", async () => {
    const setProblem = vi.spyOn(SourceEditor.prototype, "setProblem");
    const editor = (problem: { line: number; message: string }) => (
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value={"one\ntwo"}
        onChange={() => undefined}
        problem={problem}
      />
    );
    const { rerender } = await render(editor({ line: 2, message: "bad" }));
    await rerender(editor({ line: 2, message: "bad" }));
    expect(setProblem).toHaveBeenCalledTimes(1);
    setProblem.mockRestore();
  });

  it("ignores a problem on a line past the end of the code", async () => {
    const { container } = await render(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value="one"
        onChange={() => undefined}
        problem={{ line: 9, message: "bad" }}
      />,
    );
    expect(container.querySelector(".cm-lintRange-error")).toBeNull();
  });
  it("highlights JavaScript syntax for a JavaScript strategy", async () => {
    await render(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value="function decide() {}"
        onChange={() => undefined}
      />,
    );
    await expect.poll(() => document.querySelectorAll(".cm-line span").length).toBeGreaterThan(0);
  });
  it("shows a language it has no grammar for as plain text", async () => {
    await render(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="unknown"
        value="function decide() {}"
        onChange={() => undefined}
      />,
    );
    await expect
      .element(page.getByRole("textbox", { name: "Strategy" }))
      .toHaveTextContent("function decide() {}");
    expect(document.querySelectorAll(".cm-line span").length).toBe(0);
  });
  it("keeps the current code when only the language changes", async () => {
    const noop = () => undefined;
    const { rerender } = await render(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value="first"
        onChange={noop}
      />,
    );
    await rerender(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value="second"
        onChange={noop}
      />,
    );
    await rerender(
      <CodeEditor {...LIMIT} label="Strategy" language="unknown" value="second" onChange={noop} />,
    );
    await expect
      .element(page.getByRole("textbox", { name: "Strategy" }))
      .toHaveTextContent("second");
  });
  it("switches syntax highlighting with the language", async () => {
    const noop = () => undefined;
    const source = "function decide() {}";
    const { rerender } = await render(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value={source}
        onChange={noop}
      />,
    );
    await expect.poll(() => document.querySelectorAll(".cm-line span").length).toBeGreaterThan(0);
    await rerender(
      <CodeEditor {...LIMIT} label="Strategy" language="unknown" value={source} onChange={noop} />,
    );
    await expect.poll(() => document.querySelectorAll(".cm-line span").length).toBe(0);
  });
  it("keeps the current code when the label changes", async () => {
    const noop = () => undefined;
    const { rerender } = await render(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value="first"
        onChange={noop}
      />,
    );
    await rerender(
      <CodeEditor
        {...LIMIT}
        label="Strategy"
        language="javascript"
        value="second"
        onChange={noop}
      />,
    );
    await rerender(
      <CodeEditor
        {...LIMIT}
        label="Battle code"
        language="javascript"
        value="second"
        onChange={noop}
      />,
    );
    await expect
      .element(page.getByRole("textbox", { name: "Battle code" }))
      .toHaveTextContent("second");
  });
  it("reports a change refused at the size limit", async () => {
    const onLimit = vi.fn();
    await render(
      <CodeEditor
        label="Strategy"
        language="javascript"
        value="abc"
        onChange={() => undefined}
        maxBytes={3}
        onLimit={onLimit}
      />,
    );
    await userEvent.click(page.getByRole("textbox", { name: "Strategy" }));
    await userEvent.keyboard("{End}d");
    expect(onLimit).toHaveBeenCalled();
  });
});
