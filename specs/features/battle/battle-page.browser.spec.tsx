import { disposeLaunched, launch } from "@specs/app/online";
import { javascript } from "@specs/helpers/platform/sandbox";
import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { expectText } from "@specs/helpers/ui/text";
import { App } from "@src/app/app";
import type { Services } from "@src/app/services/services";
import { Language } from "@src/core/contracts/strategy";
import { RuntimeRegistry } from "@src/core/sandbox/registry";
import { SandboxClient } from "@src/core/sandbox/worker/client";
import { SandboxTiming } from "@src/core/sandbox/worker/timing";
import { LocalDraft } from "@src/core/storage/draft";
import { StrategyExport } from "@src/core/storage/transfer";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
  disposeLaunched();
  await page.viewport(1470, 900);
});

const RUN_TIMEOUT = { timeout: 30_000 };
const SILENT_WORKER = "data:text/javascript,";
const WAIT = "function decide() { return { type: 'wait' }; }";

function neverReadyRuntimes(): RuntimeRegistry {
  const timing = new SandboxTiming({ startupMilliseconds: 60_000, deadlineMilliseconds: 250 });
  const silent = () => new SandboxClient({ create: () => new Worker(SILENT_WORKER) }, timing);
  return new RuntimeRegistry(new Map([[Language.JAVASCRIPT.name, silent]]));
}

async function openPit(path = "/battle", services?: Services) {
  const ready = services ?? (await specServices());
  await render(
    <MemoryRouter initialEntries={[path]}>
      <App services={ready} />
    </MemoryRouter>,
  );
  await expect.element(page.getByRole("textbox", { name: "Strategy code" })).toBeVisible();
  return ready;
}

describe("Monster Pit", () => {
  it("offers three built-in opponents with their temperaments", async () => {
    await openPit();
    const opponents = page.getByRole("group", { name: "Opponent" });
    await expect
      .element(opponents.getByRole("radio", { name: /The Lantern Patrol/ }))
      .toBeVisible();
    await expect.element(opponents.getByRole("radio", { name: /The Hungry Chaser/ })).toBeChecked();
    await expect.element(opponents.getByRole("radio", { name: /The Wary Survivor/ })).toBeVisible();
  });

  it("starts with a working strategy", async () => {
    await openPit();
    await expectText(
      page.getByRole("textbox", { name: "Strategy code" }),
      /function decide\(state\)/,
    );
  });

  it("runs a match, labels it as a local result, and replays it", async () => {
    await openPit();
    await userEvent.click(page.getByRole("button", { name: "Run match" }));
    await expect.element(page.getByRole("heading", { name: "Result" }), RUN_TIMEOUT).toBeVisible();
    await expect.element(page.getByText("Local result. Not verified by a server.")).toBeVisible();
    await expect.element(page.getByText(/^Rounds played: \d+$/)).toBeVisible();
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
  });

  it("counts repeated rejected actions instead of listing each one", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "walls",
      LocalDraft.fresh(
        javascript("function decide() { return { type: 'move', direction: 'north' }; }"),
        {
          seed: 5,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
        1,
      ).record(),
    );
    await openPit("/battle?draft=walls", services);
    await userEvent.click(page.getByRole("button", { name: "Run match" }));
    await expect
      .element(page.getByRole("heading", { name: "Rejected actions" }), RUN_TIMEOUT)
      .toBeVisible();
    await expect
      .element(
        page.getByText(
          /^You tried to move north, but that is the edge of the map at \(0, -1\)\. \(×\d+\)$/,
        ),
      )
      .toBeVisible();
  });

  it("confirms when every chosen action was legal", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "legal",
      LocalDraft.fresh(
        javascript(WAIT),
        {
          seed: 5,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
        1,
      ).record(),
    );
    await openPit("/battle?draft=legal", services);
    await userEvent.click(page.getByRole("button", { name: "Run match" }));
    await expect
      .element(page.getByText("Every action you chose was legal."), RUN_TIMEOUT)
      .toBeVisible();
  });

  it("reports the reasons for rejected actions", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "walls",
      LocalDraft.fresh(
        javascript("function decide() { return { type: 'move', direction: 'north' }; }"),
        {
          seed: 5,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
        1,
      ).record(),
    );
    await openPit("/battle?draft=walls", services);
    await userEvent.click(page.getByRole("button", { name: "Run match" }));
    await expect
      .element(
        page.getByText(/You tried to move north, but that is the edge of the map/).first(),
        RUN_TIMEOUT,
      )
      .toBeVisible();
  });

  it("names the winner when a passive strategy loses", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "passive",
      LocalDraft.fresh(
        javascript(WAIT),
        {
          seed: 5,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
        1,
      ).record(),
    );
    await openPit("/battle?draft=passive", services);
    await userEvent.click(page.getByRole("button", { name: "Run match" }));
    await expect
      .element(page.getByText("Chaser wins as the last monster standing.").first(), RUN_TIMEOUT)
      .toBeVisible();
  });

  it("stops a match on request", async () => {
    const services = await specServices();
    const runtimes = neverReadyRuntimes();
    await openPit("/battle", { ...services, runtimes });
    await userEvent.click(page.getByRole("radio", { name: /The Lantern Patrol/ }));
    await userEvent.click(page.getByRole("button", { name: "Run match" }));
    await expect.element(page.getByRole("button", { name: "Stop" }), RUN_TIMEOUT).toBeEnabled();
    await userEvent.click(page.getByRole("button", { name: "Stop" }));
    await expectText(
      page.getByRole("main").getByRole("status"),
      /Stopped\. Your code is unchanged\./,
    );
    runtimes.dispose();
  });
});

