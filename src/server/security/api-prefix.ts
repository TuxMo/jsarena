export class ApiPrefix {
  static readonly API = new ApiPrefix("/api/");
  private constructor(private readonly text: string) {}
  covers(url: string): boolean {
    const { pathname } = new URL(url);
    return pathname.startsWith(this.text);
  }
  pattern(): string {
    return `${this.text}*`;
  }
}
