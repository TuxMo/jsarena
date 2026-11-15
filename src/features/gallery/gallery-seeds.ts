export class GallerySeeds {
  static readonly STANDARD = new GallerySeeds(24, 1_000);
  private static readonly STRIDE = 7_919;

  private constructor(
    private readonly count: number,
    private readonly start: number,
  ) {}

  list(): readonly number[] {
    return Array.from(
      { length: this.count },
      (_, index) => this.start + index * GallerySeeds.STRIDE,
    );
  }
}
