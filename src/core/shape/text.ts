import { ByteSize } from "../limits/byte-size";
import { ExecutionLimits } from "../sandbox/limits";
import { Accepted, type ParseResult, Rejected } from "./result";
import type { Shape } from "./shape";
export class StringShape implements Shape<string> {
  constructor(private readonly limit: ByteSize) {}
  parse(candidate: unknown): ParseResult<string> {
    return typeof candidate === "string" ? this.within(candidate) : Rejected.INVALID;
  }
  private within(text: string): ParseResult<string> {
    return ByteSize.ofText(text).isWithin(this.limit) ? new Accepted(text) : Rejected.TOO_LARGE;
  }
}
export class PatternShape implements Shape<string> {
  constructor(private readonly pattern: RegExp) {}

  parse(candidate: unknown): ParseResult<string> {
    return typeof candidate === "string" && this.pattern.test(candidate)
      ? new Accepted(candidate)
      : Rejected.INVALID;
  }
}

export class IdentifierShape implements Shape<string> {
  private static readonly MAXIMUM_LENGTH = 64;
  private static readonly SOURCE = `[A-Za-z0-9._-]{1,${IdentifierShape.MAXIMUM_LENGTH}}`;
  private readonly pattern = new PatternShape(new RegExp(`^${IdentifierShape.SOURCE}$`));
  parse(candidate: unknown): ParseResult<string> {
    return this.pattern.parse(candidate);
  }
  source(): string {
    return IdentifierShape.SOURCE;
  }
  maximumLength(): number {
    return IdentifierShape.MAXIMUM_LENGTH;
  }
}
export class ReferenceShape implements Shape<string> {
  private readonly text = new StringShape(ByteSize.bytes(new IdentifierShape().maximumLength()));
  parse(candidate: unknown): ParseResult<string> {
    return this.text.parse(candidate);
  }
}
export class StrategySourceShape implements Shape<string> {
  private readonly text = new StringShape(ExecutionLimits.DEFAULT.sourceSize());
  parse(candidate: unknown): ParseResult<string> {
    return this.text.parse(candidate);
  }
}
export class LanguageShape implements Shape<string> {
  private static readonly SOURCE = "[a-z][a-z0-9-]{0,31}";
  private readonly pattern = new PatternShape(new RegExp(`^${LanguageShape.SOURCE}$`));

  parse(candidate: unknown): ParseResult<string> {
    return this.pattern.parse(candidate);
  }

  source(): string {
    return LanguageShape.SOURCE;
  }
}
