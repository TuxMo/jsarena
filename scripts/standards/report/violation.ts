import type { Place } from "./place.ts";

export interface Finding {
  readonly rule: string;
  readonly message: string;
}

export class Violation {
  private readonly place: Place;
  private readonly finding: Finding;
  constructor(place: Place, finding: Finding) {
    this.place = place;
    this.finding = finding;
  }
  describe(): string {
    return `${this.place.describe()} ${this.finding.rule} ${this.finding.message}`;
  }
  compareTo(other: Violation): number {
    return this.place.compareTo(other.place);
  }
}
