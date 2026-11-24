import {
  failureReply,
  jsonReply,
  type Recording,
  recordingClient,
} from "@specs/features/gallery/fixtures/bots";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { LocalDraft } from "@src/core/storage/draft";
import { PublishDialog } from "@src/features/gallery/publish/publish-dialog";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const WAITING = 'function decide() { return { type: "wait" }; }';
const appearance = {
  seed: 9,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};

const draftOf = (source: string) =>
  LocalDraft.fresh({ language: "javascript", source }, appearance, 1).record();

const published = () => jsonReply({ itemId: "item-7", revision: 1 });

type Setup = { readonly recording: Recording; readonly onClose: () => void };

async function open(draft = draftOf(WAITING), answer = published): Promise<Setup> {
  const recording = recordingClient(answer);
  const onClose = vi.fn();
  await renderInApp(<PublishDialog client={recording.client} draft={draft} onClose={onClose} />);
  return { recording, onClose };
}

async function confirm(name = "Gloom") {
  await userEvent.fill(page.getByRole("textbox", { name: "Monster name" }), name);
  await userEvent.click(page.getByRole("button", { name: "Publish" }));
}

describe("PublishDialog", () => {
  it("opens with a visible generated monster name that can be renamed", async () => {
    await open();
    const field = page.getByRole("textbox", { name: "Monster name" });
    await expect.element(field).not.toHaveValue("");
    await userEvent.fill(field, "Lantern Warden");
    await expect.element(field).toHaveValue("Lantern Warden");
  });

  it("warns that the source is readable before any request is sent", async () => {
    const { recording } = await open();
    await expect
      .element(page.getByText(/Anyone can read the code of a published monster/))
      .toBeVisible();
    expect(recording.requests).toEqual([]);
  });

  it("sends the draft only after the player confirms", async () => {
    const { recording } = await open();
    await confirm();
    await expect.element(page.getByText(/Published\./)).toBeVisible();
    expect(recording.requests).toHaveLength(1);
  });

  it("publishes the chosen draft version, its monster, and a public visibility", async () => {
    const { recording } = await open();
    await confirm("Gloom");
    await expect.element(page.getByText(/Published\./)).toBeVisible();
    expect(recording.requests[0]).toMatchObject({
      path: "/api/published",
      method: "POST",
      body: {
        language: "javascript",
        source: WAITING,
        displayName: "Gloom",
        description: "",
        appearance,
        forkSource: null,
        visibility: "public",
      },
    });
  });

  it("publishes the optional description", async () => {
    const { recording } = await open();
    await userEvent.fill(
      page.getByRole("textbox", { name: "Description (optional)" }),
      "Waits beside the exit.",
    );
    await confirm("Gloom");
    await expect.element(page.getByText(/Published\./)).toBeVisible();
    expect(recording.requests[0]?.body).toMatchObject({
      displayName: "Gloom",
      description: "Waits beside the exit.",
    });
  });

  it("sends the draft's fork source", async () => {
    const forked = LocalDraft.of(draftOf(WAITING))
      .withFork({ itemId: "bot-0", revision: 3 })
      .record();
    const { recording } = await open(forked);
    await confirm();
    await expect.element(page.getByText(/Published\./)).toBeVisible();
    expect(recording.requests[0]?.body).toMatchObject({
      forkSource: { itemId: "bot-0", revision: 3 },
    });
  });

  it("links to the published monster once it is published", async () => {
    await open();
    await confirm();
    const link = page.getByRole("link", { name: "View your published monster" });
    await expect.element(link).toHaveAttribute("href", "/gallery/item-7");
  });

  it.each([
    ["a strategy that cannot run", "function decide( {", /could not run/],
    ["a strategy that runs out of time", "function decide() { while (true) {} }", /sandbox limit/],
    [
      "a strategy that returns an unknown action",
      'function decide() { return { type: "fly" }; }',
      /action the arena does not accept/,
    ],
  ])("sends nothing and names the failed check for %s", async (_description, source, message) => {
    void _description;
    const { recording } = await open(draftOf(source));
    await confirm();
    await expect.element(page.getByRole("alert").getByText(message)).toBeVisible();
    expect(recording.requests).toEqual([]);
  });

  it("explains a refusal from the service and keeps the dialog open", async () => {
    await open(draftOf(WAITING), () => failureReply("publish.duplicate", 409));
    await confirm();
    await expect
      .element(page.getByText("This code is already published. Your draft is kept."))
      .toBeVisible();
  });

  it("states how long to wait after a rate limit", async () => {
    const limited = () =>
      jsonReply({ error: { code: "rate.limited", retryAfterSeconds: 30 } }, 429);
    await open(draftOf(WAITING), limited);
    await confirm();
    await expect.element(page.getByText(/Try again in 30 seconds/)).toBeVisible();
  });

  it("closes without sending anything when the player cancels", async () => {
    const { recording, onClose } = await open();
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(recording.requests).toEqual([]);
  });
});
