import { ByteSize } from "../limits/byte-size";
import { Accepted, type ParseResult, Rejected } from "./result";
import type { Shape } from "./shape";
export type JsonObject = Readonly<Record<string, unknown>>;
export class AnythingShape implements Shape<unknown> {
  parse(candidate: unknown): ParseResult<unknown> {
    return new Accepted(candidate);
  }
}
export class RecordShape implements Shape<JsonObject> {
  parse(candidate: unknown): ParseResult<JsonObject> {
    const plain = typeof candidate === "object" && candidate !== null && !Array.isArray(candidate);
    return plain ? new Accepted(candidate as JsonObject) : Rejected.INVALID;
  }
}
export class JsonObjectShape implements Shape<JsonObject> {
  constructor(private readonly ceiling: ByteSize) {}
  parse(candidate: unknown): ParseResult<JsonObject> {
    const record = new RecordShape().parse(candidate);
    return record.isAccepted() ? this.within(record.value()) : record;
  }
  private within(value: JsonObject): ParseResult<JsonObject> {
    const size = ByteSize.ofText(JSON.stringify(value));
    return size.isWithin(this.ceiling) ? new Accepted(value) : Rejected.TOO_LARGE;
  }
}
