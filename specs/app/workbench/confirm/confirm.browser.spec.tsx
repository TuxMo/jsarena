import { render, unmountAll } from "@specs/helpers/ui/render";
import { Confirm } from "@src/app/workbench/confirm/confirm";
import "@src/app/theme/tokens.css";
import "@src/app/workspace/styles.css";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("Confirm", () => {
  it("confirms the replacement", async () => {
    const onConfirm = vi.fn();
    await render(<Confirm question="Replace it?" onConfirm={onConfirm} onCancel={vi.fn()} />);
    await userEvent.click(page.getByRole("button", { name: "Replace my code" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("keeps the code when cancelled", async () => {
    const onCancel = vi.fn();
    await render(<Confirm question="Replace it?" onConfirm={vi.fn()} onCancel={onCancel} />);
    await userEvent.click(page.getByRole("button", { name: "Keep my code" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
  it("is announced as a question that needs an answer, with the safe choice focused", async () => {
    await render(<Confirm question="Replace it?" onConfirm={vi.fn()} onCancel={vi.fn()} />);
    await expect.element(page.getByRole("alertdialog", { name: "Replace it?" })).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Keep my code" })).toHaveFocus();
  });

  it("keeps the code when Escape is pressed", async () => {
    const onCancel = vi.fn();
    await render(<Confirm question="Replace it?" onConfirm={vi.fn()} onCancel={onCancel} />);
    await userEvent.keyboard("{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("ignores other keys", async () => {
    const onCancel = vi.fn();
    await render(<Confirm question="Replace it?" onConfirm={vi.fn()} onCancel={onCancel} />);
    await userEvent.keyboard("a");
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("uses a dialog container that may carry the dialog role", async () => {
    await render(<Confirm question="Replace it?" onConfirm={vi.fn()} onCancel={vi.fn()} />);
    expect(page.getByRole("alertdialog").element().tagName).toBe("DIV");
  });

  it("uses an opaque surface that separates its question from page content", async () => {
    await render(<Confirm question="Replace it?" onConfirm={vi.fn()} onCancel={vi.fn()} />);
    const dialog = page.getByRole("alertdialog").element();
    const actions = dialog.querySelector(".button-row");
    expect(getComputedStyle(dialog).backgroundColor).toBe("rgb(18, 12, 27)");
    expect(getComputedStyle(page.getByText("Replace it?").element()).textAlign).toBe("center");
    expect(getComputedStyle(actions as Element).justifyContent).toBe("center");
  });

  it("returns focus to where it was once answered", async () => {
    const trigger = document.createElement("button");
    document.body.append(trigger);
    trigger.focus();
    const { unmount } = await render(
      <Confirm question="Replace it?" onConfirm={vi.fn()} onCancel={vi.fn()} />,
    );
    await unmount();
    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });

  it("uses the labels it is given for the two answers", async () => {
    await render(
      <Confirm
        question="Delete it?"
        confirmLabel="Yes, delete"
        keepLabel="Keep it"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    await expect.element(page.getByRole("button", { name: "Yes, delete" })).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Keep it" })).toHaveFocus();
  });
});
