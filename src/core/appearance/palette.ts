import palettes from "./data/palettes.json";

type Colors = {
  readonly body: string;
  readonly shade: string;
  readonly outline: string;
  readonly accent: string;
};
export class Palette<Name extends string = string> {
  static readonly BONE = new Palette("bone", palettes.bone);
  static readonly ECTOPLASM = new Palette("ectoplasm", palettes.ectoplasm);
  static readonly PUMPKIN = new Palette("pumpkin", palettes.pumpkin);
  static readonly MOONLIGHT = new Palette("moonlight", palettes.moonlight);
  static readonly BOG = new Palette("bog", palettes.bog);
  static readonly EMBER = new Palette("ember", palettes.ember);
  private constructor(
    readonly name: Name,
    private readonly colors: Colors,
  ) {}
  body(): string {
    return this.colors.body;
  }
  shade(): string {
    return this.colors.shade;
  }
  outline(): string {
    return this.colors.outline;
  }
  accent(): string {
    return this.colors.accent;
  }
  highlight(): string {
    return "#ffffff";
  }
}
export type PaletteName =
  | typeof Palette.BONE.name
  | typeof Palette.ECTOPLASM.name
  | typeof Palette.PUMPKIN.name
  | typeof Palette.MOONLIGHT.name
  | typeof Palette.BOG.name
  | typeof Palette.EMBER.name;
export class Palettes {
  static readonly ALL = new Palettes([
    Palette.BONE,
    Palette.ECTOPLASM,
    Palette.PUMPKIN,
    Palette.MOONLIGHT,
    Palette.BOG,
    Palette.EMBER,
  ]);
  private constructor(private readonly members: readonly Palette<PaletteName>[]) {}
  find(name: PaletteName): Palette<PaletteName> {
    const [match] = this.members.filter((member) => member.name === name);
    return match as Palette<PaletteName>;
  }
  names(): PaletteName[] {
    return this.members.map((member) => member.name);
  }
}