describe("Monster Pit layout", () => {
  afterEach(async () => {
    await page.viewport(1280, 900);
  });

  it("states the goal of a duel", async () => {
    await openPit();
    await expect
      .element(
        page.getByText(
          /^Be the last monster standing, or finish with more health after 100 rounds\.$/,
        ),
      )
      .toBeVisible();
  });

  it("lists the opponents beside the arena on a wide screen", async () => {
    await openPit();
    await expect.element(page.getByRole("button", { name: /^Opponent:/ })).not.toBeInTheDocument();
  });

  it("names the chosen opponent in one button on a narrow screen", async () => {
    await page.viewport(800, 900);
    await openPit();
    await expect.element(page.getByRole("group", { name: "Opponent" })).not.toBeInTheDocument();
    await userEvent.click(page.getByRole("button", { name: "Opponent: The Hungry Chaser" }));
    await userEvent.click(page.getByRole("radio", { name: /The Wary Survivor/ }));
    await expect
      .element(page.getByRole("button", { name: "Opponent: The Wary Survivor" }))
      .toBeVisible();
  });
});

describe("arriving from a lesson", () => {
  it("explains that a lesson solution is a starting point", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "from-lesson",
      LocalDraft.fresh(
        javascript(WAIT),
        {
          seed: 5,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
        1,
      ).record(),
    );
    await openPit("/battle?draft=from-lesson&from=wandering-skeleton", services);
    await expect
      .element(page.getByText(/Your strategy from The Wandering Skeleton came along/))
      .toBeVisible();
    await expect.element(page.getByText(/add an attack on an adjacent enemy/)).toBeVisible();
  });

  it("keeps edits in the battle draft", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "edit-me",
      LocalDraft.fresh(
        javascript(WAIT),
        {
          seed: 5,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
        1,
      ).record(),
    );
    await openPit("/battle?draft=edit-me", services);
    await userEvent.click(
      page
        .getByRole("textbox", { name: "Strategy code" })
        .element()
        .querySelector(".cm-line:last-child") as Element,
    );
    await userEvent.keyboard("{End} // edited");
    await expect
      .poll(async () => (await services.drafts.battleDraft("edit-me"))?.strategy.source)
      .toMatch(/\/\/ edited$/);
  });

  it("explains a saved draft in a language the arena cannot run, and will not run it", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "elsewhere",
      LocalDraft.fresh(
        { language: "cobol", source: "MOVE EAST." },
        {
          seed: 5,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
        1,
      ).record(),
    );
    await openPit("/battle?draft=elsewhere", services);
    await expectText(page.getByRole("alert"), /This language cannot play here yet/);
    await expect.element(page.getByText("Written in cobol")).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Run match" })).toBeDisabled();
  });

  it("runs again once a supported strategy replaces an unsupported one", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "elsewhere",
      LocalDraft.fresh(
        { language: "cobol", source: "MOVE EAST." },
        {
          seed: 5,
          generatorVersion: 2,
          recipe: {
            silhouette: "ghost",
            paletteId: "moonlight",
            eyes: "round",
            mouth: "grin",
            accessory: "none",
          } as const,
        },
        1,
      ).record(),
    );
    await openPit("/battle?draft=elsewhere", services);
    const file = new File(
      [
        new StrategyExport({
          name: "Back home",
          strategy: javascript(WAIT),
          appearance: {
            seed: 1,
            generatorVersion: 2,
            recipe: {
              silhouette: "ghost",
              paletteId: "moonlight",
              eyes: "round",
              mouth: "grin",
              accessory: "none",
            } as const,
          },
        }).text(),
      ],
      "s.json",
      { type: "application/json" },
    );
    await userEvent.upload(page.getByLabelText("Import strategy"), file);
    await expect.element(page.getByRole("button", { name: "Run match" })).toBeEnabled();
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
  });

  it("falls back to the default strategy for an unknown draft", async () => {
    await openPit("/battle?draft=missing");
    await expectText(
      page.getByRole("textbox", { name: "Strategy code" }),
      /function decide\(state\)/,
    );
  });
});

