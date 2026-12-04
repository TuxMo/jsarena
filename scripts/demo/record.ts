import { chromium, type Page } from "@playwright/test";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:4173";

const BEAT = 800;
const PAUSE = 1_800;
const READ = 3_000;
const BREATHE = 5_000;

async function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function segment(label: string, fn: () => Promise<void>): Promise<void> {
  process.stdout.write(`\n▶  ${label}\n`);
  await fn();
  process.stdout.write(`   done\n`);
}

// ── Overlay ───────────────────────────────────────────────────────────────────
// Warm parchment card, bottom-right corner.
// Distinct from the app (dark plum/night) — clearly an annotation, not UI.

const OVERLAY_INSTALL = `
(function () {
  if (document.getElementById('_demo_overlay')) return;

  const card = document.createElement('div');
  card.id = '_demo_overlay';
  Object.assign(card.style, {
    position:      'fixed',
    bottom:        '52px',
    left:          '50%',
    transform:     'translateX(-50%)',
    zIndex:        '2147483647',
    width:         '460px',
    background:    'rgba(253, 248, 237, 0.82)',
    backdropFilter: 'blur(8px)',
    border:        '1px solid rgba(220, 201, 122, 0.7)',
    borderRadius:  '12px',
    boxShadow:     '0 8px 32px rgba(0,0,0,0.38), 0 2px 8px rgba(0,0,0,0.20)',
    padding:       '14px 20px 13px',
    boxSizing:     'border-box',
    pointerEvents: 'none',
  });

  const header = document.createElement('div');
  Object.assign(header.style, {
    display:      'flex',
    alignItems:   'center',
    gap:          '7px',
    marginBottom: '8px',
  });

  const dot = document.createElement('span');
  dot.id = '_demo_dot';
  Object.assign(dot.style, {
    display:      'inline-block',
    width:        '7px',
    height:       '7px',
    borderRadius: '50%',
    background:   '#c8a84b',
    flexShrink:   '0',
    transition:   'background 0.35s',
  });

  const label = document.createElement('span');
  label.textContent = 'narrator';
  Object.assign(label.style, {
    fontSize:      '10px',
    fontFamily:    'system-ui, sans-serif',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color:         '#a07840',
    lineHeight:    '1',
  });

  header.appendChild(dot);
  header.appendChild(label);

  const text = document.createElement('p');
  text.id = '_demo_text';
  Object.assign(text.style, {
    margin:     '0',
    fontSize:   '15px',
    lineHeight: '1.55',
    color:      '#2e200a',
    fontFamily: 'Georgia, "Times New Roman", serif',
  });

  card.appendChild(header);
  card.appendChild(text);
  document.body.appendChild(card);
})();
`;

async function caption(
  page: Page,
  line: string,
  state: "idle" | "running" | "done" = "idle",
): Promise<void> {
  const colors: Record<typeof state, string> = {
    idle: "#c8a84b",
    running: "#d97c2a",
    done: "#4a9e6e",
  };
  await page.evaluate(
    ([msg, color]) => {
      const el = document.getElementById("_demo_text");
      const dot = document.getElementById("_demo_dot");
      if (el) {
        el.textContent = msg as string;
      }
      if (dot) {
        (dot as HTMLElement).style.background = color as string;
      }
    },
    [line, colors[state]],
  );
}

async function installOverlay(page: Page): Promise<void> {
  await page.addScriptTag({ content: OVERLAY_INSTALL });
  await page.addStyleTag({
    content: `button:has-text("Sign in with Google") { visibility: hidden !important; }`,
  });
}

