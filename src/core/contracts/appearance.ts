export type SilhouetteName = "skeleton" | "ghost" | "blob" | "imp";
export type PaletteName = "bone" | "ectoplasm" | "pumpkin" | "moonlight" | "bog" | "ember";
export type EyeStyleName = "round" | "tall" | "hollow";
export type MouthStyleName = "grin" | "fangs" | "teeth";
export type AccessoryName = "none" | "hat" | "bow" | "horns" | "stitches";
export type AppearanceRecipe = {
  readonly silhouette: SilhouetteName;
  readonly paletteId: PaletteName;
  readonly eyes: EyeStyleName;
  readonly mouth: MouthStyleName;
  readonly accessory: AccessoryName;
};
export type AppearanceIdentity = {
  readonly seed: number;
  readonly generatorVersion: number;
  readonly recipe: AppearanceRecipe;
};
