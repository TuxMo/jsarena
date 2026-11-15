import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { App } from "@src/app/app";
import { GallerySeeds } from "@src/features/gallery/gallery-seeds";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

async function openGallery() {
  await render(
    <MemoryRouter initialEntries={["/monsters"]}>
      <App services={await specServices()} />
    </MemoryRouter>,
  );
  await expect
    .element(page.getByRole("heading", { level: 1, name: "Monster gallery" }))
    .toBeVisible();
}

describe("MonsterGallery", () => {
  it("shows a contact sheet of 24 generated monsters", async () => {
    await openGallery();
    const portraits = page.getByRole("list", { name: "Generated monsters" }).getByRole("img");
    await expect.element(portraits.nth(23)).toBeVisible();
    expect(portraits.elements()).toHaveLength(24);
  });

  it("covers every silhouette and every palette", async () => {
    await openGallery();
    const labels = page
      .getByRole("list", { name: "Generated monsters" })
      .getByRole("img")
      .elements()
      .map((image) => image.getAttribute("aria-label") ?? "");
    const silhouettes = ["skeleton", "ghost", "blob", "imp"].filter((name) =>
      labels.some((label) => label.includes(name)),
    );
    const palettes = [
      "bone-white",
      "ectoplasm-green",
      "pumpkin-orange",
      "moonlight-blue",
      "bog-green",
      "ember-red",
    ].filter((name) => labels.some((label) => label.includes(name)));
    expect([silhouettes.length, palettes.length]).toEqual([4, 6]);
  });

  it("redraws every monster's face with the chosen expression", async () => {
    await openGallery();
    const faces = () =>
      [...document.querySelectorAll(".gallery-grid .monster-portrait img:last-child")].map(
        (image) => image.getAttribute("src"),
      );
    const neutral = faces();
    await userEvent.selectOptions(page.getByRole("combobox", { name: "Expression" }), "stunned");
    const stunned = faces();
    expect([stunned.length, stunned.every((face, index) => face !== neutral[index])]).toEqual([
      24,
      true,
    ]);
  });

  it("reads each monster's label once, from its portrait", async () => {
    await openGallery();
    const captions = [
      ...document.querySelectorAll(".gallery-grid li > span:not(.monster-portrait)"),
    ];
    expect(captions.every((caption) => caption.getAttribute("aria-hidden") === "true")).toBe(true);
  });

  it("labels each monster with its seed", async () => {
    await openGallery();
    await expect.element(page.getByText(`Seed ${GallerySeeds.STANDARD.list()[0]}`)).toBeVisible();
  });

  it("explains that looks never change the rules", async () => {
    await openGallery();
    await expect
      .element(
        page.getByText(
          "Every monster uses the same rules: same health, same reach, same moves. Looks are only a costume.",
        ),
      )
      .toBeVisible();
  });
});
