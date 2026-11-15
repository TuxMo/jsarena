export type TemplateValues = Readonly<Record<string, string | number>>;

export class Template {
  private static readonly PLACEHOLDER = /\{(\w+)\}/g;

  constructor(private readonly text: string) {}

  fill(values: TemplateValues = {}): string {
    return this.text.replace(Template.PLACEHOLDER, (placeholder, name: string) =>
      String(values[name] ?? placeholder),
    );
  }
}
