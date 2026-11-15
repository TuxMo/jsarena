import type { SourceFile } from "../source-file.ts";
import type { FileTest } from "./file-test.ts";
export class ForbiddenCoreImports implements FileTest {
  private static readonly FORBIDDEN_TARGET = /^src\/(?:server|app|features)(?:\/|$)/;
  isBrokenBy(file: SourceFile): boolean {
    return file.targetsMatch(ForbiddenCoreImports.FORBIDDEN_TARGET);
  }
}
