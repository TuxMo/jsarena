import type { DraftControls } from "../../../app/draft/draft-controls";
import type { ImportProblemName } from "../../../core/storage/import-problem";
import { type ImportResult, StrategyFileLimit } from "../../../core/storage/transfer";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import type { Duel } from "../duel/duel";
import type { StrategyReader } from "./strategy-reader";

type Portable = Extract<ImportResult, { readonly ok: true }>["portable"];

export class ImportNotice {
  constructor(
    private readonly reader: StrategyReader,
    private readonly controller: DraftControls,
  ) {}

  async of(file: File): Promise<string> {
    return this.adopt(await this.reader.read(file));
  }

  private adopt(outcome: ImportResult): string {
    return outcome.ok ? this.adopted(outcome.portable) : this.problemText(outcome.problem);
  }

  private adopted(portable: Portable): string {
    const { strategy, appearance, name } = portable;
    this.controller.adopt(strategy, appearance);
    return new Template(EN.pit.imported).fill({ name });
  }

  private problemText(problem: ImportProblemName): string {
    const fileKibibytes = StrategyFileLimit.LIMIT.kibibytes();
    return new Template(EN.importProblems[problem]).fill({ fileKibibytes });
  }
}

export class NoticeSlot {
  constructor(
    private readonly text: string,
    private readonly change: (next: string) => void,
  ) {}

  statusOr(fallback: string): string {
    return this.text || fallback;
  }

  show(next: string): void {
    this.change(next);
  }
  startRun(duel: Pick<Duel, "start">): void {
    this.change("");
    duel.start();
  }
}
