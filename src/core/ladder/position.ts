import { Accepted, type ParseResult, Rejected } from "../shape/result";
import type { Shape } from "../shape/shape";

export type LadderEntry = {
  readonly itemId: string;
  readonly rating: number;
  readonly firstPublishedAt: number;
};

export class LadderPosition {
  private static readonly SEPARATOR = ":";

  constructor(readonly entry: LadderEntry) {}

  encode(): string {
    const { rating, firstPublishedAt, itemId } = this.entry;
    return [rating, firstPublishedAt, itemId].join(LadderPosition.SEPARATOR);
  }
}

export class CursorShape implements Shape<LadderEntry> {
  private static readonly PATTERN = /^(-?\d{1,16}):(\d{1,16}):(.{1,64})$/;

  parse(candidate: unknown): ParseResult<LadderEntry> {
    const match = typeof candidate === "string" ? CursorShape.PATTERN.exec(candidate) : null;
    return match === null ? Rejected.INVALID : new Accepted(this.entryOf(match));
  }

  private entryOf(match: RegExpExecArray): LadderEntry {
    const [, rating, firstPublishedAt, itemId] = match;
    return {
      rating: Number(rating),
      firstPublishedAt: Number(firstPublishedAt),
      itemId: itemId as string,
    };
  }
}
