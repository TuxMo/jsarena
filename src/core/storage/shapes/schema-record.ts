import { type JsonObject, RecordShape } from "../../shape/records";
import { type ParseResult, Rejected } from "../../shape/result";
import type { Shape } from "../../shape/shape";
export class SchemaRecordShape implements Shape<JsonObject> {
  constructor(private readonly version: number) {}
  parse(candidate: unknown): ParseResult<JsonObject> {
    const record = new RecordShape().parse(candidate);
    return record.isAccepted() && this.isCurrent(record.value()) ? record : Rejected.INVALID;
  }
  field(candidate: unknown, key: string): unknown {
    const record = this.parse(candidate);
    return record.isAccepted() ? this.valueAt(record.value(), key) : undefined;
  }
  private isCurrent(record: JsonObject): boolean {
    return record.schemaVersion === this.version;
  }
  private valueAt(record: JsonObject, key: string): unknown {
    return record[key];
  }
}
