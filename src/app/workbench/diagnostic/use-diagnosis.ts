import type { Diagnostic } from "../../../core/contracts/decision";
import type { DraftControls } from "../../draft/draft-controls";
import { Diagnosis } from "./diagnosis";
import { useRunnable } from "./use-runnable";
export function useDiagnosis(controller: DraftControls, found: Diagnostic | undefined): Diagnosis {
  const { language } = controller.strategy();
  return Diagnosis.of(language, useRunnable(language), found);
}
