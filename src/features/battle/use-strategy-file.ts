import { useEffect, useState } from "react";
import { useServices } from "../../app/services";
import type { DraftController } from "../../app/use-draft";
import type { LanguageId } from "../../core/contracts/strategy";
import type { Draft } from "../../core/storage/draft";
import {
  exportStrategy,
  IMPORT_PROBLEMS,
  type ImportResult,
  importStrategy,
  STRATEGY_FILE_MAX_BYTES,
} from "../../core/storage/transfer";
import { EN } from "../../core/ui/locale/en";
import { uiText } from "../../core/ui/text";

const STRATEGY_MEDIA_TYPE = "application/json";

export type StrategyFile = {
  readonly exportUrl: string | undefined;
  readonly notice: string;
  readonly exportDraft: () => void;
  readonly importFile: (file: File) => Promise<void>;
  readonly clearNotice: () => void;
};

export function useStrategyFile(controller: DraftController): StrategyFile {
  const { runtimes } = useServices();
  const [exported, setExported] = useExport();
  const [notice, setNotice] = useState("");
  const importFile = async (file: File) => {
    const outcome = await readStrategy(file, runtimes.languages());
    setNotice(adopted(outcome, controller));
  };
  return {
    exportUrl: exported?.draft === controller.draft ? exported.url : undefined,
    notice,
    exportDraft: () => setExported({ draft: controller.draft, url: exportedUrl(controller) }),
    importFile,
    clearNotice: () => setNotice(""),
  };
}

type Exported = { readonly draft: Draft; readonly url: string };

function useExport(): readonly [Exported | undefined, (exported: Exported) => void] {
  const [exported, setExported] = useState<Exported | undefined>(undefined);
  useEffect(() => () => revoke(exported?.url), [exported]);
  return [exported, setExported];
}

async function readStrategy(file: File, languages: readonly LanguageId[]): Promise<ImportResult> {
  if (file.size > STRATEGY_FILE_MAX_BYTES) {
    return { ok: false, problem: IMPORT_PROBLEMS.tooLarge };
  }
  return file.text().then(
    (text) => importStrategy(text, languages),
    () => ({ ok: false, problem: IMPORT_PROBLEMS.unreadable }),
  );
}

function adopted(outcome: ImportResult, controller: DraftController): string {
  if (!outcome.ok) {
    return EN.importProblems[outcome.problem];
  }
  controller.adopt(outcome.portable.strategy, outcome.portable.appearance);
  return uiText(EN.pit.imported, { name: outcome.portable.name });
}

function exportedUrl({ draft }: DraftController): string {
  const text = exportStrategy({
    name: EN.pit.strategyName,
    strategy: draft.strategy,
    appearance: draft.appearance,
  });
  return URL.createObjectURL(new Blob([text], { type: STRATEGY_MEDIA_TYPE }));
}

function revoke(url: string | undefined): void {
  if (url !== undefined) {
    URL.revokeObjectURL(url);
  }
}
