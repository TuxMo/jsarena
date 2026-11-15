export class Expression<Name extends string = string> {
  static readonly NEUTRAL = new Expression("neutral");
  static readonly FOCUSED = new Expression("focused");
  static readonly CONFUSED = new Expression("confused");
  static readonly STUNNED = new Expression("stunned");
  static readonly JOYFUL = new Expression("joyful");
  private constructor(readonly name: Name) {}
  equals(other: Expression): boolean {
    return this.name === other.name;
  }
}
export type ExpressionName =
  | typeof Expression.NEUTRAL.name
  | typeof Expression.FOCUSED.name
  | typeof Expression.CONFUSED.name
  | typeof Expression.STUNNED.name
  | typeof Expression.JOYFUL.name;
export class Expressions {
  static readonly ALL = new Expressions([
    Expression.NEUTRAL,
    Expression.FOCUSED,
    Expression.CONFUSED,
    Expression.STUNNED,
    Expression.JOYFUL,
  ]);
  private static readonly UNKNOWN_MESSAGE = "No expression is named";
  private constructor(private readonly members: readonly Expression<ExpressionName>[]) {}
  names(): ExpressionName[] {
    return this.members.map((member) => member.name);
  }
  named(candidate: string): ExpressionName {
    const match = this.members.find((member) => member.name === candidate);
    if (match === undefined) {
      throw new RangeError(`${Expressions.UNKNOWN_MESSAGE} ${candidate}`);
    }
    return match.name;
  }
}
