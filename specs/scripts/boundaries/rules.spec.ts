import { describe, expect, it } from "vitest";
import { BoundaryRules } from "../../../scripts/boundaries/rules.ts";
import { SourceFile } from "../../../scripts/boundaries/source-file.ts";

const DOLLAR = String.fromCharCode(36);

function hole(text: string): string {
  return text.replaceAll("#{", `${DOLLAR}{`);
}

function violationsIn(path: string, text: string) {
  return BoundaryRules.standard().violationsIn(new SourceFile(path, text));
}
function rulesBroken(path: string, text: string): string[] {
  return violationsIn(path, text).map((violation) => violation.rule);
}

describe("the engine boundary", () => {
  it.each([
    'import { useState } from "react";',
    'import Phaser from "phaser";',
    'import { getQuickJS } from "quickjs-emscripten-core";',
    'import variant from "@jitl/quickjs-wasmfile-release-sync";',
  ])("rejects the engine importing %s", (text) => {
    expect(rulesBroken("src/core/engine/turn/rules.ts", text)).toEqual(["engine-import"]);
  });

  it.each([
    "const width = window.innerWidth;",
    "const body = document.body;",
    "localStorage.setItem(key, value);",
    "const now = performance.now();",
    "const scope = globalThis;",
    "const worker = new Worker(url);",
    "requestAnimationFrame(tick);",
  ])("rejects the engine using the browser global in %s", (text) => {
    expect(rulesBroken("src/core/engine/turn/rules.ts", text)).toEqual(["engine-global"]);
  });

  it("allows the engine a local variable that happens to be named self", () => {
    expect(
      rulesBroken("src/core/engine/turn/view.ts", "const self = requireActor(state);"),
    ).toEqual([]);
  });

  it("allows other core folders to use React", () => {
    expect(rulesBroken("src/core/ui/replay/hook.ts", 'import { useState } from "react";')).toEqual(
      [],
    );
  });
});

describe("the core boundary", () => {
  it.each([
    'import { route } from "@src/server/app/routes";',
    'import { page } from "@src/app/shell/page";',
    'import { Learn } from "@src/features/learn/page";',
    'import { route } from "../../server/app/routes";',
    'import { page } from "../../app/shell/page";',
    'export * from "../../features/learn/page";',
  ])("rejects core importing %s", (text) => {
    expect(rulesBroken("src/core/versions/union.ts", text)).toEqual(["core-import"]);
  });

  it("allows core to import its own folders and packages", () => {
    const text = 'import { a } from "../shape/exact.ts";\nimport { b } from "@src/core/random";';
    expect(rulesBroken("src/core/versions/union.ts", text)).toEqual([]);
  });

  it("allows the server and features to import core", () => {
    const text = 'import { exact } from "@src/core/shape";';
    expect(rulesBroken("src/server/app/routes.ts", text)).toEqual([]);
  });
});

describe("the console ban", () => {
  it.each([
    "console.log(entry);",
    "console.error(error);",
    "console['warn'](entry);",
    "const log = (entry) => console.info(entry);",
  ])("rejects %s in server and browser code", (text) => {
    expect(rulesBroken("src/server/logging/logger.ts", text)).toEqual(["console"]);
    expect(rulesBroken("src/app/shell/boot.ts", text)).toEqual(["console"]);
  });

  it("allows the word console inside strings and comments", () => {
    const text = 'const line = "console.log: {line}"; // console.log is shown to players';
    expect(rulesBroken("src/core/ui/locale/en.ts", text)).toEqual([]);
  });

  it("allows a property that merely ends in console", () => {
    expect(rulesBroken("src/server/app/routes.ts", "const out = player.console.size;")).toEqual([]);
  });
});

describe("the query rules", () => {
  it.each([
    "const query = sql.raw(input);",
    'const query = `SELECT * FROM player WHERE handle = "#{handle}"`;',
    "const query = `delete from player where id = #{id}`;",
    "const query = `UPDATE player SET handle = #{handle}`;",
    "const query = `insert into player values (#{id})`;",
    'const query = "SELECT * FROM player WHERE id = " + id;',
  ])("rejects %s", (text) => {
    expect(rulesBroken("src/server/db/players.ts", hole(text))).toEqual(["query"]);
  });

  it("allows parameterized query builders and the tagged sql template", () => {
    const text =
      "const rows = db.select().from(player).where(eq(player.id, id));\nconst now = sql`#{value} + 1`;";
    expect(rulesBroken("src/server/db/players.ts", hole(text))).toEqual([]);
  });

  it("allows prose that starts with select but names no table", () => {
    const text = 'const text = "Select a bot from the list";\nconst more = `Select from #{name}`;';
    expect(rulesBroken("src/app/shell/page.ts", hole(text))).toEqual([]);
  });
});

describe("BoundaryRules.violationsIn", () => {
  it("names the file and rule of each violation", () => {
    const text = "console.log(1);";
    expect(violationsIn("src/server/a.ts", text)).toEqual([
      { file: "src/server/a.ts", rule: "console" },
    ]);
  });
});
