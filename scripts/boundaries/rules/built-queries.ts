import type { SourceFile } from "../source-file.ts";
import type { FileTest } from "./file-test.ts";
export class BuiltQueries implements FileTest {
  private static readonly PATTERNS = [
    /\bsql\.raw\s*\(/,
    /(?<!sql)`[^`]*\b(?:select\s+\S[^`]*\sfrom\s|insert\s+into\s|update\s+\w+\s+set\s|delete\s+from\s)[^`]*\$\{/i,
    /["'](?:select|insert|update|delete)\b[^"']*["']\s*\+/i,
  ];
  isBrokenBy(file: SourceFile): boolean {
    return BuiltQueries.PATTERNS.some((pattern) => file.contains(pattern));
  }
}