describe("export and import", () => {
  it("offers the strategy as a downloadable file", async () => {
    await openPit();
    await userEvent.click(page.getByRole("button", { name: "Export strategy" }));
    const link = page.getByRole("link", { name: "Download strategy file" });
    await expect.element(link).toHaveAttribute("download", "jsarena-strategy.json");
    const text = await (await fetch(link.element().getAttribute("href") ?? "")).text();
    expect(JSON.parse(text)).toMatchObject({
      format: "jsarena-strategy",
      strategy: { language: "javascript", source: expect.stringContaining("function decide") },
    });
  });

  it("imports a strategy file, replacing the code and appearance", async () => {
    await openPit();
    const file = new File(
      [
        new StrategyExport({
          name: "Imported",
          strategy: javascript(WAIT),
          appearance: {
            seed: 4242,
            generatorVersion: 2,
            recipe: {
              silhouette: "ghost",
              paletteId: "moonlight",
              eyes: "round",
              mouth: "grin",
              accessory: "none",
            } as const,
          },
        }).text(),
      ],
      "strategy.json",
      { type: "application/json" },
    );
    await userEvent.upload(page.getByLabelText("Import strategy"), file);
    await expect
      .element(page.getByRole("textbox", { name: "Strategy code" }))
      .toHaveTextContent(WAIT);
  });

  it("explains a strategy written in a language the arena cannot run yet", async () => {
    await openPit();
    const file = new File(
      [
        new StrategyExport({
          name: "Elsewhere",
          strategy: { language: "cobol", source: "MOVE EAST." },
          appearance: {
            seed: 1,
            generatorVersion: 2,
            recipe: {
              silhouette: "ghost",
              paletteId: "moonlight",
              eyes: "round",
              mouth: "grin",
              accessory: "none",
            } as const,
          },
        }).text(),
      ],
      "s.json",
      { type: "application/json" },
    );
    await userEvent.upload(page.getByLabelText("Import strategy"), file);
    await expectText(
      page.getByRole("main").getByRole("status"),
      /That strategy is written in a language this arena cannot run yet\./,
    );
    await expectText(
      page.getByRole("textbox", { name: "Strategy code" }),
      /function decide\(state\)/,
    );
  });

  it("leaves everything alone when the file picker is cancelled", async () => {
    await openPit();
    const input = page.getByLabelText("Import strategy").element() as HTMLInputElement;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await expectText(
      page.getByRole("textbox", { name: "Strategy code" }),
      /function decide\(state\)/,
    );
    expect(page.getByRole("main").getByRole("status").element().textContent).toBe("");
  });

  it("confirms an import by name", async () => {
    await openPit();
    const file = new File(
      [
        new StrategyExport({
          name: "Lantern Trick",
          strategy: javascript(WAIT),
          appearance: {
            seed: 1,
            generatorVersion: 2,
            recipe: {
              silhouette: "ghost",
              paletteId: "moonlight",
              eyes: "round",
              mouth: "grin",
              accessory: "none",
            } as const,
          },
        }).text(),
      ],
      "s.json",
      { type: "application/json" },
    );
    await userEvent.upload(page.getByLabelText("Import strategy"), file);
    await expectText(page.getByRole("main").getByRole("status"), /Imported Lantern Trick\./);
  });

  it("explains a file that is not a strategy", async () => {
    await openPit();
    await userEvent.upload(
      page.getByLabelText("Import strategy"),
      new File(["{oops"], "bad.json", { type: "application/json" }),
    );
    await expectText(page.getByRole("main").getByRole("status"), /That file is not valid JSON\./);
  });
});

describe("appearance", () => {
  it("saves a previewed monster reroll", async () => {
    await openPit();
    const portrait = page.getByRole("img", { name: /^Your monster: / });
    const original = portrait.element().getAttribute("aria-label");
    await userEvent.click(page.getByRole("button", { name: "Change look" }));
    await userEvent.click(page.getByRole("button", { name: "Reroll appearance" }));
    await userEvent.click(page.getByRole("button", { name: "Save appearance" }));
    expect(portrait.element().getAttribute("aria-label")).not.toBe(original);
  });
});

describe("Monster Pit online actions", () => {
  it("keeps publishing out of the player and offers it from the ranked tab", async () => {
    await openPit();
    const controls = page.getByRole("group", { name: "Replay controls" });
    expect(controls.getByText("Sign in to publish your monster.").query()).toBeNull();
    await userEvent.click(page.getByRole("button", { name: "Ranked", exact: true }));
    await expect.element(page.getByText("Sign in to publish your monster.")).toBeVisible();
  });
  it("offers publishing to a signed-in player from the ranked tab", async () => {
    const { services } = await launch({ hinted: true });
    await openPit("/battle", services);
    const controls = page.getByRole("group", { name: "Replay controls" });
    expect(
      controls.getByRole("button", { name: "Publish monster", exact: true }).query(),
    ).toBeNull();
    await userEvent.click(page.getByRole("button", { name: "Ranked", exact: true }));
    await expect
      .element(page.getByRole("button", { name: "Publish monster", exact: true }))
      .toBeVisible();
  });
  it("keeps ranked play on its own tab and asks a signed-out player to sign in", async () => {
    await openPit();
    await userEvent.click(page.getByRole("button", { name: "Ranked", exact: true }));
    await expect.element(page.getByText("Sign in to play ranked battles.")).toBeVisible();
  });
});
