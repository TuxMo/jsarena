import { render, unmountAll } from "@specs/helpers/ui/render";
import { StrategyTransfer } from "@src/features/battle/strategy-file/strategy-transfer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("StrategyTransfer", () => {
  it("asks to export the strategy", async () => {
    const onExport = vi.fn();
    await render(<StrategyTransfer exportUrl={undefined} onExport={onExport} onImport={vi.fn()} />);
    await userEvent.click(page.getByRole("button", { name: "Export strategy" }));
    expect(onExport).toHaveBeenCalledTimes(1);
  });

  it("offers the exported file once it is ready", async () => {
    const { rerender } = await render(
      <StrategyTransfer exportUrl={undefined} onExport={vi.fn()} onImport={vi.fn()} />,
    );
    await expect
      .element(page.getByRole("link", { name: "Download strategy file" }))
      .not.toBeInTheDocument();
    await rerender(
      <StrategyTransfer exportUrl="blob:file" onExport={vi.fn()} onImport={vi.fn()} />,
    );
    const link = page.getByRole("link", { name: "Download strategy file" });
    await expect.element(link).toHaveAttribute("href", "blob:file");
    await expect.element(link).toHaveAttribute("download", "jsarena-strategy.json");
  });

  it("passes on a chosen file", async () => {
    const onImport = vi.fn();
    await render(<StrategyTransfer exportUrl={undefined} onExport={vi.fn()} onImport={onImport} />);
    const file = new File(["{}"], "s.json", { type: "application/json" });
    await userEvent.upload(page.getByLabelText("Import strategy"), file);
    expect(onImport).toHaveBeenCalledWith(file);
  });

  it("lets the same file be chosen again after a pick", async () => {
    const onImport = vi.fn();
    await render(<StrategyTransfer exportUrl={undefined} onExport={vi.fn()} onImport={onImport} />);
    const file = new File(["{}"], "s.json", { type: "application/json" });
    await userEvent.upload(page.getByLabelText("Import strategy"), file);
    expect((page.getByLabelText("Import strategy").element() as HTMLInputElement).value).toBe("");
  });
  it("ignores a cancelled file picker", async () => {
    const onImport = vi.fn();
    await render(<StrategyTransfer exportUrl={undefined} onExport={vi.fn()} onImport={onImport} />);
    const input = page.getByLabelText("Import strategy").element() as HTMLInputElement;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    expect(onImport).not.toHaveBeenCalled();
  });
});
