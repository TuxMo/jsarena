import { ExactShape } from "../../core/shape/exact";
import { Accepted, type ParseResult, Rejected } from "../../core/shape/result";
import type { Shape } from "../../core/shape/shape";
import type { UploadStatus, UploadStatusName } from "../../core/versions/upload-status";
export type UploadOutcome = Exclude<UploadStatusName, typeof UploadStatus.CONFLICT.name>;
export type CursorQuery = { readonly cursor: string | undefined };
export class CursorQueryShape implements Shape<CursorQuery> {
  private readonly present: ExactShape<{ cursor: Shape<string> }>;
  constructor(cursor: Shape<string>) {
    this.present = new ExactShape({ cursor });
  }
  parse(candidate: unknown): ParseResult<CursorQuery> {
    const result = this.present.parse(candidate);
    return result.isAccepted() ? result : this.absent(candidate);
  }
  private absent(candidate: unknown): ParseResult<CursorQuery> {
    const result = new ExactShape({}).parse(candidate);
    return result.isAccepted() ? new Accepted({ cursor: undefined }) : Rejected.INVALID;
  }
}
