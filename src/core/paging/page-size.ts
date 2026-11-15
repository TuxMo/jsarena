export class PageSize {
  static readonly STANDARD = new PageSize(50);
  private constructor(private readonly entries: number) {}
  limit(): number {
    return this.entries;
  }
}
