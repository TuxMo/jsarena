import { specController } from "@specs/helpers/game/draft-controller";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import type { DraftControls } from "@src/app/draft/draft-controls";
import { LocalDraft } from "@src/core/storage/draft";
import { StrategyExport, StrategyFileLimit } from "@src/core/storage/transfer";
import type { ExportSlot } from "@src/features/battle/strategy-file/exported-draft";
import type { FileImport } from "@src/features/battle/strategy-file/file-import";
import type { NoticeSlot } from "@src/features/battle/strategy-file/import-notice";
import {
  useExportSlot,
  useFileImport,
  useNoticeSlot,
} from "@src/features/battle/strategy-file/use-strategy-file";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

type StrategyFile = {
  readonly controller: DraftControls;
  readonly exports: ExportSlot;
  readonly notices: NoticeSlot;
  readonly importing: FileImport;
};
type Probe = { current?: StrategyFile };

function Harness({
  controller,
  probe,
}: {
  readonly controller: DraftControls;
  readonly probe: Probe;
}) {
  const notices = useNoticeSlot();
  const exports = useExportSlot();
  probe.current = { controller, exports, notices, importing: useFileImport(controller, notices) };
  return null;
}

function file(probe: Probe): StrategyFile {
  return probe.current as StrategyFile;
}

function exportDraft(probe: Probe): void {
  const { exports, controller } = file(probe);
  exports.replace(controller.draft());
}
function exportUrl(probe: Probe): string | undefined {
  const { exports, controller } = file(probe);
  return exports.urlFor(controller.draft());
}
function strategyFile(text: string): File {
  return new File([text], "s.json", { type: "application/json" });
}

const WAIT = { language: "javascript", source: "function decide() { return { type: 'wait' }; }" };

describe("strategy file hooks", () => {
  it("exports the draft as a named strategy file", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness controller={specController()} probe={probe} />);
    await act(async () => exportDraft(probe));
    const text = await (await fetch(exportUrl(probe) ?? "")).text();
    expect(JSON.parse(text)).toMatchObject({
      name: "My pit strategy",
      strategy: { language: "javascript", source: "function decide() {}" },
    });
  });

  it("withdraws the download once the code changes after exporting", async () => {
    const controller = specController();
    const probe: Probe = {};
    const { rerender } = await renderInApp(<Harness controller={controller} probe={probe} />);
    await act(async () => exportDraft(probe));
    const exported = exportUrl(probe);
    const edited = specController({
      draft: LocalDraft.of(controller.draft()).edited("changed", 9).record(),
    });
    await rerender(<Harness controller={edited} probe={probe} />);
    expect([exported === undefined, exportUrl(probe)]).toEqual([false, undefined]);
  });

  it("adopts an imported strategy and confirms it by name", async () => {
    const controller = specController();
    const probe: Probe = {};
    await renderInApp(<Harness controller={controller} probe={probe} />);
    const text = new StrategyExport({
      name: "Lantern",
      strategy: WAIT,
      appearance: {
        seed: 9,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      },
    }).text();
    await act(async () => file(probe).importing.run(strategyFile(text)));
    expect(file(probe).notices.statusOr("")).toBe("Imported Lantern.");
    expect(controller.adopt).toHaveBeenCalledWith(WAIT, {
      seed: 9,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    });
  });

  it("explains a file it cannot import and keeps the draft", async () => {
    const controller = specController();
    const probe: Probe = {};
    await renderInApp(<Harness controller={controller} probe={probe} />);
    await act(async () => file(probe).importing.run(strategyFile("{oops")));
    expect(file(probe).notices.statusOr("")).toBe("That file is not valid JSON.");
    expect(controller.adopt).not.toHaveBeenCalled();
  });

  it("refuses an oversized file without reading it", async () => {
    const controller = specController();
    const probe: Probe = {};
    await renderInApp(<Harness controller={controller} probe={probe} />);
    const huge = strategyFile("x".repeat(StrategyFileLimit.LIMIT.characters() + 1));
    const read = vi.spyOn(huge, "text");
    await act(async () => file(probe).importing.run(huge));
    expect([file(probe).notices.statusOr(""), read.mock.calls.length]).toEqual([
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
    await act(async () => file(probe).importing.run(broken));
    expect(file(probe).notices.statusOr("")).toBe(
      "That file could not be read. Try choosing it again.",
    );
    expect(controller.adopt).not.toHaveBeenCalled();
  });

  it("clears its notice when a run starts", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness controller={specController()} probe={probe} />);
    await act(async () => file(probe).importing.run(strategyFile("{oops")));
    await act(async () => file(probe).notices.startRun({ start: vi.fn() }));
    expect(file(probe).notices.statusOr("")).toBe("");
  });
});
