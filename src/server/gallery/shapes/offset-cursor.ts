import { Accepted, type ParseResult, Rejected } from "../../../core/shape/result";
import type { Shape } from "../../../core/shape/shape";

export class OffsetCursor {
  constructor(private readonly value: number) {}
  static at(value: number): OffsetCursor {
    return new OffsetCursor(value);
  }
  offset(): number {
    return this.value;
  }
  text(): string {
    return `o${this.value}`;
  }
}
export class OffsetCursorShape implements Shape<OffsetCursor> {
  private readonly pattern = /^o(?<offset>\d{1,8})$/;
  parse(candidate: unknown): ParseResult<OffsetCursor> {
    const match = this.pattern.exec(String(candidate));
    const groups = match?.groups;
    return groups === undefined ? Rejected.INVALID : this.cursor(groups);
  }
  private cursor(groups: Record<string, string>): ParseResult<OffsetCursor> {
    return new Accepted(OffsetCursor.at(Number(groups.offset)));
  }
}
