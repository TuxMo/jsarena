import EN from "../../../../core/ui/locale/en.json";
import { VocabularyTerm } from "../../../../core/vocabulary/terms";

export type CheckFailureName = "failed-to-run" | "over-limit" | "invalid-action";

export class CheckFailure<
  Name extends CheckFailureName = CheckFailureName,
> extends VocabularyTerm<Name> {
  static readonly FAILED_TO_RUN = new CheckFailure(
    "failed-to-run",
    EN.published.checkFailed["failed-to-run"],
  );
  static readonly OVER_LIMIT = new CheckFailure(
    "over-limit",
    EN.published.checkFailed["over-limit"],
  );
  static readonly INVALID_ACTION = new CheckFailure(
    "invalid-action",
    EN.published.checkFailed["invalid-action"],
  );

  private constructor(
    name: Name,
    private readonly text: string,
  ) {
    super(name);
  }

  message(): string {
    return this.text;
  }
}
