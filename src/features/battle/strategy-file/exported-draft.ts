import type { Draft } from "../../../core/storage/draft";
import { StrategyExport } from "../../../core/storage/transfer";
import EN from "../../../core/ui/locale/en.json";
import { StrategyFileType } from "./strategy-file-type";

export class ExportedDraft {
  static readonly NONE = new ExportedDraft(undefined, undefined);

  static of(draft: Draft): ExportedDraft {
    const { strategy, appearance } = draft;
    const text = new StrategyExport({ name: EN.pit.strategyName, strategy, appearance }).text();
    const blob = new Blob([text], { type: StrategyFileType.JSON.mediaType() });
    return new ExportedDraft(draft, URL.createObjectURL(blob));
  }

  private constructor(
    private readonly draft: Draft | undefined,
    private readonly url: string | undefined,
  ) {}

  urlFor(current: Draft): string | undefined {
    return this.draft === current ? this.url : undefined;
  }

  cleanup(): () => void {
    return () => this.revoke();
  }

  private revoke(): void {
    if (this.url !== undefined) {
      URL.revokeObjectURL(this.url);
    }
  }
}

export class ExportSlot {
  constructor(
    private readonly exported: ExportedDraft,
    private readonly change: (next: ExportedDraft) => void,
  ) {}

  urlFor(draft: Draft): string | undefined {
    return this.exported.urlFor(draft);
  }

  replace(draft: Draft): void {
    this.change(ExportedDraft.of(draft));
  }
}
