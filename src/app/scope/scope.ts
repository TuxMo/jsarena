import { type Context, createContext } from "react";
export abstract class Held<Value> {
  abstract value(): Value;
}
export class Provided<Value> extends Held<Value> {
  constructor(private readonly provided: Value) {
    super();
  }
  value(): Value {
    return this.provided;
  }
}
export class Absent extends Held<never> {
  constructor(private readonly message: string) {
    super();
  }
  value(): never {
    throw new Error(this.message);
  }
}
export abstract class Scope<Value> {
  readonly context: Context<Held<Value>>;
  constructor(unavailable: string) {
    this.context = createContext<Held<Value>>(new Absent(unavailable));
  }
  held(value: Value): Held<Value> {
    return new Provided(value);
  }
}
