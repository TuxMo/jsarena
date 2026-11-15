export class DraftMoment {
  constructor(
    private readonly time: number,
    private readonly randomness: number,
  ) {}
  now(): number {
    return this.time;
  }
  entropy(): number {
    return this.randomness;
  }
}

export class DraftClock {
  constructor(
    private readonly readTime: () => number,
    private readonly readEntropy: () => number,
  ) {}
  moment(): DraftMoment {
    return new DraftMoment(this.readTime(), this.readEntropy());
  }
}
