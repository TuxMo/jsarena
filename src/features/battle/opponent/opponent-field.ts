export class OpponentField {
  static readonly NAME = new OpponentField("opponent");

  private constructor(private readonly fieldName: string) {}

  name(): string {
    return this.fieldName;
  }
}
