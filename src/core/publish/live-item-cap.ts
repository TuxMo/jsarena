export class LiveItemCap {
  static readonly STANDARD = new LiveItemCap(20);

  private constructor(private readonly count: number) {}

  maximum(): number {
    return this.count;
  }

  allows(liveItems: number): boolean {
    return liveItems < this.count;
  }
}
