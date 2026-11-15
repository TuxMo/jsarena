import type { ParseResult } from "./result";
export interface Shape<Value> {
  parse(candidate: unknown): ParseResult<Value>;
}
export type ParsedOf<Declared> = Declared extends Shape<infer Value> ? Value : never;
