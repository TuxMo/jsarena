export class StrategyFileType {
  static readonly JSON = new StrategyFileType("jsarena-strategy.json", "application/json");
  private static readonly EXTENSION = ".json";

  private constructor(
    private readonly download: string,
    private readonly media: string,
  ) {}

  fileName(): string {
    return this.download;
  }

  mediaType(): string {
    return this.media;
  }

  accept(): string {
    return `${this.media},${StrategyFileType.EXTENSION}`;
  }
}
