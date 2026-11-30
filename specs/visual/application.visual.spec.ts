import { expect, test } from "@playwright/test";

const PAGES = [
  { name: "landing", path: "/", ready: ".landing-journey" },
  { name: "tracks", path: "/learn", ready: ".track-list" },
  { name: "track-detail", path: "/learn/js", ready: ".lesson-list" },
  {
    name: "lesson-workbench",
    path: "/learn/js/wandering-skeleton",
    ready: ".arena-canvas canvas",
  },
  { name: "battle-workbench", path: "/battle", ready: ".arena-canvas canvas" },
  { name: "monster-lab", path: "/monsters", ready: ".monster-lab" },
  { name: "not-found", path: "/missing-page", ready: ".not-found-message" },
] as const;

const MOBILE_WORKBENCH_PANELS = [
  { name: "lesson-code", path: "/learn/js/wandering-skeleton", tab: "Code" },
  { name: "lesson-details", path: "/learn/js/wandering-skeleton", tab: "Details" },
  { name: "battle-code", path: "/battle", tab: "Code" },
  { name: "battle-details", path: "/battle", tab: "Details" },
] as const;

const APPEARANCE_SEED = 424_242;
const LESSON_APPEARANCE_SEED = 23;
const LAB_APPEARANCE_SEED = 403;
const VISUAL_APPEARANCE = {
  seed: 424_242,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  },
};
const GALLERY_APPEARANCES = [
  VISUAL_APPEARANCE,
  {
    ...VISUAL_APPEARANCE,
    seed: 424_243,
    recipe: {
      silhouette: "skeleton",
      paletteId: "bone",
      eyes: "hollow",
      mouth: "teeth",
      accessory: "hat",
    },
  },
  {
    ...VISUAL_APPEARANCE,
    seed: 424_244,
    recipe: {
      silhouette: "blob",
      paletteId: "ectoplasm",
      eyes: "tall",
      mouth: "grin",
      accessory: "bow",
    },
  },
  {
    ...VISUAL_APPEARANCE,
    seed: 424_245,
    recipe: {
      silhouette: "imp",
      paletteId: "ember",
      eyes: "round",
      mouth: "fangs",
      accessory: "horns",
    },
  },
] as const;
const GALLERY_NAMES = [
  "Hungry Chaser",
  "Lantern Patrol",
  "Wary Survivor",
  "Zone Builder",
  "Step Planner",
  "Bait Runner",
  "Edge Warden",
  "Tile Hunter",
  "Path Seeker",
] as const;
const GALLERY_ENTRY = {
  id: "visual-bot",
  displayName: "Lantern Warden",
  description: "Controls the center before striking.",
  ownerHandle: "ember",
  appearance: VISUAL_APPEARANCE,
  firstPublishedAt: Date.UTC(2026, 9, 31),
  revision: 3,
  rating: 1634,
  ranked: true,
  verifiedMatches: 18,
  verifiedWins: 12,
  forkedFrom: null,
};

async function seedAppearance(
  page: import("@playwright/test").Page,
  seed = APPEARANCE_SEED,
): Promise<void> {
  await page.addInitScript((seed) => {
    const randomValues = crypto.getRandomValues.bind(crypto);
    let available = true;
    crypto.getRandomValues = (array) => {
      if (!available || !(array instanceof Uint32Array) || array.length !== 1) {
        return randomValues(array);
      }
      available = false;
      array[0] = seed;
      return array;
    };
  }, seed);
}

function appearanceSeed(pageName: string): number {
  if (pageName === "lesson-workbench") {
    return LESSON_APPEARANCE_SEED;
  }
  if (pageName === "monster-lab") {
    return LAB_APPEARANCE_SEED;
  }
  return APPEARANCE_SEED;
}

