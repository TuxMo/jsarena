import { OneOfShape } from "../shape/collections";
import type { ParseResult } from "../shape/result";
import type { Shape } from "../shape/shape";
import { DraftKeyShape } from "./draft-key";
import { ProgressKeyShape } from "./progress-key";

export class SyncKeyShape implements Shape<string> {
  private readonly keys = new OneOfShape<[string, string]>(
    new DraftKeyShape(),
    new ProgressKeyShape(),
  );

  parse(candidate: unknown): ParseResult<string> {
    return this.keys.parse(candidate);
  }

  accepts(candidate: unknown): boolean {
    return this.parse(candidate).isAccepted();
  }
}
