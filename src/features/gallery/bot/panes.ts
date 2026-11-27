import { VocabularyTerm } from "../../../core/vocabulary/terms";

export class BotPane extends VocabularyTerm<string> {
  static readonly OVERVIEW = new BotPane("overview", "Overview");
  static readonly HISTORY = new BotPane("history", "Match history");
  static readonly SOURCE = new BotPane("source", "Source");
  private constructor(
    name: string,
    readonly label: string,
  ) {
    super(name);
  }
  selected(active: BotPane): boolean {
    return this.equals(active);
  }
}
