import { render, unmountAll } from "@specs/helpers/ui/render";
import { MonsterPortrait } from "@src/core/ui/monster-portrait";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("MonsterPortrait", () => {
  it("shows the generated monster with a description of its look", async () => {
    await render(
      <MonsterPortrait
        appearance={{
          seed: 11,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        }}
        name="Your monster"
      />,
    );
    await expect
      .element(page.getByRole("img", { name: /Your monster: a .+ with .+ eyes/ }))
      .toBeVisible();
  });

  it("layers a face over the body", async () => {
    const { container } = await render(
      <MonsterPortrait
        appearance={{
          seed: 11,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        }}
        name="Your monster"
      />,
    );
    expect(container.querySelectorAll("img")).toHaveLength(2);
  });

  it("changes the face for a different expression", async () => {
    const { container, rerender } = await render(
      <MonsterPortrait
        appearance={{
          seed: 11,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        }}
        name="Mine"
      />,
    );
    const neutral = container.querySelectorAll("img")[1]?.getAttribute("src");
    await rerender(
      <MonsterPortrait
        appearance={{
          seed: 11,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        }}
        name="Mine"
        expression="joyful"
      />,
    );
    expect(container.querySelectorAll("img")[1]?.getAttribute("src")).not.toBe(neutral);
  });

  it("labels a fallback appearance from an unknown generator", async () => {
    await render(
      <MonsterPortrait
        appearance={{
          seed: 11,
          generatorVersion: 99,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        }}
        name="Old monster"
      />,
    );
    await expect.element(page.getByRole("img", { name: /stand-in look/ })).toBeVisible();
  });
});
