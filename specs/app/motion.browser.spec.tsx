import { render, unmountAll } from "@specs/helpers/ui/render";
import { useReducedMotion } from "@src/app/motion";
import type { MotionPreference } from "@src/core/storage/settings";
import { afterEach, describe, expect, it } from "vitest";

afterEach(unmountAll);

function Probe({ preference }: { readonly preference: MotionPreference }) {
  return <output>{String(useReducedMotion(preference))}</output>;
}

async function reducedFor(preference: MotionPreference): Promise<string | null | undefined> {
  const { container } = await render(<Probe preference={preference} />);
  return container.querySelector("output")?.textContent;
}

describe("useReducedMotion", () => {
  it("reduces motion when the player asks for it", async () => {
    expect(await reducedFor("reduced")).toBe("true");
  });

  it("animates when the player asks for full motion", async () => {
    expect(await reducedFor("full")).toBe("false");
  });

  it("follows the operating system setting by default", async () => {
    expect(await reducedFor("system")).toBe(
      String(window.matchMedia("(prefers-reduced-motion: reduce)").matches),
    );
  });
});
