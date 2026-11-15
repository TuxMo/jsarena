export class SourceText {
  private static readonly IMPORT_PATTERN =
    /(?:\b(?:import|export)\b[^;"'`]*?\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g;
  private static readonly LITERAL_PATTERN =
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/g;
  private static readonly INTERPOLATION_PATTERN = /\$\{([^}]*)\}/g;
  private static readonly TEMPLATE_QUOTE = "`";
  private static readonly BLANK = " ";
  private readonly text: string;
  constructor(text: string) {
    this.text = text;
  }
  imports(): string[] {
    const matches = this.text.matchAll(SourceText.IMPORT_PATTERN);
    return [...matches].map((match) => String(match[1]));
  }
  withoutLiterals(): string {
    return this.text.replace(SourceText.LITERAL_PATTERN, (literal) =>
      this.keepInterpolations(literal),
    );
  }
  private keepInterpolations(literal: string): string {
    if (!literal.startsWith(SourceText.TEMPLATE_QUOTE)) {
      return SourceText.BLANK;
    }
    const matches = literal.matchAll(SourceText.INTERPOLATION_PATTERN);
    const inner = [...matches].map((match) => match[1]);
    return `${SourceText.BLANK}${inner.join(SourceText.BLANK)}${SourceText.BLANK}`;
  }
}
