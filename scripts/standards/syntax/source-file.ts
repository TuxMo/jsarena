import { parseSync } from "oxc-parser";
import { ParsedFile } from "./parsed-file.ts";
import type { RawNode } from "./raw-value.ts";
import { SourceText } from "./source-text.ts";
import { SyntaxNode } from "./syntax-node.ts";
export class SourceFile {
  private static readonly ROOT_TYPE = "Program";
  private static readonly SPEC = /^specs\/.+\.spec\.tsx?$/;
  private readonly location: string;
  private readonly content: SourceText;
  constructor(location: string, text: string) {
    this.location = location;
    this.content = new SourceText(text);
  }
  path(): string {
    return this.location;
  }
  isSpec(): boolean {
    return SourceFile.SPEC.test(this.location);
  }
  lineOf(offset: number): number {
    return this.content.lineOf(offset);
  }
  parse(): ParsedFile {
    const { program, comments, errors } = parseSync(this.location, this.content.characters());
    if (errors.length > 0) {
      const messages = errors.map((error) => error.message);
      throw new Error(`${this.location}: ${messages.join("; ")}`);
    }
    return new ParsedFile(this, new SyntaxNode(this.root(program.body, comments)));
  }
  private root(body: unknown, comments: unknown): RawNode {
    const end = this.content.characters().length;
    return { type: SourceFile.ROOT_TYPE, start: 0, end, body, comments };
  }
}
