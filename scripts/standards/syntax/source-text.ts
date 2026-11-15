export class SourceText {
  private static readonly LINE_BREAK = /\n/g;
  private readonly content: string;
  private readonly starts: readonly number[];
  constructor(content: string) {
    this.content = content;
    this.starts = [
      0,
      ...Array.from(content.matchAll(SourceText.LINE_BREAK), (match) => match.index + 1),
    ];
  }
  characters(): string {
    return this.content;
  }
  lineOf(offset: number): number {
    return this.firstStartAfter(offset, 0, this.starts.length);
  }
  private firstStartAfter(offset: number, low: number, high: number): number {
    const middle = Math.floor((low + high) / 2);
    const isLow = low >= high;
    return isLow ? low : this.narrow(offset, { low, middle, high });
  }
  private narrow(offset: number, range: { low: number; middle: number; high: number }): number {
    const after = this.startAt(range.middle) <= offset;
    return after
      ? this.firstStartAfter(offset, range.middle + 1, range.high)
      : this.firstStartAfter(offset, range.low, range.middle);
  }
  private startAt(index: number): number {
    return this.starts[index] as number;
  }
}
