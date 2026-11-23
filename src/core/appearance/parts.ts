export class EyeStyle<Name extends string = string> {
  static readonly ROUND = new EyeStyle("round");
  static readonly TALL = new EyeStyle("tall");
  static readonly HOLLOW = new EyeStyle("hollow");
  private constructor(readonly name: Name) {}
  equals(other: EyeStyle): boolean {
    return this.name === other.name;
  }
}
export type { EyeStyleName };
export class MouthStyle<Name extends string = string> {
  static readonly GRIN = new MouthStyle("grin");
  static readonly FANGS = new MouthStyle("fangs");
  static readonly TEETH = new MouthStyle("teeth");
  private constructor(readonly name: Name) {}
  equals(other: MouthStyle): boolean {
    return this.name === other.name;
  }
}
export type { MouthStyleName };
export class Accessory<Name extends string = string> {
  static readonly NONE = new Accessory("none");
  static readonly HAT = new Accessory("hat");
  static readonly BOW = new Accessory("bow");
  static readonly HORNS = new Accessory("horns");
  static readonly STITCHES = new Accessory("stitches");
  private constructor(readonly name: Name) {}
  equals(other: Accessory): boolean {
    return this.name === other.name;
  }
}
export type { AccessoryName };

import type { AccessoryName, EyeStyleName, MouthStyleName } from "../contracts/appearance";
