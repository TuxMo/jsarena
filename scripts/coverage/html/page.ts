export class HtmlPage {
  private static readonly STYLE = `
:root { color-scheme: light dark; --ink: #1b1726; --page: #fbf7ec; --line: #cfc7b4; --accent: #5b3fb5; }
@media (prefers-color-scheme: dark) { :root { --ink: #f4f1ff; --page: #120e1c; --line: #3b3156; --accent: #b9a7ff; } }
body { margin: 0; padding: 2rem 1rem; background: var(--page); color: var(--ink); font: 1rem/1.5 system-ui, sans-serif; }
main { max-width: 60rem; margin: 0 auto; }
table { width: 100%; border-collapse: collapse; margin: 0.5rem 0 2rem; }
caption { text-align: left; font-weight: 700; padding: 0.5rem 0; }
th, td { border-bottom: 1px solid var(--line); padding: 0.4rem 0.6rem; text-align: right; }
th[scope="row"], thead th:first-child { text-align: left; }
meter { width: 8rem; accent-color: var(--accent); }
code { font-family: ui-monospace, Menlo, monospace; font-size: 0.9em; }
`;
  private readonly title: string;
  private readonly body: readonly string[];
  constructor(title: string, body: readonly string[]) {
    this.title = title;
    this.body = body;
  }
  text(): string {
    return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${this.title}</title>\n<style>${HtmlPage.STYLE}</style>\n</head>\n<body>\n<main>\n${this.body.join("\n")}\n</main>\n</body>\n</html>\n`;
  }
}
