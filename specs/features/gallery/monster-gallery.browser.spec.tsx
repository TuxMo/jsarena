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

async function openLab() {
  const services = await specServices();
  await render(
    <MemoryRouter initialEntries={["/monsters"]}>
      <App services={services} />
    </MemoryRouter>,
  );
  await expect.element(page.getByRole("heading", { level: 1, name: "Monster Lab" })).toBeVisible();
  await expect.element(page.getByRole("img", { name: /Preview monster:/ })).toBeVisible();
  return services;
}

describe("Monster Lab", () => {
  it("stages the preview monster above an illuminated plinth", async () => {
    await openLab();
    const preview = document.querySelector(".lab-preview");
    const plinth = preview ? getComputedStyle(preview, "::after") : undefined;
    const portrait = document.querySelector(".lab-preview > .monster-portrait");
    expect(plinth?.content).not.toBe("none");
    expect(getComputedStyle(portrait ?? document.body).zIndex).toBe("1");
  });

  it("shows a contact sheet of 24 generated monsters", async () => {
    await openLab();
    await userEvent.click(page.getByRole("button", { name: "Contact sheet" }));
    const portraits = page.getByRole("list", { name: "Generated monsters" }).getByRole("img");
    await expect.element(portraits.nth(23)).toBeVisible();
    expect(portraits.elements()).toHaveLength(24);
  });

  it("composes the contact sheet as a dense multi-column specimen grid", async () => {
    await openLab();
    await userEvent.click(page.getByRole("button", { name: "Contact sheet" }));
    const cells = [...document.querySelectorAll(".lab-contact .gallery-grid > li")];
    const columns = new Set(cells.map((cell) => cell.getBoundingClientRect().x));
    const sheet = document.querySelector(".lab-contact .gallery-grid")?.getBoundingClientRect();
    expect(columns.size).toBeGreaterThanOrEqual(6);
    expect(sheet?.height).toBeLessThanOrEqual(600);
  });

  it("covers every silhouette and every palette", async () => {
    await openLab();
    await userEvent.click(page.getByRole("button", { name: "Contact sheet" }));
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
    await openLab();
    await userEvent.click(page.getByRole("button", { name: "Contact sheet" }));
    const faces = () =>
      [...document.querySelectorAll(".gallery-grid .monster-portrait img:last-child")].map(
        (image) => image.getAttribute("src"),
      );
    const neutral = faces();
    await userEvent.click(page.getByLabelText("Expression: Neutral", { exact: true }).element());
    await userEvent.click(page.getByRole("option", { name: "Stunned" }));
    const stunned = faces();
    expect([stunned.length, stunned.every((face, index) => face !== neutral[index])]).toEqual([
      24,
      true,
    ]);
  });

  it("reads each monster's label once, from its portrait", async () => {
    await openLab();
    await userEvent.click(page.getByRole("button", { name: "Contact sheet" }));
    const captions = [
      ...document.querySelectorAll(".gallery-grid li > span:not(.monster-portrait)"),
    ];
    expect(captions.every((caption) => caption.getAttribute("aria-hidden") === "true")).toBe(true);
  });

  it("labels each monster with its seed", async () => {
    await openLab();
    await userEvent.click(page.getByRole("button", { name: "Contact sheet" }));
    await expect.element(page.getByText(`Seed ${GallerySeeds.STANDARD.list()[0]}`)).toBeVisible();
  });

  it("explains that looks never change the rules", async () => {
    await openLab();
    await expect
      .element(
        page.getByText(
          "Every monster uses the same rules: same health, same reach, same moves. Looks are only a costume.",
        ),
      )
      .toBeVisible();
  });

  it("offers every stable appearance choice beside a live preview", async () => {
    await openLab();
    await expect.element(page.getByRole("img", { name: /Preview monster:/ })).toBeVisible();
    expect(
      ["Silhouette", "Palette", "Eyes", "Mouth", "Accessory"].every((name) =>
        page.getByRole("group", { name }).query(),
      ),
    ).toBe(true);
  });

  it("keeps compatibility guidance directly beneath the preview stage", async () => {
    await openLab();
    const preview = document.querySelector(".lab-preview")?.getBoundingClientRect();
    const compatibility = document.querySelector(".lab-compatible")?.getBoundingClientRect();
    expect(compatibility?.top ?? 0).toBeGreaterThan(preview?.bottom ?? Number.MAX_VALUE);
    expect(Math.abs((compatibility?.right ?? 0) - (preview?.right ?? 1))).toBeLessThan(2);
  });

  it("keeps choices compatible when the silhouette changes", async () => {
    await openLab();
    await userEvent.click(page.getByRole("radio", { name: "Silhouette: ghost" }));
    await userEvent.click(page.getByRole("radio", { name: "Silhouette: skeleton" }));
    await expect.element(page.getByRole("radio", { name: "Eyes: hollow" })).toBeChecked();
    await expect.element(page.getByRole("radio", { name: "Mouth: teeth" })).toBeChecked();
    await userEvent.click(page.getByRole("radio", { name: "Eyes: round" }));
    await userEvent.click(page.getByRole("radio", { name: "Mouth: grin" }));
    await userEvent.click(page.getByRole("radio", { name: "Accessory: hat" }));
    await expect
      .element(
        page.getByRole("img", { name: /Preview monster:.*round eyes.*grinning mouth.*witch hat/ }),
      )
      .toBeVisible();
  });

  it("rerolls visibly and can return to the previous seed", async () => {
    await openLab();
    const seed = page.getByText(/Seed \d+/).query()?.textContent ?? "missing seed";
    await userEvent.click(page.getByRole("button", { name: "Previous seed" }));
    await expect.element(page.getByText(seed)).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Reroll" }));
    expect(page.getByText(seed).query()).toBeNull();
    await userEvent.click(page.getByRole("button", { name: "Previous seed" }));
    await expect.element(page.getByText(seed)).toBeVisible();
  });

  it("saves the preview as the player's stable appearance", async () => {
    const services = await openLab();
    await userEvent.click(page.getByRole("radio", { name: "Palette: ember" }));
    await userEvent.click(page.getByRole("button", { name: "Save appearance" }));
    expect((await services.profile.appearance()).recipe.paletteId).toBe("ember");
  });

  it("previews expressions, poses, and arena backdrops", async () => {
    await openLab();
    expect(document.querySelector(".lab-seed .lab-backdrops")).not.toBeNull();
    await userEvent.click(page.getByRole("radio", { name: "Expression: joyful" }));
    await userEvent.click(page.getByRole("radio", { name: "Pose: victory" }));
    await userEvent.click(page.getByRole("radio", { name: "Preview backdrop: Battle" }));
    await expect
      .element(page.getByLabelText("Monster preview"))
      .toHaveAttribute("data-backdrop", "battle");
    await expect
      .element(page.getByLabelText("Monster preview"))
      .toHaveAttribute("data-pose", "victory");
  });

  it("discards unsaved appearance changes", async () => {
    await openLab();
    const initial = page
      .getByRole("group", { name: "Palette" })
      .getByRole("radio")
      .elements()
      .find((choice) => (choice as HTMLInputElement).checked)
      ?.getAttribute("aria-label");
    const changed = initial === "Palette: ember" ? "Palette: bone" : "Palette: ember";
    await userEvent.click(page.getByRole("radio", { name: changed }));
    await userEvent.click(page.getByRole("button", { name: "Cancel" }));
    await expect.element(page.getByRole("radio", { name: initial ?? "missing" })).toBeChecked();
  });
});
