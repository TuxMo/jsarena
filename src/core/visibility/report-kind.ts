import { Vocabulary, VocabularyTerm } from "../vocabulary/terms";
export class ReportKind<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly ITEM = new ReportKind("item");
  static readonly HANDLE = new ReportKind("handle");
}
export type ReportKindName = typeof ReportKind.ITEM.name | typeof ReportKind.HANDLE.name;
export class ReportKinds extends Vocabulary<ReportKind<ReportKindName>> {
  static readonly ALL = new ReportKinds([ReportKind.ITEM, ReportKind.HANDLE]);
}
