import { Kibibytes } from "./kibibytes.ts";
export class GzipChange {
  private readonly difference: number;
  constructor(difference: number) {
    this.difference = difference;
  }
  text(): string | undefined {
    if (this.difference === 0) {
      return undefined;
    }
    const sign = this.difference > 0 ? "+" : "-";
    return `${sign}${new Kibibytes(Math.abs(this.difference)).text()}`;
  }
}
