import { AccessProblem } from "../../core/problems/code";
import { ApiError } from "../problems/api-error";
export class Rows<Row> {
  constructor(private readonly found: readonly Row[]) {}
  first(): Row {
    const [row] = this.found;
    if (row === undefined) {
      throw ApiError.of(AccessProblem.NOT_FOUND);
    }
    return row;
  }
  assertPresent(): void {
    this.first();
  }
  firstOrNone(): Row | undefined {
    return this.found[0];
  }
}
