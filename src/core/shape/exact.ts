import { RecordShape } from "./records";
import { type ParseResult, ParseResults, Rejected } from "./result";
import type { ParsedOf, Shape } from "./shape";

type Fields = Readonly<Record<string, Shape<unknown>>>;
type Candidate = Readonly<Record<string, unknown>>;
export type ParsedFields<Declared extends Fields> = {
  readonly [Key in keyof Declared]: ParsedOf<Declared[Key]>;
};
export class ExactShape<Declared extends Fields> implements Shape<ParsedFields<Declared>> {
  constructor(private readonly fields: Declared) {}
  parse(candidate: unknown): ParseResult<ParsedFields<Declared>> {
    const record = new RecordShape().parse(candidate);
    return record.isAccepted() ? this.parseKeys(record.value()) : Rejected.INVALID;
  }
  private parseKeys(record: Candidate): ParseResult<ParsedFields<Declared>> {
    return this.hasExactKeys(record) ? this.parseValues(record) : Rejected.INVALID;
  }
  private hasExactKeys(record: Candidate): boolean {
    const declared = Object.keys(this.fields);
    const present = Object.keys(record);
    return present.length === declared.length && present.every((key) => declared.includes(key));
  }
  private parseValues(record: Candidate): ParseResult<ParsedFields<Declared>> {
    const entries = Object.entries(this.fields);
    const results = entries.map(([key, shape]) => shape.parse(record[key]));
    const collected = new ParseResults(results).collected();
    return collected.map((values) => this.named(entries, values));
  }
  private named(
    entries: readonly (readonly [string, Shape<unknown>])[],
    values: readonly unknown[],
  ): ParsedFields<Declared> {
    const pairs = entries.map(([key], index) => [key, values[index]]);
    return Object.fromEntries(pairs) as ParsedFields<Declared>;
  }
}
