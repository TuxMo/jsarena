import type { SourceFile } from "../source-file.ts";
import type { FileTest } from "./file-test.ts";
export class ForbiddenEngineImports implements FileTest {
  private static readonly FORBIDDEN =
    /^(?:react|react-dom|phaser)(?:\/|$)|(?:^|\/)quickjs|^@jitl\/quickjs/;
  isBrokenBy(file: SourceFile): boolean {
    return file.importsMatch(ForbiddenEngineImports.FORBIDDEN);
  }
}
