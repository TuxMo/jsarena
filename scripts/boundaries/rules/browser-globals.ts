import type { SourceFile } from "../source-file.ts";
import type { FileTest } from "./file-test.ts";
export class BrowserGlobals implements FileTest {
  private static readonly BROWSER_GLOBAL =
    /(?<![\w.$])(?:(?:window|document|navigator|performance)\.|(?:localStorage|sessionStorage|indexedDB|globalThis|requestAnimationFrame)\b)|\bnew\s+Worker\b/;
  isBrokenBy(file: SourceFile): boolean {
    return BrowserGlobals.BROWSER_GLOBAL.test(file.code());
  }
}
