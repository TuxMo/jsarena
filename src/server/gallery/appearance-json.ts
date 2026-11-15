import type { Appearance } from "./shapes/publish-request";

export class AppearanceJson {
  constructor(private readonly text: string) {}

  static of(appearance: Appearance): AppearanceJson {
    return new AppearanceJson(JSON.stringify(appearance));
  }

  appearance(): Appearance {
    return JSON.parse(this.text);
  }

  value(): string {
    return this.text;
  }
}
