import type { AppearanceIdentity, AppearanceRecipe } from "../contracts/appearance";
export class GeneratorVersion {
  static readonly CURRENT = new GeneratorVersion(2);
  private constructor(private readonly version: number) {}
  value(): number {
    return this.version;
  }
  matches(candidate: number): boolean {
    return candidate === this.version;
  }
}
export type Appearance = AppearanceIdentity &
  AppearanceRecipe & {
    readonly fallback: boolean;
  };
