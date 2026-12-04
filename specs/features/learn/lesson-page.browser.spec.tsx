import { disposeLaunched } from "@specs/app/online";
import { javascriptVariant } from "@specs/helpers/game/lessons";
import { specView } from "@specs/helpers/game/view";
import { javascript } from "@specs/helpers/platform/sandbox";
import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { expectText } from "@specs/helpers/ui/text";
import { App } from "@src/app/app";
import type { Services } from "@src/app/services/services";
import { WanderingSkeleton } from "@src/core/challenges/lessons/crypt/wandering-skeleton";
import { TracksRegistry } from "@src/core/challenges/track-types";
import { Language } from "@src/core/contracts/strategy";
import { RuntimeRegistry } from "@src/core/sandbox/registry";
import { SandboxClient } from "@src/core/sandbox/worker/client";
import { SandboxTiming } from "@src/core/sandbox/worker/timing";
import { LocalDraft } from "@src/core/storage/draft";
import { LessonPage } from "@src/features/learn/lesson-page";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

const wanderingSkeleton = new WanderingSkeleton().challenge();

afterEach(async () => {
  await unmountAll();
  disposeServices();
  disposeLaunched();
  await page.viewport(1470, 900);
});

const RUN_TIMEOUT = { timeout: 15_000 };
const SILENT_WORKER = "data:text/javascript,";

function neverReadyRuntimes(): RuntimeRegistry {
  const timing = new SandboxTiming({ startupMilliseconds: 60_000, deadlineMilliseconds: 250 });
  const silent = () => new SandboxClient({ create: () => new Worker(SILENT_WORKER) }, timing);
  return new RuntimeRegistry(new Map([[Language.JAVASCRIPT.name, silent]]));
}
const skeleton = javascriptVariant(wanderingSkeleton);

async function openLesson(lessonId: string, services?: Services) {
  const ready = services ?? (await specServices());
  const track = TracksRegistry.INSTANCE.getLessonTrack(lessonId);
  const trackId = track?.id ?? "js";
  await render(
    <MemoryRouter initialEntries={[`/learn/${trackId}/${lessonId}`]}>
      <App services={ready} />
    </MemoryRouter>,
  );
  await expect.element(page.getByRole("textbox", { name: "Strategy code" })).toBeVisible();
  return ready;
}

async function openHints() {
  await userEvent.click(page.getByRole("button", { name: "Hints", exact: true }));
}

async function revealSolution() {
  await openHints();
  for (const _hint of [1, 2, 3]) {
    void _hint;
    await userEvent.click(page.getByRole("button", { name: "Show a hint" }));
  }
  await userEvent.click(page.getByRole("button", { name: "Reveal the solution" }));
  await userEvent.click(page.getByRole("button", { name: "Replace my code" }));
}

