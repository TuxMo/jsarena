import type { AppearanceRecipe, SilhouetteName } from "../contracts/appearance";
import type { Coordinates } from "../contracts/state";
import silhouettes from "./data/silhouettes.json";
import type { AccessoryName, EyeStyleName, MouthStyleName } from "./parts";

type Definition = {
  readonly outline: string;
  readonly shade: string;
  readonly highlight: string;
  readonly face: Coordinates;
  readonly crown: Coordinates;
  readonly eyes: readonly string[];
  readonly mouths: readonly string[];
  readonly accessories: readonly string[];
};
export class Silhouette<Name extends string = string> {
  static readonly SKELETON = new Silhouette("skeleton", silhouettes.skeleton);
  static readonly GHOST = new Silhouette("ghost", silhouettes.ghost);
  static readonly BLOB = new Silhouette("blob", silhouettes.blob);
  static readonly IMP = new Silhouette("imp", silhouettes.imp);
  private constructor(
    readonly name: Name,
    private readonly definition: Definition,
  ) {}
  outline(): string {
    return this.definition.outline;
  }
  shade(): string {
    return this.definition.shade;
  }
  highlight(): string {
    return this.definition.highlight;
  }
  face(): Coordinates {
    return this.definition.face;
  }
  crown(): Coordinates {
    return this.definition.crown;
  }
  eyes(): readonly EyeStyleName[] {
    return this.definition.eyes as EyeStyleName[];
  }
  mouths(): readonly MouthStyleName[] {
    return this.definition.mouths as MouthStyleName[];
  }
  accessories(): readonly AccessoryName[] {
    return this.definition.accessories as AccessoryName[];
  }
  accepts(recipe: AppearanceRecipe): boolean {
    const eyes = this.eyes().includes(recipe.eyes);
    const mouth = this.mouths().includes(recipe.mouth);
    const accessory = this.accessories().includes(recipe.accessory);
    return eyes && mouth && accessory;
  }
}
export type { SilhouetteName };
export class Silhouettes {
  static readonly ALL = new Silhouettes([
    Silhouette.SKELETON,
    Silhouette.GHOST,
    Silhouette.BLOB,
    Silhouette.IMP,
  ]);
  private constructor(private readonly members: readonly Silhouette<SilhouetteName>[]) {}
  find(name: SilhouetteName): Silhouette<SilhouetteName> {
    const [match] = this.members.filter((member) => member.name === name);
    return match as Silhouette<SilhouetteName>;
  }
  names(): SilhouetteName[] {
    return this.members.map((member) => member.name);
  }
  accepts(recipe: AppearanceRecipe): boolean {
    return this.find(recipe.silhouette).accepts(recipe);
  }
}
