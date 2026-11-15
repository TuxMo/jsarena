export class RatingChange {
  constructor(private readonly change: number) {}

  text(): string {
    return this.change > 0 ? `+${this.change}` : `${this.change}`;
  }
}