describe("lesson layout", () => {
  it("starts with the lesson list collapsed and marks the lesson when opened", async () => {
    await openLesson("endless-patrol");
    await expect.element(page.getByRole("navigation", { name: "Lessons" })).not.toBeInTheDocument();
    await userEvent.click(page.getByRole("button", { name: "Lessons", exact: true }));
    await expect
      .element(
        page
          .getByRole("navigation", { name: "Lessons" })
          .getByRole("link", { name: "The Endless Patrol" }),
      )
      .toHaveAttribute("aria-current", "page");
  });

  it("shows the lesson list on request", async () => {
    await openLesson("endless-patrol");
    await userEvent.click(page.getByRole("button", { name: "Lessons", exact: true }));
    await expect.element(page.getByRole("navigation", { name: "Lessons" })).toBeVisible();
  });

  it("marks the lesson completed in the list as soon as it passes", async () => {
    await openLesson("wandering-skeleton");
    await revealSolution();
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await userEvent.click(page.getByRole("button", { name: "Lessons", exact: true }));
    await expect
      .element(page.getByRole("link", { name: /The Wandering Skeleton.*Completed/ }), RUN_TIMEOUT)
      .toBeVisible();
  });

  it("shows the problems by themselves when the code fails", async () => {
    await openLesson("endless-patrol");
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expectText(page.getByRole("alert"), /The strategy ran out of time/, RUN_TIMEOUT.timeout);
    await expect
      .element(page.getByRole("button", { name: /^Problems/ }))
      .toHaveAttribute("aria-pressed", "true");
  });

  it("shows the lesson, its goal, the monster, and the starter code", async () => {
    await openLesson("wandering-skeleton");
    await expect
      .element(page.getByRole("heading", { level: 1, name: "The Wandering Skeleton" }))
      .toBeVisible();
    await expect
      .element(page.getByText("Reach the exit without stepping on a trap."))
      .toBeVisible();
    await expect.element(page.getByRole("img", { name: /^Your monster: / })).toBeVisible();
    await expectText(
      page.getByRole("textbox", { name: "Strategy code" }),
      /return cell !== "wall";/,
    );
  });

  it("keeps redundant language copy out of the strategy header", async () => {
    await openLesson("wandering-skeleton");
    await expect.element(page.getByText("Written in JavaScript")).not.toBeInTheDocument();
  });

  it("keeps lesson actions in the editor header without a separate action card", async () => {
    await openLesson("wandering-skeleton");
    await expect.element(page.getByRole("button", { name: "Try in Battle" })).toBeVisible();
    await expect.element(page.getByRole("group", { name: "Run controls" })).not.toBeInTheDocument();
  });

  it("explains an unknown lesson", async () => {
    await render(
      <MemoryRouter initialEntries={["/learn/js/missing"]}>
        <App services={await specServices()} />
      </MemoryRouter>,
    );
    await expect.element(page.getByRole("heading", { name: "This crypt is empty" })).toBeVisible();
  });

  it("explains an unknown track", async () => {
    await render(
      <MemoryRouter initialEntries={["/learn/missing/wandering-skeleton"]}>
        <App services={await specServices()} />
      </MemoryRouter>,
    );
    await expect.element(page.getByRole("heading", { name: "This crypt is empty" })).toBeVisible();
  });

  it("explains missing lesson route parameters", async () => {
    await render(
      <MemoryRouter>
        <LessonPage />
      </MemoryRouter>,
    );
    await expect.element(page.getByRole("heading", { name: "This crypt is empty" })).toBeVisible();
  });

  it("explains a track route without a lesson parameter", async () => {
    await render(
      <MemoryRouter initialEntries={["/learn/js"]}>
        <Routes>
          <Route path="/learn/:trackId" element={<LessonPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await expect.element(page.getByRole("heading", { name: "This crypt is empty" })).toBeVisible();
  });
});

describe("observing and fixing the bug", () => {
  it("runs the starter code and shows why the displayed fixture failed", async () => {
    await openLesson("wandering-skeleton");
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expect
      .element(page.getByText("The crypt: Stepped on a trap."), RUN_TIMEOUT)
      .toBeVisible();
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
  });

  it("hides the solution until every hint has been shown", async () => {
    await openLesson("wandering-skeleton");
    await openHints();
    await expect
      .element(page.getByRole("button", { name: "Reveal the solution" }))
      .not.toBeInTheDocument();
    await userEvent.click(page.getByRole("button", { name: "Show a hint" }));
    await expect.element(page.getByText(skeleton.hints[0])).toBeVisible();
  });

  it("asks before replacing the player's code with the solution", async () => {
    await openLesson("wandering-skeleton");
    await openHints();
    for (const _hint of [1, 2, 3]) {
      void _hint;
      await userEvent.click(page.getByRole("button", { name: "Show a hint" }));
    }
    await userEvent.click(page.getByRole("button", { name: "Reveal the solution" }));
    await userEvent.click(page.getByRole("button", { name: "Keep my code" }));
    await expectText(
      page.getByRole("textbox", { name: "Strategy code" }),
      /return cell !== "wall";/,
    );
  });

  it("completes the lesson with fixed code and explains the bug", async () => {
    const services = await openLesson("wandering-skeleton");
    await revealSolution();
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expect
      .element(page.getByRole("heading", { name: "Lesson complete" }), RUN_TIMEOUT)
      .toBeVisible();
    await expect.element(page.getByText(skeleton.explanation)).toBeVisible();
    await expect
      .poll(async () =>
        (await services.progress.completed()).has("wandering-skeleton@1:javascript"),
      )
      .toBe(true);
  });

  it("withdraws the completion and explains when the code changes after passing", async () => {
    await openLesson("wandering-skeleton");
    await revealSolution();
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expect
      .element(page.getByRole("heading", { name: "Lesson complete" }), RUN_TIMEOUT)
      .toBeVisible();
    await userEvent.click(page.getByRole("textbox", { name: "Strategy code" }));
    await userEvent.keyboard("{Control>}{End}{/Control}// edited");
    await expect
      .element(page.getByText("Your code changed since playback. Press Play again to check it."))
      .toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: "Lesson complete" }))
      .not.toBeInTheDocument();
  });

  it("lets the player restore the code that the solution replaced", async () => {
    await openLesson("wandering-skeleton");
    await revealSolution();
    await userEvent.click(page.getByRole("button", { name: "Restore previous code" }));
    await expectText(
      page.getByRole("textbox", { name: "Strategy code" }),
      /return cell !== "wall";/,
    );
  });
});

