export class Span {
  readonly start: number;
  readonly end: number;

  constructor(start: number, end: number) {
    this.start = start;
    this.end = end;
  }

  contains(other: Span): boolean {
    return this.start < other.start && other.end <= this.end;
  }

  encloses(other: Span): boolean {
    return this.start <= other.start && other.end <= this.end && !this.equals(other);
  }
  equals(other: Span): boolean {
    return this.start === other.start && this.end === other.end;
  }
}
