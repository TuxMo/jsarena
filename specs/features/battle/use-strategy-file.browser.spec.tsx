import { specController } from "@specs/helpers/game/draft-controller";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import type { DraftController } from "@src/app/use-draft";
import { editDraft } from "@src/core/storage/draft";
import { exportStrategy, STRATEGY_FILE_MAX_BYTES } from "@src/core/storage/transfer";
import { type StrategyFile, useStrategyFile } from "@src/features/battle/use-strategy-file";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

type Probe = { current?: StrategyFile };

function Harness({
  controller,
  probe,
}: {
  readonly controller: DraftController;
  readonly probe: Probe;
}) {
  probe.current = useStrategyFile(controller);
  return null;
}

function file(probe: Probe): StrategyFile {
  return probe.current as StrategyFile;
}

function strategyFile(text: string): File {
  return new File([text], "s.json", { type: "application/json" });
}

const WAIT = { language: "javascript", source: "function decide() { return { type: 'wait' }; }" };

describe("useStrategyFile", () => {
  it("exports the draft as a named strategy file", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness controller={specController()} probe={probe} />);
    await act(async () => file(probe).exportDraft());
    const text = await (await fetch(file(probe).exportUrl ?? "")).text();
    expect(JSON.parse(text)).toMatchObject({
      name: "My pit strategy",
      strategy: { language: "javascript", source: "function decide() {}" },
    });
  });

  it("withdraws the download once the code changes after exporting", async () => {
    const controller = specController();
    const probe: Probe = {};
    const { rerender } = await renderInApp(<Harness controller={controller} probe={probe} />);
    await act(async () => file(probe).exportDraft());
    const exported = file(probe).exportUrl;
    const edited = specController({ draft: editDraft(controller.draft, "changed", 9) });
    await rerender(<Harness controller={edited} probe={probe} />);
    expect([exported === undefined, file(probe).exportUrl]).toEqual([false, undefined]);
  });

  it("adopts an imported strategy and confirms it by name", async () => {
    const controller = specController();
    const probe: Probe = {};
    await renderInApp(<Harness controller={controller} probe={probe} />);
    const text = exportStrategy({
      name: "Lantern",
      strategy: WAIT,
      appearance: { seed: 9, generatorVersion: 1 },
    });
    await act(async () => file(probe).importFile(strategyFile(text)));
    expect(file(probe).notice).toBe("Imported Lantern.");
    expect(controller.adopt).toHaveBeenCalledWith(WAIT, { seed: 9, generatorVersion: 1 });
  });

  it("explains a file it cannot import and keeps the draft", async () => {
    const controller = specController();
    const probe: Probe = {};
    await renderInApp(<Harness controller={controller} probe={probe} />);
    await act(async () => file(probe).importFile(strategyFile("{oops")));
    expect(file(probe).notice).toBe("That file is not valid JSON.");
    expect(controller.adopt).not.toHaveBeenCalled();
  });

  it("refuses an oversized file without reading it", async () => {
    const controller = specController();
    const probe: Probe = {};
    await renderInApp(<Harness controller={controller} probe={probe} />);
    const huge = strategyFile("x".repeat(STRATEGY_FILE_MAX_BYTES + 1));
    const read = vi.spyOn(huge, "text");
    await act(async () => file(probe).importFile(huge));
    expect([file(probe).notice, read.mock.calls.length]).toEqual([
      "That file is larger than 64 KiB, so it was not opened.",
      0,
    ]);
  });

  it("explains a file the browser could not read and keeps the draft", async () => {
    const controller = specController();
    const probe: Probe = {};
    await renderInApp(<Harness controller={controller} probe={probe} />);
    const broken = strategyFile("{}");
    vi.spyOn(broken, "text").mockRejectedValue(new DOMException("gone", "NotReadableError"));
    await act(async () => file(probe).importFile(broken));
    expect(file(probe).notice).toBe("That file could not be read. Try choosing it again.");
    expect(controller.adopt).not.toHaveBeenCalled();
  });

  it("clears its notice on request", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness controller={specController()} probe={probe} />);
    await act(async () => file(probe).importFile(strategyFile("{oops")));
    await act(async () => file(probe).clearNotice());
    expect(file(probe).notice).toBe("");
  });
});
