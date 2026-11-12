import type { LanguageId } from "../../core/contracts/strategy";
import { useServices } from "../services";

export function useRunnable(language: LanguageId): boolean {
  return useServices().runtimes.supports(language);
}
