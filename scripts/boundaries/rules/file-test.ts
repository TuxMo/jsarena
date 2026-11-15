import type { SourceFile } from "../source-file.ts";
export interface FileTest {
  isBrokenBy(file: SourceFile): boolean;
}
