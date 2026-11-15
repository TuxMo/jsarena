import type { LanguageId } from "../../../core/contracts/strategy";
import { ImportProblem } from "../../../core/storage/import-problem";
import {
  type ImportResult,
  StrategyFileLimit,
  StrategyImport,
} from "../../../core/storage/transfer";

export class StrategyReader {
  constructor(private readonly languages: readonly LanguageId[]) {}

  async read(file: File): Promise<ImportResult> {
    if (file.size > StrategyFileLimit.LIMIT.characters()) {
      return { ok: false, problem: ImportProblem.TOO_LARGE.name };
    }
    const text = file.text();
    return text.then(
      (content) => new StrategyImport(content, this.languages).result(),
      () => ({ ok: false, problem: ImportProblem.UNREADABLE.name }),
    );
  }
}
