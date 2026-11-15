export class SourceText {
  private static readonly LINE_ENDING = /\r\n?/g;
  private static readonly TRAILING_BLANKS = /[ \t]+(?=\n|$)/g;

  constructor(private readonly text: string) {}

  normalized(): string {
    const unified = this.text.replace(SourceText.LINE_ENDING, "\n");
    return unified.replace(SourceText.TRAILING_BLANKS, "");
  }
}