function watchNavigations(page: Page): void {
  page.on("load", () => {
    installOverlay(page).catch(() => void 0);
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function play(page: Page): Promise<void> {
  await page.locator('button[aria-label="Play"]').click();
}

async function waitForRunEnd(page: Page): Promise<void> {
  await page.locator('button[aria-label="Play"]').waitFor({ timeout: 30_000 });
}

async function mainNav(page: Page, name: string): Promise<void> {
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name }).click();
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function run(): Promise<void> {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: false,
    args: ["--window-size=1280,860", "--window-position=0,25"],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });

  const page = await context.newPage();
  watchNavigations(page);

  // ── 1: Landing ──────────────────────────────────────────────────────────────
  await segment("Landing", async () => {
    await page.goto(BASE_URL);
    await page.waitForSelector("h1");
    await installOverlay(page);
    await caption(page, "JS Arena — a browser game where your code runs the monster.");
    await wait(BREATHE);
    await caption(
      page,
      "Two modes: fix broken strategies in Learn, then take them into Battle.",
      "running",
    );
    await wait(PAUSE);
    await page.getByRole("link", { name: "Start learning" }).click();
    await page.waitForSelector("h1");
    await installOverlay(page);
  });

  // ── 2: Run the broken starter ───────────────────────────────────────────────
  await segment("Run broken starter", async () => {
    await caption(page, "The Wandering Skeleton has one bug. Run it and watch where it breaks.");
    await wait(PAUSE);
    await caption(page, "Running…", "running");
    await play(page);
    await waitForRunEnd(page);
    await caption(
      page,
      "It walked straight onto a trap. The turn log shows exactly what happened.",
      "done",
    );
    await wait(PAUSE);
    await page.locator('button[aria-label="Previous turn"]').click();
    await wait(BEAT);
    await page.locator('button[aria-label="Previous turn"]').click();
    await wait(READ);
  });

  // ── 3: Hints and fix ────────────────────────────────────────────────────────
  await segment("Hints", async () => {
    await caption(page, "Three escalating hints — each one gets more concrete.");
    await page.getByRole("button", { name: "Hints" }).click();
    await wait(BEAT);
    await page.getByRole("button", { name: "Show a hint" }).click();
    await wait(READ);
    await page.getByRole("button", { name: "Show a hint" }).click();
    await wait(READ);
    await page.getByRole("button", { name: "Show a hint" }).click();
    await wait(READ);
  });

  await segment("Reveal and fix", async () => {
    await caption(page, "Reveal the solution, replace the code, run again.", "running");
    await page.getByRole("button", { name: "Reveal the solution" }).click();
    await wait(PAUSE);
    await page.getByRole("button", { name: "Replace my code" }).click();
    await wait(PAUSE);
    await play(page);
    await page.waitForSelector("text=Lesson complete", { timeout: 20_000 });
    await caption(
      page,
      "Done. The fix was one line: list the cells you want, not the one you feared.",
      "done",
    );
    await wait(BREATHE);
  });

  // ── 4: Safety ───────────────────────────────────────────────────────────────
  await segment("Endless Patrol", async () => {
    await caption(page, "Lesson two: a loop that never makes progress.");
    await mainNav(page, "Learn");
    await page.waitForSelector("h1");
    await installOverlay(page);
    await page.getByRole("link", { name: "Start Algorithms" }).click();
    await page.waitForSelector("h1");
    await installOverlay(page);
    await page
      .getByRole("link", { name: /The Endless Patrol/ })
      .first()
      .click();
    await page.waitForSelector("h1");
    await installOverlay(page);
    await wait(PAUSE);
    await caption(
      page,
      "Run it. The loop checks the same direction forever and never returns.",
      "running",
    );
    await play(page);
    await waitForRunEnd(page);
    await caption(
      page,
      "Only the monster froze. It runs in QuickJS inside a Web Worker — the page kept working.",
      "done",
    );
    await wait(BREATHE);
  });

  // ── 5: Try in Battle ────────────────────────────────────────────────────────
  await segment("Try in Battle", async () => {
    await caption(
      page,
      "Take the fixed strategy into the arena. Same monster, same seed, same look.",
    );
    await mainNav(page, "Learn");
    await page.waitForSelector("h1");
    await installOverlay(page);
    await page.getByRole("link", { name: "Continue JavaScript" }).click();
    await page.waitForSelector("h1:has-text('JavaScript')", { timeout: 15_000 });
    await installOverlay(page);
    await page
      .getByRole("link", { name: /The Wandering Skeleton/ })
      .first()
      .click();
    await page.waitForSelector("h1:has-text('The Wandering Skeleton')", { timeout: 15_000 });
    await installOverlay(page);
    await wait(PAUSE);
    await page.getByRole("button", { name: "Try in Battle" }).first().click();
    await page.waitForSelector("h1:has-text('Monster Pit')", { timeout: 15_000 });
    await installOverlay(page);
    await page.waitForSelector("text=came along", { timeout: 10_000 });
    await caption(page, "Strategy and monster carried over. Pick an opponent and run.", "done");
    await wait(BREATHE);
  });

  // ── 6: Match and replay ─────────────────────────────────────────────────────
  await segment("Run match", async () => {
    await caption(page, "Running a match against the built-in opponent…", "running");
    await page.getByRole("button", { name: "Run match" }).click();
    await page.waitForSelector("h2:has-text('Result')", { timeout: 30_000 });
    await caption(page, "Every match is replayable — step through it turn by turn.", "done");
    await wait(READ);
  });

  await segment("Replay", async () => {
    await caption(page, "Restart and step. Every decision, every attack, every rejection is here.");
    await page.locator('button[aria-label="Restart"]').click();
    await wait(BEAT);
    for (let turn = 0; turn < 4; turn++) {
      await page.locator('button[aria-label="Next turn"]').click();
      await wait(BEAT);
    }
    await wait(PAUSE);
    await caption(page, "Speed up and play through to the end.", "running");
    await page.locator("summary[aria-label^='Speed:']").click();
    await page.getByRole("option", { name: "4×" }).click();
    await play(page);
    await page.locator('button[aria-label="Pause"]').waitFor({ timeout: 5_000 });
    await wait(READ);
    await page.locator('button[aria-label="Pause"]').click();
    await caption(
      page,
      "44 lessons across three tracks. No account needed to learn or fight.",
      "done",
    );
    await wait(BREATHE);
  });

  process.stdout.write("\n✅  Recording run complete. Close the browser window when ready.\n");

  await new Promise(() => {});
}

run().catch((error: unknown) => {
  process.stderr.write(`${String(error)}\n`);
  process.exit(1);
});
