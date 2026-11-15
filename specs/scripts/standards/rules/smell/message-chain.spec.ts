import { describe, expect, it } from "vitest";
import { MessageChain } from "../../../../../scripts/standards/rules/smell/message-chain.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const repository = (body: string, field = "private readonly database: Database") =>
  `export class A {\n  constructor(${field}) {}\n  run() {\n    ${body}\n  }\n}`;
const found = (text: string) =>
  new MessageChain().check(new SourceFile("src/a.ts", text).parse()).lines();

describe("MessageChain reports", () => {
  it.each([
    ["two property reads through a local", "const x = a.b.c;"],
    ["a call after two reads", "a.b.c.run();"],
    ["a call through two fields of this", "this.first.second.run();"],
    ["a read of a read of a call result", "a.run().b.c;"],
    ["a chain of calls on call results", "o.getCustomer().getAddress().getCity();"],
    ["a pipeline of calls", "a.map(f).filter(g).join(h);"],
  ])("%s", (_name, text) => {
    expect(found(text)).toHaveLength(1);
  });

  it("reports the outermost chain once", () => {
    expect(found("\nconst x = a.b.c.d.e;")).toEqual([
      expect.stringMatching(/^src\/a\.ts:2 message-chain /),
    ]);
  });
});

describe("MessageChain accepts", () => {
  it.each([
    ["one dot", "a.run();"],
    ["a field of this and one more dot", "this.items.run();"],
    ["a static member and a call", "Rules.standard(a).run();"],
    ["a global receiver", "process.stdout.write(a);"],
    ["a call on a call result", "f(a).join(h);"],
    ["a terminal length", "this.items.length;"],
    ["an index", "this.rows[0].length;"],
    ["a call on a new instance", "new Thing(a).run();"],
  ])("%s", (_name, text) => {
    expect(found(text)).toEqual([]);
  });
});
const fluent = "return this.database.select(a).from(b).where(c).limit(1);";
const asField = `export class A {\n  private readonly database: Database;\n  run() {\n    ${fluent}\n  }\n}`;
const asParameter =
  "export class A {\n  constructor(database: Database) {\n    this.q = database.select(a).from(b).where(c);\n  }\n}";
describe("MessageChain on an injected Database", () => {
  it("accepts a fluent builder chain rooted at a Database parameter property", () => {
    expect(found(repository(fluent))).toEqual([]);
  });
  it("accepts a chain rooted at a field typed Database", () => {
    expect(found(asField)).toEqual([]);
  });
  it("accepts a chain rooted at a constructor parameter typed Database", () => {
    expect(found(asParameter)).toEqual([]);
  });
});
describe("MessageChain on a chain that is not a Database builder", () => {
  it("reports the same chain rooted at a field that is not a Database", () => {
    expect(found(repository(fluent, "private readonly store: Store"))).toHaveLength(1);
  });
  it("reports property reads below an injected Database", () => {
    expect(found(repository("return this.database.query.users.findMany();"))).toHaveLength(1);
  });
  it("reports a property read after the builder chain", () => {
    const text = repository("return this.database.select(a).from(b).result.rows;");
    expect(found(text)).toHaveLength(1);
  });
});
