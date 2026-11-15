import { GuestProgram } from "@src/core/guest/program";
import { describe, expect, it } from "vitest";

describe("GuestProgram", () => {
  it("places the helpers after the title comments and before the code", () => {
    const program = new GuestProgram("// title\n// more\nfunction decide() {}\n", "const a = 1;\n");
    expect(program.text()).toBe("// title\n// more\nconst a = 1;\n\nfunction decide() {}\n");
  });
  it("keeps the blank line that follows the title comments ahead of the helpers", () => {
    const program = new GuestProgram("// title\n\nfunction decide() {}\n", "const a = 1;\n");
    expect(program.text()).toBe("// title\n\nconst a = 1;\n\nfunction decide() {}\n");
  });
  it("puts the helpers first when the program has no title comments", () => {
    const program = new GuestProgram("function decide() {}\n", "const a = 1;\n");
    expect(program.text()).toBe("const a = 1;\n\nfunction decide() {}\n");
  });
});
