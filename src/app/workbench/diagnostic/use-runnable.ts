import type { LanguageId } from "../../../core/contracts/strategy";
import { useServices } from "../../services/services";

export function useRunnable(language: LanguageId): boolean {
  const { runtimes } = useServices();
  return runtimes.supports(language);
}
