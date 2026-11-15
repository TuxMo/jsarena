export class ReviewLimit {
  static readonly STANDARD = new ReviewLimit(100);
  private constructor(private readonly count: number) {}
  limit(): number {
    return this.count;
  }
}
