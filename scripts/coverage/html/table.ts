export type TableContent = { readonly head: string; readonly rows: readonly string[] };
export class HtmlTable {
  private readonly caption: string;
  private readonly content: TableContent;
  constructor(caption: string, content: TableContent) {
    this.caption = caption;
    this.content = content;
  }
  text(): string {
    const { head, rows } = this.content;
    return `<table>\n<caption>${this.caption}</caption>\n<thead>${head}</thead>\n<tbody>\n${rows.join("\n")}\n</tbody>\n</table>`;
  }
}
