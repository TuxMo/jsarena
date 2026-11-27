import { Silhouette, Silhouettes } from "@src/core/appearance/silhouette";
import { describe, expect, it } from "vitest";

describe("Silhouette", () => {
  it("places the face and crown of the blob", () => {
    expect([Silhouette.BLOB.face(), Silhouette.BLOB.crown()]).toEqual([
      { x: 32, y: 38 },
      { x: 32, y: 20 },
    ]);
  });
  it("lists the parts the imp may wear, in generator order", () => {
    expect([Silhouette.IMP.eyes(), Silhouette.IMP.mouths(), Silhouette.IMP.accessories()]).toEqual([
      ["tall", "round"],
      ["fangs", "grin"],
      ["none", "horns", "stitches"],
    ]);
  });
  it("draws an outline that starts with a move command", () => {
    expect(Silhouette.GHOST.outline().startsWith("M12 58")).toBe(true);
  });
  it("builds the skeleton from a skull, torso and limbs", () => {
    const bodyParts = Silhouette.SKELETON.outline().match(/M/g) ?? [];
    expect([bodyParts.length, Silhouette.SKELETON.face(), Silhouette.SKELETON.crown()]).toEqual([
      7,
      { x: 32, y: 19 },
      { x: 32, y: 8 },
    ]);
  });
  it("lists the four silhouette names in generator order", () => {
    expect(Silhouettes.ALL.names()).toEqual(["skeleton", "ghost", "blob", "imp"]);
  });
});
