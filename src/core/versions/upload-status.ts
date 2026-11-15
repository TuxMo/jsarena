import { VocabularyTerm } from "../vocabulary/terms";
export class UploadStatus<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly CREATED = new UploadStatus("created");
  static readonly UNCHANGED = new UploadStatus("unchanged");
  static readonly CONFLICT = new UploadStatus("conflict");
}
export type UploadStatusName =
  | typeof UploadStatus.CREATED.name
  | typeof UploadStatus.UNCHANGED.name
  | typeof UploadStatus.CONFLICT.name;
