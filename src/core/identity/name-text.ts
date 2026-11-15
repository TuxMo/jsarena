export class NameText {
  private static readonly CONTROL_CHARACTER = /\p{Cc}/u;
  constructor(private readonly text: string) {}
  normalized(): string {
    const lowered = this.text.toLowerCase();
    return lowered.normalize("NFKC");
  }
  length(): number {
    return [...this.text].length;
  }
  hasControlCharacter(): boolean {
    return NameText.CONTROL_CHARACTER.test(this.text);
  }
}
