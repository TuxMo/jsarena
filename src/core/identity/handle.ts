import { IdentityProblem } from "../problems/code";
import { IdentityRejected } from "./identity-rejected";
import { NameText } from "./name-text";
import { ReservedWords } from "./reserved-words";
export class HandleLength {
  static readonly STANDARD = new HandleLength(3, 20);
  private constructor(
    private readonly shortest: number,
    private readonly longest: number,
  ) {}
  minimum(): number {
    return this.shortest;
  }
  maximum(): number {
    return this.longest;
  }
  accepts(normalized: string): boolean {
    return new RegExp(`^[a-z0-9_]{${this.shortest},${this.longest}}$`).test(normalized);
  }
}
export class Handle {
  private readonly normalized: string;
  private constructor(text: string) {
    this.normalized = new NameText(text).normalized();
    this.assertFormat();
    this.assertUnreserved();
  }
  static claim(text: string): Handle {
    return new Handle(text);
  }
  key(): string {
    return this.normalized;
  }
  private assertFormat(): void {
    if (!HandleLength.STANDARD.accepts(this.normalized)) {
      throw new IdentityRejected(IdentityProblem.HANDLE_FORMAT);
    }
  }
  private assertUnreserved(): void {
    if (ReservedWords.STANDARD.isReserved(this.normalized)) {
      throw new IdentityRejected(IdentityProblem.HANDLE_DISALLOWED);
    }
  }
}
