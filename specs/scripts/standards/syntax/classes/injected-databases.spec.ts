import { describe, expect, it } from "vitest";
import { InjectedDatabases } from "../../../../../scripts/standards/syntax/classes/injected-databases.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const databases = (text: string) => new InjectedDatabases(new SourceFile("a.ts", text).parse());
describe("InjectedDatabases", () => {
  it("knows a parameter property typed Database as a field", () => {
    const text = "class A {\n  constructor(private readonly database: Database) {}\n}";
    expect(databases(text).isField("database")).toBe(true);
  });
  it("knows a class field typed Database", () => {
    expect(databases("class A {\n  private db: Database;\n}").isField("db")).toBe(true);
  });
  it("knows a plain constructor parameter typed Database", () => {
    const text = "class A {\n  constructor(database: Database) {}\n}";
    expect(databases(text).isParameter("database")).toBe(true);
  });
  it("does not know a field of another type", () => {
    expect(databases("class A {\n  private db: Store;\n}").isField("db")).toBe(false);
  });
  it("does not know a parameter of a method", () => {
    expect(databases("class A {\n  run(database: Database) {}\n}").isParameter("database")).toBe(
      false,
    );
  });
});
