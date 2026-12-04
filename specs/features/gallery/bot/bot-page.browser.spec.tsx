import {
  botOf,
  failureReply,
  jsonReply,
  type Recording,
  recordingClient,
} from "@specs/features/gallery/fixtures/bots";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Anonymous } from "@src/app/account/session/state";
import { BotPage } from "@src/features/gallery/bot/bot-page";
import { useLocation } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const signedOut = new Anonymous();

function Where() {
  const location = useLocation();
  return <p data-testid="where">{location.pathname + location.search}</p>;
}

async function open(recording: Recording) {
  return renderInApp(
    <>
      <BotPage client={recording.client} itemId="bot-1" />
      <Where />
    </>,
  );
}

describe("BotPage", () => {
  it("groups competitive actions and public detail panels into designed regions", async () => {
    const { container } = await open(recordingClient(() => jsonReply(botOf())));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(container.querySelector(".bot-title-rail")?.textContent).toContain("Published monster");
    expect(container.querySelector(".bot-summary > .bot-status-row")).not.toBeNull();
    expect(container.querySelector(".bot-summary > .bot-actions")).not.toBeNull();
    expect(container.querySelector(".bot-panels > .bot-source-panel")).not.toBeNull();
    expect(container.querySelector(".bot-panels > .bot-strategy")).not.toBeNull();
  });

  it("switches the overview between description, history, and source", async () => {
    await open(recordingClient(() => jsonReply(botOf({ ranked: true }))));
    await expect
      .element(page.getByRole("tab", { name: "Overview" }))
      .toHaveAttribute("aria-selected", "true");
    await userEvent.click(page.getByRole("tab", { name: "Match history" }));
    await expect
      .element(page.getByRole("tab", { name: "Match history" }))
      .toHaveAttribute("aria-selected", "true");
    await userEvent.click(page.getByRole("tab", { name: "Source" }));
    await expect
      .element(page.getByRole("tabpanel").getByRole("textbox"))
      .toHaveValue(botOf().source);
  });

  it("loads the bot without a session", async () => {
    const recording = recordingClient(() => jsonReply(botOf()), signedOut);
    await open(recording);
    await expect.element(page.getByRole("heading", { level: 1, name: "Gloom" })).toBeVisible();
    expect(recording.requests.map((request) => request.path)).toEqual(["/api/published/bot-1"]);
  });

  it("shows the owner, the first-published date, and the latest revision's rating", async () => {
    await open(recordingClient(() => jsonReply(botOf())));
    await expect.element(page.getByText("by ada")).toBeVisible();
    await expect.element(page.getByText("First published Oct 31, 2026")).toBeVisible();
    await expect.element(page.getByText("Rating 1234")).toBeVisible();
  });

  it("identifies the procedural appearance in the identity alcove", async () => {
    await open(recordingClient(() => jsonReply(botOf())));
    await expect.element(page.getByText("Silhouette ghost")).toBeVisible();
    await expect.element(page.getByText("Generator 2")).toBeVisible();
    await expect.element(page.getByText("Palette moonlight")).toBeVisible();
    await expect.element(page.getByText("Accessory none")).toBeVisible();
  });

  it("shows the truthful unranked state and public source", async () => {
    await open(recordingClient(() => jsonReply(botOf())));
    await expect.element(page.getByText("Unranked")).toBeVisible();
    await expect
      .element(page.getByRole("textbox", { name: "Public source" }))
      .toHaveValue(botOf().source);
    await userEvent.click(page.getByRole("tab", { name: "Match history" }));
    await expect
      .element(page.getByText("No verified matches are available for this monster yet."))
      .toBeVisible();
  });

  it("shows verified competitive facts for a ranked current revision", async () => {
    const ranked = botOf({ ranked: true, verifiedWins: 7, verifiedMatches: 12 });
    await open(recordingClient(() => jsonReply(ranked)));
    await expect.element(page.getByText("Ranked")).toBeVisible();
    await expect.element(page.getByText("Wins")).toBeVisible();
    await expect.element(page.getByText("7", { exact: true })).toBeVisible();
    await expect.element(page.getByText("Matches")).toBeVisible();
    await expect.element(page.getByText("12", { exact: true })).toBeVisible();
    await userEvent.click(page.getByRole("tab", { name: "Match history" }));
    await expect
      .element(
        page.getByText(
          "12 verified matches are reflected in this monster's rating. Individual replays are not available here yet.",
        ),
      )
      .toBeVisible();
  });

  it("explains when source is withheld", async () => {
    const { source, ...withheld } = botOf();
    void source;
    await open(recordingClient(() => jsonReply(withheld)));
    await expect.element(page.getByText("Source is not public for this bot.")).toBeVisible();
  });

  it("shows the owner's description when one was provided", async () => {
    await open(recordingClient(() => jsonReply(botOf())));
    await expect.element(page.getByText("Waits beside the exit.")).toBeVisible();
  });

  it("does not offer editing to a visitor", async () => {
    await open(recordingClient(() => jsonReply(botOf())));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(page.getByRole("button", { name: "Edit bot details" }).elements()).toHaveLength(0);
  });

  it("lets the owner rename and describe the bot", async () => {
    const recording = recordingClient((_path, method) =>
      method === "PATCH"
        ? jsonReply({ itemId: "bot-1" })
        : jsonReply(botOf({ ownedByRequester: true })),
    );
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Edit bot details" }));
    await userEvent.fill(page.getByRole("textbox", { name: "Monster name" }), "Lantern Warden");
    await userEvent.fill(
      page.getByRole("textbox", { name: "Description (optional)" }),
      "Guards exits.",
    );
    await userEvent.click(page.getByRole("button", { name: "Save changes" }));
    await expect.element(page.getByText("Changes saved.")).toBeVisible();
    expect(recording.requests.at(-1)).toEqual({
      path: "/api/published/bot-1",
      method: "PATCH",
      body: {
        displayName: "Lantern Warden",
        description: "Guards exits.",
        appearance: botOf().appearance,
        visibility: "public",
      },
    });
  });

  it("keeps an edit failure beside the form", async () => {
    const recording = recordingClient((_path, method) =>
      method === "PATCH"
        ? failureReply("name.taken", 409)
        : jsonReply(botOf({ ownedByRequester: true })),
    );
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Edit bot details" }));
    await userEvent.click(page.getByRole("button", { name: "Save changes" }));
    await expect
      .element(page.getByText("You already have an active monster with that name. Choose another."))
      .toBeVisible();
  });

  it("refreshes bot data after the owner closes the editor", async () => {
    const recording = recordingClient(() => jsonReply(botOf({ ownedByRequester: true })));
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Edit bot details" }));
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(recording.requests.map((request) => request.method)).toEqual(["GET", "GET"]);
  });

  it("adds no empty description to an undescribed bot", async () => {
    const { container } = await open(recordingClient(() => jsonReply(botOf({ description: "" }))));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(container.querySelector(".bot-facts")?.textContent).not.toContain("undefined");
  });

  it("links to the bot it was forked from", async () => {
    const forkedFrom = { link: { itemId: "bot-0", handle: "bob" } };
    await open(recordingClient(() => jsonReply(botOf({ forkedFrom }))));
    const link = page.getByRole("link", { name: "Forked from bob" });
    await expect.element(link).toHaveAttribute("href", "/gallery/bot-0");
  });

  it("says the fork source is gone when it is unavailable", async () => {
    const forkedFrom = { unavailable: true };
    await open(recordingClient(() => jsonReply(botOf({ forkedFrom }))));
    await expect
      .element(page.getByText("forked from a bot that is no longer available"))
      .toBeVisible();
  });

  it("draws the monster from a local data image", async () => {
    const { container } = await open(recordingClient(() => jsonReply(botOf())));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    const sources = [...container.querySelectorAll("img")].map((image) => image.src);
    expect(sources.every((source) => source.startsWith("data:"))).toBe(true);
  });

  it("explains a failed load and retries on request", async () => {
    let healthy = false;
    const recording = recordingClient(() =>
      healthy ? jsonReply(botOf()) : failureReply("not-found", 404),
    );
    await open(recording);
    await expect.element(page.getByText("This monster could not be loaded.")).toBeVisible();
    healthy = true;
    await userEvent.click(page.getByRole("button", { name: "Try again" }));
    await expect.element(page.getByRole("heading", { level: 1, name: "Gloom" })).toBeVisible();
  });

  it("keeps a level-one heading on the page when the load fails", async () => {
    await open(recordingClient(() => failureReply("not-found", 404)));
    await expect
      .element(page.getByRole("heading", { level: 1, name: "Published monster" }))
      .toBeVisible();
  });

  it("starts a draft from the bot with no session and opens it in Battle", async () => {
    const recording = recordingClient(() => jsonReply(botOf()), signedOut);
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Start from this bot" }));
    await expect
      .poll(() => document.querySelector("[data-testid=where]")?.textContent)
      .toMatch(/^\/battle\?draft=.+/);
    expect(recording.requests.map((request) => request.method)).toEqual(["GET"]);
  });

  it("creates no draft and says so when the source is not public", async () => {
    const { source, ...withheld } = botOf();
    void source;
    await open(recordingClient(() => jsonReply(withheld)));
    await userEvent.click(page.getByRole("button", { name: "Start from this bot" }));
    await expect
      .element(page.getByText("That bot could not be copied. No draft was created."))
      .toBeVisible();
    expect(document.querySelector("[data-testid=where]")?.textContent).toBe("/");
  });

  it("sends a report with the chosen reason", async () => {
    const recording = recordingClient((_path, method) =>
      method === "POST" ? jsonReply({ reportId: "r1" }) : jsonReply(botOf()),
    );
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Report this bot" }));
    await userEvent.click(page.getByLabelText(/^Reason:/).element());
    await userEvent.click(page.getByRole("option", { name: "Copied from someone else" }));
    await userEvent.click(page.getByRole("button", { name: "Send report" }));
    await expect.element(page.getByText(/Report sent/)).toBeVisible();
    expect(recording.requests.at(-1)).toEqual({
      path: "/api/reports",
      method: "POST",
      body: { kind: "item", target: "bot-1", reason: "copied" },
    });
  });

  it("explains a duplicate report", async () => {
    const recording = recordingClient((_path, method) =>
      method === "POST" ? failureReply("report.duplicate", 409) : jsonReply(botOf()),
    );
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Report this bot" }));
    await userEvent.click(page.getByRole("button", { name: "Send report" }));
    await expect.element(page.getByText("You already reported this.")).toBeVisible();
  });

  it("asks a signed-out player to sign in instead of sending a report", async () => {
    const recording = recordingClient(() => jsonReply(botOf()), signedOut);
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Report this bot" }));
    await userEvent.click(page.getByRole("button", { name: "Send report" }));
    await expect.element(page.getByText(/Sign in again to use cloud features/)).toBeVisible();
    expect(recording.requests).toHaveLength(1);
  });
});
