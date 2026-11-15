import { Vocabulary, VocabularyTerm } from "../vocabulary/terms";
export class ReportReason<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly INAPPROPRIATE = new ReportReason("inappropriate");
  static readonly ABUSIVE = new ReportReason("abusive");
  static readonly COPIED = new ReportReason("copied");
  static readonly OTHER = new ReportReason("other");
}
export type ReportReasonName =
  | typeof ReportReason.INAPPROPRIATE.name
  | typeof ReportReason.ABUSIVE.name
  | typeof ReportReason.COPIED.name
  | typeof ReportReason.OTHER.name;
export class ReportReasons extends Vocabulary<ReportReason<ReportReasonName>> {
  static readonly ALL = new ReportReasons([
    ReportReason.INAPPROPRIATE,
    ReportReason.ABUSIVE,
    ReportReason.COPIED,
    ReportReason.OTHER,
  ]);
}