describe("drafts", () => {
  it("keeps the player's edits after leaving and returning", async () => {
    const services = await openLesson("wandering-skeleton");
    await userEvent.click(
      page
        .getByRole("textbox", { name: "Strategy code" })
        .element()
        .querySelector(".cm-line:last-child") as Element,
    );
    await userEvent.keyboard("{End}// my note");
    await expect
      .poll(
        async () =>
          (await services.drafts.learnDraft("wandering-skeleton", "javascript"))?.strategy.source,
      )
      .toMatch(/\/\/ my note$/);
    await unmountAll();
    await openLesson("wandering-skeleton", services);
    await expectText(page.getByRole("textbox", { name: "Strategy code" }), /\/\/ my note/);
  });

  it("opens a saved draft instead of the starter", async () => {
    const services = await specServices();
    await services.drafts.saveLearnDraft(
      "blind-hunter",
      LocalDraft.fresh(
        javascript("function decide() { return { type: 'wait' }; }"),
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
    await openLesson("blind-hunter", services);
    await expect
      .element(page.getByRole("textbox", { name: "Strategy code" }))
      .toHaveTextContent("function decide() { return { type: 'wait' }; }");
  });

  it("asks before resetting to the starter code and keeps the old code restorable", async () => {
    const services = await specServices();
    await services.drafts.saveLearnDraft(
      "blind-hunter",
      LocalDraft.fresh(
        javascript("// mine"),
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
    await openLesson("blind-hunter", services);
    await userEvent.click(page.getByRole("button", { name: "Reset to starter code" }));
    await userEvent.click(page.getByRole("button", { name: "Replace my code" }));
    await expectText(
      page.getByRole("textbox", { name: "Strategy code" }),
      /The hunter attacks the weakest enemy/,
    );
    await userEvent.click(page.getByRole("button", { name: "Restore previous code" }));
    await expect
      .element(page.getByRole("textbox", { name: "Strategy code" }))
      .toHaveTextContent("// mine");
  });
});

describe("timeouts and stopping", () => {
  it("recovers from an endless loop with a responsive warning and a repair hint", async () => {
    await openLesson("endless-patrol");
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expectText(page.getByRole("alert"), /The strategy ran out of time/, RUN_TIMEOUT.timeout);
    await openHints();
    await expect.element(page.getByRole("button", { name: "Show a hint" })).toBeEnabled();
    await expect.element(page.getByRole("button", { name: "Play" })).toBeEnabled();
  });

  it("stops a run on request and leaves the code unchanged", async () => {
    const services = await specServices();
    const source = "function decide() { return { type: 'wait' }; }";
    await services.drafts.saveLearnDraft(
      "endless-patrol",
      LocalDraft.fresh(
        javascript(source),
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
    const runtimes = neverReadyRuntimes();
    await openLesson("endless-patrol", { ...services, runtimes });
    await expect
      .element(page.getByRole("textbox", { name: "Strategy code" }))
      .toHaveTextContent(source);
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expect.element(page.getByRole("button", { name: "Stop" }), RUN_TIMEOUT).toBeEnabled();
    await userEvent.click(page.getByRole("button", { name: "Stop" }));
    await expectText(
      page.getByRole("main").getByRole("status"),
      /Stopped\. Your code is unchanged\./,
      RUN_TIMEOUT.timeout,
    );
    await expect
      .element(page.getByRole("textbox", { name: "Strategy code" }))
      .toHaveTextContent(source);
    runtimes.dispose();
  });

  it("marks the line of a runtime error in the editor", async () => {
    const services = await specServices();
    await services.drafts.saveLearnDraft(
      "blind-hunter",
      LocalDraft.fresh(
        javascript("function decide(state) {\n  return state.nothing.here;\n}"),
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
    await openLesson("blind-hunter", services);
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expectText(page.getByRole("alert"), /Line 2: TypeError/, RUN_TIMEOUT.timeout);
  });
});

describe("appearance", () => {
  it("saves a previewed monster reroll", async () => {
    await openLesson("wandering-skeleton");
    const portrait = page.getByRole("img", { name: /^Your monster: / });
    const original = await portrait.element().getAttribute("aria-label");
    await userEvent.click(page.getByRole("button", { name: "Change look" }));
    await userEvent.click(page.getByRole("button", { name: "Reroll appearance" }));
    await userEvent.click(page.getByRole("button", { name: "Save appearance" }));
    expect(portrait.element().getAttribute("aria-label")).not.toBe(original);
  });
});

describe("fixture results", () => {
  it("lets the player watch the replay of a different fixture", async () => {
    await openLesson("wandering-skeleton");
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await userEvent.click(
      page.getByRole("button", { name: "Show The edge of the map" }),
      RUN_TIMEOUT,
    );
    await expect
      .element(page.getByRole("button", { name: "Show The edge of the map" }))
      .toHaveAttribute("aria-pressed", "true");
  });

  it("offers the next lesson after completion", async () => {
    await openLesson("wandering-skeleton");
    await revealSolution();
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expect
      .element(page.getByRole("link", { name: "Next lesson: The Lexical Specter" }), RUN_TIMEOUT)
      .toBeVisible();
  });

  it("does not offer a next lesson after the last one", async () => {
    await openLesson("prototype-wraith");
    await revealSolution();
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expect
      .element(page.getByRole("heading", { name: "Lesson complete" }), RUN_TIMEOUT)
      .toBeVisible();
    await expect.element(page.getByRole("link", { name: /Next lesson/ })).not.toBeInTheDocument();
  });
});

describe("leaving during a run", () => {
  it("stops the sandbox so the next run can start", async () => {
    const services = await openLesson("endless-patrol");
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await unmountAll();
    const view = specView();
    await expect(
      services.runtimes.decide({
        strategy: javascript("function decide() { return { type: 'wait' }; }"),
        view,
      }),
    ).resolves.toMatchObject({ decision: { kind: "action" } });
  });
});

describe("Try in Battle", () => {
  it("is offered again on the completion card", async () => {
    await openLesson("wandering-skeleton");
    await revealSolution();
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    await expect
      .element(page.getByRole("heading", { name: "Lesson complete" }), RUN_TIMEOUT)
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Try in Battle" }).last());
    await expect
      .element(page.getByRole("heading", { level: 1, name: "Monster Pit" }))
      .toBeVisible();
  });

  it("carries the strategy and monster into a new battle draft without changing the lesson draft", async () => {
    const services = await openLesson("wandering-skeleton");
    const lessonPortrait = page
      .getByRole("img", { name: /^Your monster: / })
      .element()
      .getAttribute("aria-label");
    await userEvent.click(page.getByRole("button", { name: "Try in Battle" }));
    await expect
      .element(page.getByRole("heading", { level: 1, name: "Monster Pit" }))
      .toBeVisible();
    await expectText(
      page.getByRole("textbox", { name: "Strategy code" }),
      /return cell !== "wall";/,
    );
    expect(
      page
        .getByRole("img", { name: /^Your monster: / })
        .element()
        .getAttribute("aria-label"),
    ).toBe(lessonPortrait);
    expect(
      (await services.drafts.learnDraft("wandering-skeleton", "javascript"))?.strategy.source,
    ).toBe(skeleton.starter);
  });
});

describe("lesson online actions", () => {
  it("keeps publishing prompts out of the lesson workbench", async () => {
    await openLesson("wandering-skeleton");
    await expect
      .element(page.getByText("Sign in to publish your monster."))
      .not.toBeInTheDocument();
    await expect
      .element(page.getByRole("button", { name: "Publish monster", exact: true }))
      .not.toBeInTheDocument();
  });
});
