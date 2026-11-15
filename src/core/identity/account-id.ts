import { AccessProblem } from "../problems/code";
import { IdentifierShape } from "../shape/text";
import { IdentityRejected } from "./identity-rejected";
export class AccountId {
  private constructor(private readonly text: string) {
    const parsed = new IdentifierShape().parse(text);
    if (!parsed.isAccepted()) {
      throw new IdentityRejected(AccessProblem.INTERNAL);
    }
  }
  static parse(text: string): AccountId {
    return new AccountId(text);
  }
  equals(other: AccountId): boolean {
    return this.text === other.text;
  }
  value(): string {
    return this.text;
  }
}
