import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { EvidenceReport } from "../../scripts/parity/evidence-report.ts";
import { ImageComparison } from "../../scripts/parity/image-comparison.ts";

const LESSON_APPEARANCE_SEED = 23;
const LAB_APPEARANCE_SEED = 403;

const APPEARANCE = {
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
  APPEARANCE,
  {
    ...APPEARANCE,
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
    ...APPEARANCE,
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
    ...APPEARANCE,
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
  id: "parity-bot",
  displayName: "Lantern Warden",
  description: "Controls the center before striking.",
  ownerHandle: "ember",
  appearance: APPEARANCE,
  firstPublishedAt: Date.UTC(2026, 9, 31),
  revision: 3,
  rating: 1634,
  ranked: true,
  verifiedMatches: 18,
  verifiedWins: 12,
  forkedFrom: null,
};
const PAGES = [
  { name: "landing", path: "/", ready: ".landing-journey", reference: "landing" },
  { name: "learn-tracks", path: "/learn", ready: ".track-list", reference: "learn-tracks" },
  { name: "track-detail", path: "/learn/js", ready: ".lesson-list", reference: "track-detail" },
  {
    name: "lesson-workbench",
    path: "/learn/js/wandering-skeleton",
    ready: ".arena-canvas canvas",
    reference: "lesson-workbench",
  },
  {
    name: "battle-workbench",
    path: "/battle",
    ready: ".arena-canvas canvas",
    reference: "battle-workbench",
  },
  { name: "monster-lab", path: "/monsters", ready: ".monster-lab", reference: "monster-lab" },
  {
    name: "published-gallery",
    path: "/gallery",
    ready: ".gallery-entry",
    reference: "published-gallery",
  },
  {
    name: "bot-detail",
    path: "/gallery/parity-bot",
    ready: ".bot-source-panel",
    reference: "bot-detail",
  },
  { name: "leaderboard", path: "/leaderboard", ready: ".leaderboard", reference: "leaderboard" },
] as const;
const VIEWPORTS = [
  { name: "desktop", width: 1672, height: 941 },
  { name: "tablet", width: 1024, height: 768 },
  { name: "mobile", width: 390, height: 844 },
] as const;

for (const pageCase of PAGES) {
  for (const viewport of VIEWPORTS) {
    test(`${pageCase.name} ${viewport.name} produces parity evidence`, async ({ browser }) => {
      const dimensions = desktopDimensions(pageCase.name, viewport);
      const page = await browser.newPage({ viewport: dimensions, deviceScaleFactor: 1 });
      if (pageCase.name === "lesson-workbench" || pageCase.name === "monster-lab") {
        const seed = pageCase.name === "monster-lab" ? LAB_APPEARANCE_SEED : LESSON_APPEARANCE_SEED;
        await seedAppearance(page, seed);
      }
      const emptyLeaderboard = pageCase.name === "leaderboard" && viewport.name !== "desktop";
      await seedRoutes(page, emptyLeaderboard);
      if (pageCase.name === "learn-tracks" || pageCase.name === "track-detail") {
        await seedTrackProgress(page);
      }
      await page.goto(pageCase.path);
      await page.locator(pageCase.ready).first().waitFor();
      await page.waitForLoadState("networkidle");
      if (pageCase.name === "track-detail" && viewport.name === "desktop") {
        const frame = await page.locator(".course-header").boundingBox();
        expect(frame?.x).toBeGreaterThanOrEqual(30);
        expect(frame?.y).toBeGreaterThanOrEqual(220);
        expect(frame?.y).toBeLessThanOrEqual(230);
      }
      if (pageCase.name === "learn-tracks" && viewport.name === "mobile") {
        const heading = await page.locator(".track-selector-header").boundingBox();
        const resume = await page.locator(".continue-learning").boundingBox();
        expect(heading?.y).toBeLessThanOrEqual(65);
        expect(resume?.height).toBeLessThanOrEqual(220);
      }
      if (pageCase.name === "track-detail" && viewport.name === "mobile") {
        const heading = await page.locator(".track-title-rail").boundingBox();
        const summary = await page.locator(".course-header").boundingBox();
        const timeline = await page.locator(".lesson-list > ol").boundingBox();
        expect(heading?.y).toBeLessThanOrEqual(65);
        expect(summary?.height).toBeLessThanOrEqual(220);
        expect(timeline?.y).toBeLessThanOrEqual(400);
      }
      if (pageCase.name === "monster-lab" && viewport.name === "mobile") {
        const heading = await page.locator(".monster-lab > h1").boundingBox();
        const preview = await page.locator(".lab-preview").boundingBox();
        const traits = await page.locator(".lab-traits").boundingBox();
        expect(heading?.y).toBeLessThanOrEqual(65);
        expect(preview?.height).toBeLessThanOrEqual(190);
        expect(traits?.y).toBeLessThanOrEqual(420);
      }
      if (pageCase.name === "published-gallery" && viewport.name === "mobile") {
        const heading = await page.locator(".gallery-heading").boundingBox();
        const controls = await page.locator(".gallery-controls").boundingBox();
        const firstEntry = await page.locator(".gallery-entry").first().boundingBox();
        expect(heading?.y).toBeLessThanOrEqual(85);
        expect(controls?.height).toBeLessThanOrEqual(105);
        expect(firstEntry?.y).toBeLessThanOrEqual(310);
      }
      if (pageCase.name === "bot-detail" && viewport.name === "mobile") {
        const heading = await page.locator(".bot-title-rail").boundingBox();
        const identity = await page.locator(".bot-identity-card").boundingBox();
        expect(heading?.y).toBeLessThanOrEqual(85);
        expect(identity?.height).toBeLessThanOrEqual(300);
      }
      const fontsReady = await page.evaluate(async () => Boolean(await document.fonts.ready));
      const folder = join("artifacts/parity", pageCase.name, viewport.name, "signed-out");
      const capture = test.info().outputPath(`${pageCase.name}-${viewport.name}.png`);
      await page.screenshot({ path: capture, animations: "disabled" });
      const reference = join("docs/design/references", viewport.name, `${pageCase.reference}.png`);
      const pixels = await new ImageComparison(reference, capture).write(folder);
      const overflow = await page.evaluate(() => ({
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
      }));
      const regions = await page.evaluate(() => ({
        header: document.querySelector("header")?.getBoundingClientRect().toJSON(),
        main: document.querySelector("main")?.getBoundingClientRect().toJSON(),
      }));
      new EvidenceReport({
        reference,
        actual: join(folder, "actual.png"),
        overlay: join(folder, "overlay.png"),
        difference: join(folder, "diff.png"),
        sideBySide: join(folder, "side-by-side.png"),
        viewport: dimensions,
        referenceDimensions: dimensions,
        actualDimensions: dimensions,
        fixture: "signed-out",
        deviceScale: 1,
        browserVersion: browser.version(),
        commit: process.env.PARITY_COMMIT ?? "unknown",
        fontsReady,
        overflow,
        regions,
        colorDifference: "absolute-srgb-channel",
        pixels,
        captureTimeSource: "playwright-test",
        approval: "pending-owner-review",
      }).write(folder);
      await page.close();
    });
  }
}

async function seedAppearance(page: import("@playwright/test").Page, seed: number): Promise<void> {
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

function desktopDimensions(
  pageName: string,
  viewport: (typeof VIEWPORTS)[number],
): { width: number; height: number } {
  if (viewport.name !== "desktop") {
    return { width: viewport.width, height: viewport.height };
  }
  if (pageName === "track-detail") {
    return { width: 1602, height: 982 };
  }
  if (pageName === "monster-lab") {
    return { width: 1602, height: 981 };
  }
  return { width: viewport.width, height: viewport.height };
}

async function seedRoutes(
  page: import("@playwright/test").Page,
  emptyLeaderboard: boolean,
): Promise<void> {
  const entries = Array.from({ length: 9 }, (_unused, index) => ({
    ...GALLERY_ENTRY,
    id: `parity-bot-${index}`,
    displayName: GALLERY_NAMES[index],
    appearance: GALLERY_APPEARANCES[index % GALLERY_APPEARANCES.length],
  }));
  await page.route("**/api/gallery?**", (route) =>
    route.fulfill({ json: { items: entries, nextCursor: null } }),
  );
  await page.route("**/api/published/parity-bot", (route) => route.fulfill({ json: botDetail() }));
  await page.route("**/api/leaderboard", (route) =>
    route.fulfill({ json: leaderboard(emptyLeaderboard) }),
  );
}

function botDetail(): object {
  return {
    ...GALLERY_ENTRY,
    language: "javascript",
    ownedByRequester: false,
    visibility: "public",
    source: "function decide() { return { type: 'wait' }; }",
  };
}

function leaderboard(empty: boolean): object {
  if (empty) {
    return { entries: [], nextCursor: null, mine: [] };
  }
  const entries = Array.from({ length: 8 }, (_unused, index) => ({
    displayName: `Arena Warden ${index + 1}`,
    handle: `player_${index + 1}`,
    rating: 1634 - index * 21,
  }));
  return { entries, nextCursor: null, mine: [] };
}
