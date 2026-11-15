import { describe, expect, it } from "vitest";
import { SourceText } from "../../../scripts/boundaries/source-text.ts";

const DOLLAR = String.fromCharCode(36);

describe("SourceText.imports", () => {
  it("lists static, side-effect, re-export, type, and dynamic imports", () => {
    const text = [
      'import react from "react";',
      "import './setup';",
      'import type { Shape } from "@src/core/shape";',
      'export { a } from "../other";',
      'const lazy = import("phaser");',
    ].join("\n");
    expect(new SourceText(text).imports()).toEqual([
      "react",
      "./setup",
      "@src/core/shape",
      "../other",
      "phaser",
    ]);
  });

  it("lists specifiers of imports that span several lines", () => {
    const text = 'import {\n  first,\n  second,\n} from "quickjs-emscripten-core";';
    expect(new SourceText(text).imports()).toEqual(["quickjs-emscripten-core"]);
  });

  it("lists nothing for text without imports", () => {
    expect(new SourceText("const value = 1;").imports()).toEqual([]);
  });
});

describe("SourceText.withoutLiterals", () => {
  it("blanks strings, template text, and comments but keeps code", () => {
    const text = 'const a = "console.log"; // window.x\nconst b = `document.y`; /* self */ run();';
    expect(new SourceText(text).withoutLiterals()).not.toMatch(/console|window|document|self/);
    expect(new SourceText(text).withoutLiterals()).toContain("run();");
  });

  it("keeps expressions inside template interpolation visible", () => {
    expect(
      new SourceText(`const a = \`text ${DOLLAR}{window.size} more\`;`).withoutLiterals(),
    ).toContain("window.size");
  });

  it("keeps comment markers inside strings from hiding code after them", () => {
    expect(new SourceText('const a = "http://x"; console.log(a);').withoutLiterals()).toContain(
      "console.log",
    );
  });
});
