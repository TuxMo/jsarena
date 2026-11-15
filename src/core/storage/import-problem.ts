import { VocabularyTerm } from "../vocabulary/terms";
export class ImportProblem<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly TOO_LARGE = new ImportProblem("too-large");
  static readonly NOT_JSON = new ImportProblem("not-json");
  static readonly NOT_A_STRATEGY = new ImportProblem("not-a-strategy");
  static readonly UNSUPPORTED_VERSION = new ImportProblem("unsupported-version");
  static readonly UNSUPPORTED_LANGUAGE = new ImportProblem("unsupported-language");
  static readonly INVALID_NAME = new ImportProblem("invalid-name");
  static readonly INVALID_SOURCE = new ImportProblem("invalid-source");
  static readonly INVALID_LANGUAGE = new ImportProblem("invalid-language");
  static readonly INVALID_APPEARANCE = new ImportProblem("invalid-appearance");
  static readonly UNREADABLE = new ImportProblem("unreadable");
}
export type ImportProblemName =
  | typeof ImportProblem.TOO_LARGE.name
  | typeof ImportProblem.NOT_JSON.name
  | typeof ImportProblem.NOT_A_STRATEGY.name
  | typeof ImportProblem.UNSUPPORTED_VERSION.name
  | typeof ImportProblem.UNSUPPORTED_LANGUAGE.name
  | typeof ImportProblem.INVALID_NAME.name
  | typeof ImportProblem.INVALID_SOURCE.name
  | typeof ImportProblem.INVALID_LANGUAGE.name
  | typeof ImportProblem.INVALID_APPEARANCE.name
  | typeof ImportProblem.UNREADABLE.name;
