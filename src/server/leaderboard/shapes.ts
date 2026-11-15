import { CursorShape, type LadderEntry } from "../../core/ladder/position";
import { ExactShape } from "../../core/shape/exact";
import { RecordShape } from "../../core/shape/records";
import { Accepted, type ParseResult, Rejected } from "../../core/shape/result";
import type { Shape } from "../../core/shape/shape";
export type LeaderboardQuery = { readonly after: LadderEntry | undefined };
type Query = Readonly<Record<string, unknown>>;
export class LeaderboardQueryShape implements Shape<LeaderboardQuery> {
  private static readonly CURSOR_KEY = "cursor";

  parse(candidate: unknown): ParseResult<LeaderboardQuery> {
    const record = new RecordShape().parse(candidate);
    return record.isAccepted() ? this.parseQuery(record.value()) : Rejected.INVALID;
  }
  private parseQuery(record: Query): ParseResult<LeaderboardQuery> {
    if (Object.keys(record).length === 0) {
      return new Accepted({ after: undefined });
    }
    const exact = new ExactShape({ [LeaderboardQueryShape.CURSOR_KEY]: new CursorShape() }).parse(
      record,
    );
    return exact.map((parsed) => ({ after: parsed[LeaderboardQueryShape.CURSOR_KEY] }));
  }
}
