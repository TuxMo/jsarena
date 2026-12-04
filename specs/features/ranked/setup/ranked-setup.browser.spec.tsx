import {
  botOf,
  entryOf,
  jsonReply,
  type Recording,
  recordingClient,
} from "@specs/features/gallery/fixtures/bots";
import { ScriptedServer } from "@specs/helpers/platform/scripted-server";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { RankedSetup } from "@src/features/ranked/setup/ranked-setup";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const WAIT = "function decide() { return { type: 'wait' }; }";
const MINE_LISTED = entryOf({ id: "own-1", displayName: "Mine", ownerHandle: "ada", rating: 1250 });
const MINE = {
  ...MINE_LISTED,
  moderation: "visible",
  moderationReason: null,
  rank: 3,
};
const RIVAL = entryOf({ id: "rival-1", displayName: "Fang", ownerHandle: "grace", rating: 1180 });
const OTHER = entryOf({ id: "rival-2", displayName: "Howl", ownerHandle: "linus", rating: 1100 });

type Answers = {
  readonly own?: () => Response;
  readonly gallery?: () => Response;
  readonly bot?: () => Response;
};

function answering(answers: Answers) {
  return (path: string, method: string): Response => {
    const own = answers.own ?? (() => jsonReply({ items: [MINE] }));
    const list =
      answers.gallery ??
      (() => jsonReply({ items: [MINE_LISTED, RIVAL, OTHER], nextCursor: null }));
    const bot = answers.bot ?? (() => jsonReply(botOf({ id: "own-1", source: WAIT })));
    const routes: Record<string, () => Response> = {
      "GET /api/me/published": own,
      "GET /api/gallery": list,
      "GET /api/published/own-1": bot,
      "GET /api/published/own-2": bot,
      "POST /api/challenges": () =>
        jsonReply({ ...ScriptedServer.OFFER, challenger: { itemId: "own-1", revision: 2 } }),
      "POST /api/challenges/challenge-1/replay": () => jsonReply(ScriptedServer.ACCEPTED),
    };
    return routes[`${method} ${path}`]?.() ?? jsonReply({ error: { code: "not-found" } }, 404);
  };
}

async function open(answers: Answers = {}, handle: string | undefined = "ada"): Promise<Recording> {
  const recording = recordingClient(answering(answers));
  await renderInApp(<RankedSetup client={recording.client} handle={handle} />);
  return recording;
}

const own = () => page.getByLabelText(/^Your monster:/);
const rival = () => page.getByLabelText(/^Opponent:/);
const choose = (menu: ReturnType<typeof own>, name: string) => {
  const options = [...(menu.element().closest("details")?.querySelectorAll("button") ?? [])];
  const option = options.find((candidate) =>
    candidate.textContent?.startsWith(name),
  ) as HTMLElement;
  option.click();
};

describe("RankedSetup choices", () => {
  it("offers the player's own published monsters by name and rating", async () => {
    await open();
    await expect.element(own()).toBeVisible();
    await expect.element(own()).toHaveTextContent("Mine (rating 1250)");
  });
  it("offers other players' monsters as opponents and leaves the player's own out", async () => {
    await open();
    await expect.element(rival()).toBeVisible();
    await expect.element(rival()).toHaveTextContent("Fang by grace (rating 1180)");
    await expect.element(rival()).not.toHaveTextContent("Mine");
  });
  it("tells a player with no published monster to publish one first", async () => {
    await open({ own: () => jsonReply({ items: [] }) });
    await expect.element(page.getByText(/Publish a monster first/)).toBeVisible();
  });
  it("says when nobody else has published a monster", async () => {
    await open({ gallery: () => jsonReply({ items: [MINE_LISTED], nextCursor: null }) });
    await expect
      .element(page.getByText("No other player's monsters are published yet."))
      .toBeVisible();
  });
  it("explains a failure to load the player's monsters and offers another try", async () => {
    const { requests } = await open({
      own: () => jsonReply({ error: { code: "db.failed" } }, 500),
    });
    await expect.element(page.getByRole("alert")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Try again" }));
    expect(requests.filter((request) => request.path === "/api/me/published")).toHaveLength(2);
  });
  it("explains a failure to load the opponents and offers another try", async () => {
    const { requests } = await open({
      gallery: () => jsonReply({ error: { code: "db.failed" } }, 500),
    });
    await expect.element(page.getByRole("alert")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Try again" }));
    expect(requests.filter((request) => request.path === "/api/gallery")).toHaveLength(2);
  });
  it("explains a failure to load the pinned code and offers another try", async () => {
    const { requests } = await open({
      bot: () => jsonReply({ error: { code: "db.failed" } }, 500),
    });
    await expect.element(page.getByRole("alert")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Try again" }));
    expect(requests.filter((request) => request.path === "/api/published/own-1")).toHaveLength(2);
  });
  it("says when the player's monster is no longer public", async () => {
    await open({ bot: () => jsonReply({ ...botOf({ id: "own-1" }), source: undefined }) });
    await expect.element(page.getByText(/no longer public/)).toBeVisible();
  });
});

describe("RankedSetup own monster choice", () => {
  it("pins the code of the monster the player chose", async () => {
    const second = { ...MINE, id: "own-2", displayName: "Second" };
    const { requests } = await open({
      own: () => jsonReply({ items: [MINE, second] }),
    });
    await expect.element(own()).toBeVisible();
    choose(own(), second.displayName);
    await expect.element(page.getByRole("button", { name: "Start challenge" })).toBeVisible();
    expect(requests.map((request) => request.path)).toContain("/api/published/own-2");
  });
});

describe("RankedSetup challenge", () => {
  it("fetches the pinned code of the player's monster and sends nothing else yet", async () => {
    const { requests } = await open();
    await expect.element(page.getByRole("button", { name: "Start challenge" })).toBeVisible();
    expect(requests.map((request) => request.path)).toEqual([
      "/api/me/published",
      "/api/gallery",
      "/api/published/own-1",
    ]);
  });
  it("challenges the chosen opponent and shows the submitted result", async () => {
    const { requests } = await open();
    await expect.element(rival()).toBeVisible();
    choose(rival(), "Howl by linus (rating 1100)");
    await userEvent.click(page.getByRole("button", { name: "Start challenge" }));
    await expect
      .element(page.getByText("Submitted. Accepted but not re-checked by the server."), {
        timeout: 30_000,
      })
      .toBeVisible();
    const challenge = requests.find((request) => request.path === "/api/challenges");
    expect(challenge?.body).toEqual({ ownItemId: "own-1", opponentItemId: "rival-2" });
  });
  it("announces the verification state in a live region", async () => {
    await open();
    await userEvent.click(page.getByRole("button", { name: "Start challenge" }));
    const label = page.getByText("Submitted. Accepted but not re-checked by the server.");
    await expect.element(label, { timeout: 30_000 }).toBeVisible();
    expect(label.element().closest('[role="status"]')).not.toBeNull();
  });
  it("starts a fresh challenge panel when another opponent is chosen", async () => {
    await open();
    await userEvent.click(page.getByRole("button", { name: "Start challenge" }));
    await expect
      .element(page.getByRole("button", { name: "Try again" }), { timeout: 30_000 })
      .toBeVisible();
    choose(rival(), "Howl by linus (rating 1100)");
    await expect.element(page.getByRole("button", { name: "Start challenge" })).toBeVisible();
  });
});
