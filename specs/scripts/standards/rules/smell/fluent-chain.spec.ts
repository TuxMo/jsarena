import { describe, expect, it } from "vitest";
import { FluentChain } from "../../../../../scripts/standards/rules/smell/fluent-chain.ts";
import { InjectedDatabases } from "../../../../../scripts/standards/syntax/classes/injected-databases.ts";
import { NodeKinds } from "../../../../../scripts/standards/syntax/kinds/node-kinds.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const holds = (body: string) => {
  const text = `class A {\n  constructor(private readonly database: Database) {}\n  run() {\n    ${body}\n  }\n}`;
  const file = new SourceFile("a.ts", text).parse();
  const [outer] = file.nodes(NodeKinds.CALL);
  return outer !== undefined && new FluentChain(new InjectedDatabases(file)).holds(outer);
};
describe("FluentChain", () => {
  it("holds for calls chained from the injected Database", () => {
    expect(holds("this.database.select(a).from(b);")).toBe(true);
  });
  it("does not hold for a chain from another field", () => {
    expect(holds("this.store.select(a).from(b);")).toBe(false);
  });
  it("does not hold when a property read interrupts the calls", () => {
    expect(holds("this.database.query.run();")).toBe(false);
  });
});