async function seedTrackProgress(page: import("@playwright/test").Page): Promise<void> {
  await page.goto("/");
  await page.evaluate(
    (record) =>
      new Promise<void>((resolve, reject) => {
        const opening = indexedDB.open("jsarena", 1);
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const transaction = opening.result.transaction("records", "readwrite");
          transaction.objectStore("records").put(record, "progress");
          transaction.oncomplete = () => resolve();
          transaction.onerror = () => reject(transaction.error);
        };
      }),
    {
      schemaVersion: 3,
      completed: {
        js: ["wandering-skeleton@1:javascript", "lexical-specter@1:javascript"],
      },
    },
  );
}

for (const pageCase of PAGES) {
  test(`${pageCase.name} matches its approved composition`, async ({ page }) => {
    const seed = appearanceSeed(pageCase.name);
    await seedAppearance(page, seed);
    if (pageCase.name === "tracks" || pageCase.name === "track-detail") {
      await seedTrackProgress(page);
    }
    await page.goto(pageCase.path);
    await page.locator(pageCase.ready).waitFor();
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${pageCase.name}.png`, {
      animations: "disabled",
      maxDiffPixelRatio: 0.001,
    });
  });
}

for (const panelCase of MOBILE_WORKBENCH_PANELS) {
  test(`${panelCase.name} matches its approved composition`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile");
    const seed = panelCase.name.startsWith("lesson-") ? LESSON_APPEARANCE_SEED : APPEARANCE_SEED;
    await seedAppearance(page, seed);
    await page.goto(panelCase.path);
    await page.getByRole("tab", { name: panelCase.tab }).click();
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${panelCase.name}.png`, {
      animations: "disabled",
      maxDiffPixelRatio: 0.001,
    });
  });
}

test("gallery matches its approved composition", async ({ page }, testInfo) => {
  const entries = Array.from({ length: 9 }, (_unused, index) => ({
    ...GALLERY_ENTRY,
    id: `visual-bot-${index}`,
    displayName: GALLERY_NAMES[index],
    appearance: GALLERY_APPEARANCES[index % GALLERY_APPEARANCES.length],
  }));
  await page.route("**/api/gallery?**", (route) =>
    route.fulfill({ json: { items: entries, nextCursor: "next" } }),
  );
  await page.goto("/gallery");
  await page.locator(".gallery-entry").first().waitFor();
  if (testInfo.project.name === "mobile") {
    await expect(page.locator(".gallery-entry").first()).toHaveCSS("height", "128px");
  }
  await expect(page).toHaveScreenshot("gallery.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.001,
  });
});

test("bot detail matches its approved composition", async ({ page }) => {
  const bot = {
    ...GALLERY_ENTRY,
    language: "javascript",
    ownedByRequester: false,
    visibility: "public",
    source:
      "function decide(state) {\n  return state.enemies.length ? { type: 'wait' } : { type: 'move', direction: 'north' };\n}",
  };
  await page.route("**/api/published/visual-bot", (route) => route.fulfill({ json: bot }));
  await page.goto("/gallery/visual-bot");
  await page.locator(".bot-source-panel").waitFor();
  const identity = page.locator(".bot-identity-card");
  await expect(identity).toHaveCSS("background-position", "0% 0%, 16% 50%");
  expect(
    await identity.evaluate((element) => getComputedStyle(element, "::before").content),
  ).not.toBe("none");
  await expect(page).toHaveScreenshot("bot-detail.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.001,
  });
});

test("leaderboard matches its approved composition", async ({ page }, testInfo) => {
  const count = testInfo.project.name === "desktop" ? 10 : 0;
  const entries = Array.from({ length: count }, (_unused, index) => ({
    displayName: `Arena Warden ${index + 1}`,
    handle: `player_${index + 1}`,
    rating: 1634 - index * 21,
  }));
  const response = { entries, nextCursor: null, mine: [] };
  await page.route("**/api/leaderboard", (route) => route.fulfill({ json: response }));
  await page.goto("/leaderboard");
  await page.locator(".leaderboard-vacancy, .ranking-table").waitFor();
  await expect(page).toHaveScreenshot("leaderboard.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.001,
  });
});
