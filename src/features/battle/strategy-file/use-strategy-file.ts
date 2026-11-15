import { useEffect, useState } from "react";
import type { DraftControls } from "../../../app/draft/draft-controls";
import { useServices } from "../../../app/services/services";
import { ExportedDraft, ExportSlot } from "./exported-draft";
import { FileImport } from "./file-import";
import { ImportNotice, NoticeSlot } from "./import-notice";
import { StrategyReader } from "./strategy-reader";
export function useExportSlot(): ExportSlot {
  const [exported, change] = useState(ExportedDraft.NONE);
  useEffect(() => exported.cleanup(), [exported]);
  return new ExportSlot(exported, change);
}
export function useNoticeSlot(): NoticeSlot {
  const [text, change] = useState("");
  return new NoticeSlot(text, change);
}
export function useFileImport(controller: DraftControls, notices: NoticeSlot): FileImport {
  const { runtimes } = useServices();
  return new FileImport(
    new ImportNotice(new StrategyReader(runtimes.languages()), controller),
    notices,
  );
}
