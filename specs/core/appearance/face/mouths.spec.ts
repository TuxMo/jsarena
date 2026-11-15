import { MouthDrawings } from "@src/core/appearance/face/mouths";
import { Palette } from "@src/core/appearance/palette";
import { describe, expect, it } from "vitest";

const center = { x: 32, y: 40 };
function drawn(name: "grin" | "fangs" | "teeth"): string {
  return MouthDrawings.ALL.draw(name, center, Palette.BONE).text();
}
describe("MouthDrawings", () => {
  it("draws a grin as one curved stroke", () => {
    expect(drawn("grin")).toBe(
      '<path d="M25 40 Q32 45 39 40" fill="none" stroke="#1b1726" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
    );
  });
  it("adds two white fangs under the grin", () => {
    expect(drawn("fangs").startsWith(drawn("grin"))).toBe(true);
    expect(drawn("fangs")).toContain('fill="#ffffff" stroke="#1b1726" stroke-width="1"');
  });
  it("draws teeth as a white box with three gaps", () => {
    expect(drawn("teeth")).toContain('<rect x="24" y="38" width="16" height="6" rx="1"');
    expect(drawn("teeth")).toContain("M28 38 L28 44 M32 38 L32 44 M36 38 L36 44");
  });
});
