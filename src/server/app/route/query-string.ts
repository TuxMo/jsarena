export class QueryString {
  constructor(private readonly url: string) {}
  record(): unknown {
    const entries = [...new URL(this.url).searchParams];
    const record = Object.fromEntries(entries);
    return Object.keys(record).length === entries.length ? record : null;
  }
}
