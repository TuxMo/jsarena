export class Notice {
  private constructor(private readonly content: string) {}
  static none(): Notice {
    return new Notice("");
  }
  static of(text: string): Notice {
    return new Notice(text);
  }
  text(): string {
    return this.content;
  }
  isShown(): boolean {
    return this.content !== "";
  }
  equals(other: Notice): boolean {
    return this.content === other.content;
  }
}
