import { Accepted, type ParseResult, Rejected } from "../../../core/shape/result";
import type { Shape } from "../../../core/shape/shape";
export class NoBodyShape implements Shape<undefined> {
  parse(candidate: unknown): ParseResult<undefined> {
    return candidate === undefined ? new Accepted(undefined) : Rejected.INVALID;
  }
}
