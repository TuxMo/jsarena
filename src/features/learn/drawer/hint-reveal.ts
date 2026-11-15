export class HintReveal {
  static readonly NONE = new HintReveal(0);
  private constructor(private readonly shown: number) {}
  next(): HintReveal {
    return new HintReveal(this.shown + 1);
  }
  visible(hints: readonly string[]): readonly string[] {
    return hints.slice(0, this.shown);
  }
  isExhausted(hints: readonly string[]): boolean {
    return this.shown >= hints.length;
  }
}
