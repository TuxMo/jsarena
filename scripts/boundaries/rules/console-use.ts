import type { SourceFile } from "../source-file.ts";
import type { FileTest } from "./file-test.ts";
export class ConsoleUse implements FileTest {
  private static readonly CONSOLE_USE = /(?<![\w.$])console\s*[.[]/;
  isBrokenBy(file: SourceFile): boolean {
    return ConsoleUse.CONSOLE_USE.test(file.code());
  }
}
