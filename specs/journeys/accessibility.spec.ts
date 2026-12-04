import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import {
  claimHandle,
  openPlayer,
  type Player,
  publishCurrentDraft,
  savedRecords,
  signInAt,
  typeAtEnd,
} from "./harness/play";
import { SIGN_IN_BUTTON, uniqueName } from "./harness/players";

const STANDARDS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const RUN = { timeout: 30_000 };

async function scan(page: Page, where: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(STANDARDS).analyze();
  const findings = violations.map(
    ({ id, impact, help, nodes }) =>
      `${where}: ${id} (${impact}) ${help}: ${nodes.map((node) => node.target.join(" ")).join(" | ")}`,
  );
  expect(findings).toEqual([]);
}

const MAX_STOPS = 80;

async function weakFocusStops(page: Page): Promise<string[]> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const weak: string[] = [];
  for (let stop = 0; stop < MAX_STOPS; stop += 1) {
    await page.keyboard.press("Tab");
    const finding = await page.evaluate(focusFinding);
    if (finding === "end") {
      break;
    }
    if (finding !== "") {
      weak.push(finding);
    }
  }
  return weak;
}

function focusFinding(): string {
  type Colour = readonly [number, number, number];
  const parse = (colour: string): readonly [number, number, number, number] => {
    const [red = 0, green = 0, blue = 0, alpha = 1] = (colour.match(/[\d.]+/g) ?? []).map(Number);
    return [red, green, blue, alpha];
  };
  const light = ([red, green, blue]: Colour) => {
    const [r = 0, g = 0, b = 0] = [red, green, blue].map((value) => {
      const unit = value / 255;
      return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const over = (below: Colour, colour: string): Colour => {
    const [red, green, blue, alpha] = parse(colour);
    const mix = (top: number, bottom: number) => top * alpha + bottom * (1 - alpha);
    return [mix(red, below[0]), mix(green, below[1]), mix(blue, below[2])];
  };
  const backdrop = (element: Element | null): Colour =>
    element
      ? over(backdrop(element.parentElement), getComputedStyle(element).backgroundColor)
      : [18, 14, 28];
  const focused = document.activeElement;
  if (!focused || focused === document.body) {
    return "end";
  }
  const ringOwner = focused.closest(".code-editor") ?? focused;
  const style = getComputedStyle(ringOwner);
  const ring = light(over([0, 0, 0], style.outlineColor));
  const behind = light(backdrop(ringOwner.parentElement));
  const ratio = (Math.max(ring, behind) + 0.05) / (Math.min(ring, behind) + 0.05);
  const visible = style.outlineStyle === "solid" && Number.parseFloat(style.outlineWidth) >= 2;
  const label = focused.getAttribute("aria-label") ?? focused.textContent?.trim().slice(0, 30);
  return visible && ratio >= 3 ? "" : `${focused.tagName} "${label}" ratio ${ratio.toFixed(2)}`;
}

async function runLesson(page: Page, track: string, lesson: string) {
  await page.goto(`/learn/${track}/${lesson}`);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.locator(".fixture-results").waitFor({ state: "attached", ...RUN });
}

async function keepSavesLocal(player: Player) {
  const lesson = "/learn/algo/blind-hunter";
  await player.page.goto(lesson);
  await typeAtEnd(player.page, "// kept in this browser");
  await expect.poll(() => savedRecords(player.page)).toContain("// kept in this browser");
  await signInAt(player, lesson);
  await player.page.getByRole("button", { name: "Keep it in this browser only" }).click();
}
test.describe("automated accessibility scan", () => {
  test("the scan itself fails on a page with only a minor problem", async ({ page }) => {
    await page.setContent(
      '<!doctype html><html lang="en"><head><title>Flawed</title></head><body><main><h1></h1><p>text</p></main></body></html>',
    );
    await expect(scan(page, "flawed page")).rejects.toThrow(/empty-heading/);
  });

  test("the landing page", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await scan(page, "landing");
  });

  test("the lesson list", async ({ page }) => {
    await page.goto("/learn");
    await expect(page.getByRole("heading", { level: 1, name: "Haunted Runtime" })).toBeVisible();
    await scan(page, "lesson list");
  });

  test("a lesson before it is run", async ({ page }) => {
    await page.goto("/learn/js/wandering-skeleton");
    await expect(page.getByRole("textbox", { name: "Strategy code" })).toBeVisible();
    await scan(page, "lesson before run");
  });

  test("a lesson after a run, with the arena, results, and turn log", async ({ page }) => {
    await runLesson(page, "js", "wandering-skeleton");
    await scan(page, "lesson after run");
  });

  test("a lesson whose strategy ran out of time, with the error panel", async ({ page }) => {
    await runLesson(page, "algo", "endless-patrol");
    await expect(page.getByRole("alert")).toBeVisible();
    await scan(page, "lesson with error panel");
  });

  test("a lesson with hints shown and the replace-code question open", async ({ page }) => {
    await page.goto("/learn/js/wandering-skeleton");
    await page.getByRole("button", { name: "Hints", exact: true }).click();
    await page.getByRole("button", { name: "Show a hint" }).click();
    await page.getByRole("button", { name: "Show a hint" }).click();
    await page.getByRole("button", { name: "Show a hint" }).click();
    await page.getByRole("button", { name: "Reveal the solution" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await scan(page, "lesson with dialog");
  });

  test("the Player API panel when it is open", async ({ page }) => {
    await page.goto("/learn/js/wandering-skeleton");
    await page.getByRole("button", { name: "Player API" }).click();
    await expect(page.getByRole("heading", { name: "What decide receives" })).toBeVisible();
    await scan(page, "player api panel");
  });

  test("the Monster Pit before a match", async ({ page }) => {
    await page.goto("/battle");
    await expect(page.getByRole("heading", { level: 1, name: "Monster Pit" })).toBeVisible();
    await scan(page, "battle before match");
  });

  test("the Monster Pit with the appearance options open", async ({ page }) => {
    await page.goto("/battle");
    await page.getByRole("button", { name: "Change look" }).click();
    await expect(page.getByRole("dialog", { name: "Your monster" })).toBeVisible();
    await scan(page, "battle appearance dialog");
  });

  test("the Monster Pit after a match, with the result and replay", async ({ page }) => {
    await page.goto("/battle");
    await page.getByRole("button", { name: "Run match" }).click();
    await expect(page.getByRole("heading", { name: "Result" })).toBeVisible(RUN);
    await scan(page, "battle after match");
  });

  test("the Monster Lab", async ({ page }) => {
    await page.goto("/monsters");
    await expect(page.getByRole("heading", { level: 1, name: "Monster Lab" })).toBeVisible();
    await scan(page, "monster lab");
  });

  test("a page that does not exist", async ({ page }) => {
    await page.goto("/nowhere");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await scan(page, "not found");
  });

  test.describe("account and online pages", () => {
    test("the sign-in prompts for publishing and for ranked play", async ({ page }) => {
      await page.goto("/battle");
      await page.getByRole("button", { name: "Ranked", exact: true }).click();
      await expect(page.getByText("Sign in to publish your monster.")).toBeVisible();
      await expect(page.getByRole("button", { name: SIGN_IN_BUTTON }).first()).toBeVisible();
      await expect(page.getByText("Sign in to play ranked battles.")).toBeVisible();
      await scan(page, "ranked online actions");
    });

    test("the account controls and delete question", async ({ browser }) => {
      const player = await openPlayer(browser);
      await signInAt(player, "/battle");
      await expect(player.page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(player.page.getByText("No handle yet")).toBeVisible();
      await scan(player.page, "signed in without handle");
      await player.page.getByRole("button", { name: "Delete my account" }).click();
      await expect(player.page.getByRole("button", { name: "Keep my account" })).toBeVisible();
      await scan(player.page, "delete account question");
      await player.page.context().close();
    });

    test("the handle dialog with a validation error", async ({ browser }) => {
      const player = await openPlayer(browser);
      await signInAt(player, "/battle");
      await player.page.getByRole("button", { name: "Ranked", exact: true }).click();
      await player.page.getByRole("button", { name: "Publish monster" }).click();
      const dialog = player.page.getByRole("dialog", { name: "Choose your handle" });
      await scan(player.page, "handle dialog");
      await dialog.getByLabel("Handle", { exact: true }).fill("A!");
      await dialog.getByRole("button", { name: "Save handle" }).click();
      await expect(dialog.getByRole("alert")).toBeVisible();
      await scan(player.page, "handle dialog with error");
      await player.page.context().close();
    });

    test("the import offer and the sync status states", async ({ browser }) => {
      const player = await openPlayer(browser);
      await player.page.goto("/learn/algo/blind-hunter");
      await typeAtEnd(player.page, "// kept for the offer");
      await expect.poll(() => savedRecords(player.page)).toContain("// kept for the offer");
      await signInAt(player, "/learn/algo/blind-hunter");
      await expect(player.page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(player.page.getByText("Bring this browser's saves online?")).toBeVisible();
      await scan(player.page, "import offer");
      await player.page.getByRole("button", { name: "Import my progress" }).click();
      await expect(player.page.getByRole("status").getByText("Synced")).toBeVisible(RUN);
      await scan(player.page, "sync status synced");
      await player.page.context().setOffline(true);
      await typeAtEnd(player.page, "// while offline");
      await expect(player.page.getByRole("status").getByText("Offline")).toBeVisible(RUN);
      await scan(player.page, "sync status offline");
      await player.page.context().close();
    });

    test("the sync status when the server refuses an upload", async ({ browser }) => {
      const player = await openPlayer(browser);
      await keepSavesLocal(player);
      await player.page.route("**/api/versions/**", (route) =>
        route.fulfill({ status: 500, body: "{}" }),
      );
      await typeAtEnd(player.page, "// refused");
      await expect(player.page.getByRole("status").getByText("Sync failed")).toBeVisible(RUN);
      await scan(player.page, "sync status failed");
      await player.page.context().close();
    });

    test("the sync status while an upload is in progress", async ({ browser }) => {
      const player = await openPlayer(browser);
      await keepSavesLocal(player);
      let release: () => void = () => undefined;
      const held = new Promise<void>((resolve) => {
        release = resolve;
      });
      await player.page.route("**/api/versions/**", async (route) => {
        await held;
        await route.continue();
      });
      await typeAtEnd(player.page, "// in progress");
      await expect(player.page.getByRole("status").getByText("Syncing")).toBeVisible(RUN);
      await scan(player.page, "sync status syncing");
      release();
      await player.page.context().close();
    });

    test("the gallery with its empty and error states", async ({ page }) => {
      await page.route("**/api/gallery?**", (route) =>
        route.fulfill({ json: { items: [], nextCursor: null } }),
      );
      await page.goto("/gallery");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await scan(page, "empty gallery");
      await page.unroute("**/api/gallery?**");
      await page.route("**/api/gallery?**", (route) => route.fulfill({ status: 500, body: "{}" }));
      await page.goto("/gallery");
      await expect(page.getByRole("button", { name: /retry|try again/i })).toBeVisible(RUN);
      await scan(page, "gallery error");
    });

    test("the leaderboard empty, error, and signed-in states", async ({ page }) => {
      await page.route("**/api/leaderboard", (route) =>
        route.fulfill({ json: { entries: [], nextCursor: null, mine: [] } }),
      );
      await page.goto("/leaderboard");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await scan(page, "empty leaderboard");
      await page.unroute("**/api/leaderboard");
      await page.route("**/api/leaderboard", (route) => route.fulfill({ status: 500, body: "{}" }));
      await page.goto("/leaderboard");
      await expect(page.getByRole("button", { name: /retry|try again/i })).toBeVisible(RUN);
      await scan(page, "leaderboard error");
    });

    test("publishing, the gallery, the bot page, the leaderboard, and the ranked result", async ({
      browser,
    }) => {
      const rival = await openPlayer(browser);
      const rivalName = uniqueName("Rival");
      await signInAt(rival, "/battle");
      await typeAtEnd(rival.page, `// ${rivalName}`);
      await publishCurrentDraft(rival, rivalName);
      const player = await openPlayer(browser);
      const name = uniqueName("Own");
      await signInAt(player, "/battle");
      await typeAtEnd(player.page, `// ${name}`);
      await player.page.getByRole("button", { name: "Ranked", exact: true }).click();
      await player.page.getByRole("button", { name: "Publish monster" }).click();
      await player.page.getByRole("dialog", { name: "Choose your handle" }).waitFor();
      await claimHandle(player);
      const publishing = player.page.getByRole("dialog", { name: "Publish monster" });
      await expect(publishing.getByText(/Anyone can read the code/)).toBeVisible();
      await scan(player.page, "publish dialog with warning");
      await publishing.getByLabel("Monster name").fill(name);
      await publishing.getByRole("button", { name: "Publish", exact: true }).click();
      await expect(publishing.getByText(/Your monster is now in the gallery/)).toBeVisible();
      await scan(player.page, "publish result");
      const botLink = await publishing
        .getByRole("link", { name: "View your published monster" })
        .getAttribute("href");
      await player.page.goto("/gallery");
      await expect(player.page.getByRole("link", { name: `View ${name}` })).toBeVisible();
      await scan(player.page, "gallery with monsters");
      await player.page.goto(botLink ?? "/gallery");
      await expect(player.page.getByRole("heading", { name })).toBeVisible();
      await scan(player.page, "own bot page");
      await player.page.goto("/leaderboard");
      await expect(
        player.page.getByRole("heading", {
          name: "Verified rankings will appear when authoritative matches are available.",
        }),
      ).toBeVisible(RUN);
      await scan(player.page, "leaderboard before verification");
      await player.page.goto("/battle");
      const tab = player.page.getByRole("button", { name: "Ranked", exact: true });
      await expect(async () => {
        await tab.click();
        await expect(tab).toHaveAttribute("aria-pressed", "true", { timeout: 1_000 });
      }).toPass();
      await scan(player.page, "ranked tab");
      const opponents = player.page.locator("summary[aria-label^='Opponent:']");
      await opponents.click();
      await player.page.getByRole("option", { name: rivalName }).click();
      await player.page.getByRole("button", { name: "Start challenge" }).click();
      await expect(player.page.getByText(/Submitted\./)).toBeVisible({ timeout: 60_000 });
      await scan(player.page, "ranked result");
      await player.page.context().close();
      await rival.page.context().close();
    });

    test("the bot page of a bot that does not exist", async ({ page }) => {
      await page.goto("/gallery/nothing-here");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible(RUN);
      await scan(page, "missing bot page");
    });
  });

  test.describe("keyboard operation of the online controls", () => {
    test("every control on the new pages shows a focus ring of at least 3:1 contrast", async ({
      browser,
    }) => {
      const player = await openPlayer(browser);
      const name = uniqueName("Keys");
      await signInAt(player, "/battle");
      await typeAtEnd(player.page, `// ${name}`);
      await publishCurrentDraft(player, name);
      const link = await player.page
        .getByRole("link", { name: "View your published monster" })
        .getAttribute("href");
      for (const path of ["/gallery", link ?? "/gallery", "/leaderboard", "/battle"]) {
        await player.page.goto(path);
        await expect(player.page.getByRole("heading", { level: 1 })).toBeVisible(RUN);
        expect(await weakFocusStops(player.page), path).toEqual([]);
      }
      await player.page.getByRole("button", { name: "Ranked", exact: true }).click();
      expect(await weakFocusStops(player.page), "ranked tab").toEqual([]);
      await player.page.context().close();
    });

    test("the handle dialog and the sign-in prompt can be operated with the keyboard alone", async ({
      browser,
    }) => {
      const player = await openPlayer(browser);
      await player.page.goto("/battle");
      await player.page.getByRole("button", { name: "Ranked", exact: true }).click();
      await expect(player.page.getByText("Sign in to publish your monster.")).toBeVisible();
      expect(await weakFocusStops(player.page), "signed out").toEqual([]);
      await signInAt(player, "/battle");
      await player.page.getByRole("button", { name: "Ranked", exact: true }).click();
      await player.page.getByRole("button", { name: "Choose your handle" }).focus();
      await player.page.keyboard.press("Enter");
      const dialog = player.page.getByRole("dialog", { name: "Choose your handle" });
      await expect(dialog.getByLabel("Handle", { exact: true })).toBeFocused();
      await player.page.keyboard.type(player.handle);
      await player.page.keyboard.press("Enter");
      await expect(player.page.getByText(`Handle: ${player.handle}`)).toBeVisible(RUN);
      await player.page.context().close();
    });
  });

  test.describe("on a phone-sized screen", () => {
    test.use({ viewport: { width: 375, height: 800 } });

    test("a lesson after a run, with the lesson list open", async ({ page }) => {
      await runLesson(page, "js", "wandering-skeleton");
      await expect(page.getByRole("region", { name: "Lesson arena" })).toBeVisible();
      await scan(page, "narrow lesson");
      await page.getByRole("button", { name: "Lessons", exact: true }).click();
      await expect(page.getByRole("navigation", { name: "Lessons" })).toBeVisible();
      await scan(page, "narrow lesson list");
    });

    test("the Monster Pit with the opponent choices visible", async ({ page }) => {
      await page.goto("/battle");
      await expect(page.getByRole("group", { name: "Opponent" })).toBeVisible();
      await scan(page, "narrow opponent list");
    });
  });
});
