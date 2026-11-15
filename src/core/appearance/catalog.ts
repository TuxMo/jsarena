import type { AppearanceIdentity } from "../contracts/appearance";
import type { PaletteName } from "./palette";
import type { AccessoryName, EyeStyleName, MouthStyleName } from "./parts";
import type { SilhouetteName } from "./silhouette";
export class GeneratorVersion {
  static readonly CURRENT = new GeneratorVersion(1);
  private constructor(private readonly version: number) {}
  value(): number {
    return this.version;
  }
  matches(candidate: number): boolean {
    return candidate === this.version;
  }
}
export type Appearance = AppearanceIdentity & {
  readonly fallback: boolean;
  readonly silhouette: SilhouetteName;
  readonly paletteId: PaletteName;
  readonly eyes: EyeStyleName;
  readonly mouth: MouthStyleName;
  readonly accessory: AccessoryName;
};
