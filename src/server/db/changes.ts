import { LostRace } from "./lost-race";

export class Changes {
  constructor(private readonly count: number) {}

  isOne(): boolean {
    return this.count === 1;
  }

  assertWon(): void {
    if (!this.isOne()) {
      throw new LostRace();
    }
  }
}
