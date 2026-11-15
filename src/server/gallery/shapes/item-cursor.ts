import { Accepted, type ParseResult, Rejected } from "../../../core/shape/result";
import type { Shape } from "../../../core/shape/shape";
import { IdentifierShape } from "../../../core/shape/text";
export class ItemCursor {
  constructor(
    private readonly milliseconds: number,
    private readonly itemId: string,
  ) {}
  static at(createdAt: Date, id: string): ItemCursor {
    return new ItemCursor(createdAt.getTime(), id);
  }
  createdAt(): Date {
    return new Date(this.milliseconds);
  }
  id(): string {
    return this.itemId;
  }
  text(): string {
    return `${this.milliseconds}.${this.itemId}`;
  }
}
export class ItemCursorShape implements Shape<ItemCursor> {
  private readonly pattern = new RegExp(
    `^(?<createdAt>\\d{1,16})\\.(?<id>[\\w-]{1,${new IdentifierShape().maximumLength()}})$`,
  );
  parse(candidate: unknown): ParseResult<ItemCursor> {
    const match = this.pattern.exec(String(candidate));
    return match?.groups === undefined ? Rejected.INVALID : this.cursorOf(match.groups);
  }
  private cursorOf(groups: Record<string, string>): ParseResult<ItemCursor> {
    return new Accepted(new ItemCursor(Number(groups.createdAt), String(groups.id)));
  }
}
