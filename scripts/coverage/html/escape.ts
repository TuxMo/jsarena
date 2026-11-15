export class HtmlEscape {
  private static readonly ENTITIES: readonly (readonly [string, string])[] = [
    ["&", "&amp;"],
    ["<", "&lt;"],
    [">", "&gt;"],
    ['"', "&quot;"],
    ["'", "&#39;"],
  ];
  private readonly raw: string;
  constructor(raw: string) {
    this.raw = raw;
  }
  text(): string {
    return HtmlEscape.ENTITIES.reduce(
      (escaped, [character, entity]) => escaped.replaceAll(character, entity),
      this.raw,
    );
  }
}
