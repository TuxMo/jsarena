import { PublishIdentity } from "@src/features/gallery/publish/identity/identity";
import { describe, expect, it } from "vitest";

describe("PublishIdentity", () => {
  it("changes name and description independently", () => {
    const original = PublishIdentity.named("Patient Phantom");
    const described = original.described("Guards the center.");
    const renamed = described.renamed("Lantern Warden");
    expect([renamed.name(), renamed.description(), original.description()]).toEqual([
      "Lantern Warden",
      "Guards the center.",
      "",
    ]);
    expect(renamed.record()).toEqual({
      displayName: "Lantern Warden",
      description: "Guards the center.",
    });
  });
});
