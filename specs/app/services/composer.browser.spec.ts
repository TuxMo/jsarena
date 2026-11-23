import { specView } from "@specs/helpers/game/view";
import { javascript } from "@specs/helpers/platform/sandbox";
import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { AccountApi } from "@src/app/api/endpoints/account";
import { AuthApi } from "@src/app/api/endpoints/auth";
import type { Fetcher } from "@src/app/api/transport";
import { ServiceComposer } from "@src/app/services/composer";
import { LocalDraft } from "@src/core/storage/draft";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(disposeServices);

const VIEW = specView();
const APPEARANCE = {
  seed: 1,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};

describe("ServiceComposer", () => {
  it("connects to local storage", async () => {
    expect((await specServices()).storageAvailable).toBe(true);
  });
  it("offers JavaScript as the language strategies can be written in", async () => {
    expect((await specServices()).runtimes.languages()).toEqual(["javascript"]);
  });
  it("runs JavaScript strategies in the sandbox worker", async () => {
    const services = await specServices();
    const result = await services.runtimes.decide({
      strategy: javascript("function decide() { return { type: 'wait' }; }"),
      view: VIEW,
    });
    expect(result.decision).toEqual({ kind: "action", action: { type: "wait" } });
  });
  it("draws unsigned 32-bit entropy", async () => {
    const value = (await specServices()).entropy();
    expect(Number.isInteger(value) && value >= 0 && value < 2 ** 32).toBe(true);
  });
  it("creates distinct draft IDs", async () => {
    const services = await specServices();
    expect(services.newId()).not.toBe(services.newId());
  });
  it("reads the current time", async () => {
    const before = Date.now();
    expect((await specServices()).now()).toBeGreaterThanOrEqual(before);
  });
  it("shares one store between drafts, progress, settings, and profile", async () => {
    const services = await specServices();
    await services.settings.save({ motion: "reduced" });
    expect(await services.settings.load()).toEqual({ motion: "reduced" });
  });
});

describe("ServiceComposer without IndexedDB", () => {
  it("reports storage as unavailable", async () => {
    const services = await new ServiceComposer({ indexedDB: undefined }).compose();
    services.runtimes.dispose();
    expect(services.storageAvailable).toBe(false);
  });
});

describe("ServiceComposer with defaults", () => {
  it("opens the shared browser store", async () => {
    const services = await new ServiceComposer().compose();
    services.runtimes.dispose();
    expect(services.storageAvailable).toBe(true);
  });
});

function networkSpy() {
  return vi.fn<Fetcher>(async () => new Response("{}", { status: 200 }));
}

describe("ServiceComposer online parts", () => {
  it("shares one client that makes no session request while signed out", async () => {
    const fetcher = networkSpy();
    const services = await new ServiceComposer({
      storeName: `jsarena-spec-${crypto.randomUUID()}`,
      fetcher,
    }).compose();
    const outcome = await services.client.call(AccountApi.API.profile());
    services.runtimes.dispose();
    expect([outcome.isDelivered(), fetcher.mock.calls.length]).toEqual([false, 0]);
  });
  it("shares that client with the account, so a public call reaches the network", async () => {
    const fetcher = networkSpy();
    const services = await new ServiceComposer({
      storeName: `jsarena-spec-${crypto.randomUUID()}`,
      fetcher,
    }).compose();
    await services.client.call(AuthApi.API.current());
    services.runtimes.dispose();
    expect(fetcher.mock.calls.map(([path]) => path)).toEqual(["/api/auth/get-session"]);
  });
  it("reaches the network through the browser's fetch unless told otherwise", async () => {
    const browserFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("null"));
    const services = await new ServiceComposer({
      storeName: `jsarena-spec-${crypto.randomUUID()}`,
    }).compose();
    await services.client.call(AuthApi.API.current());
    services.runtimes.dispose();
    expect(browserFetch.mock.calls.map(([path]) => path)).toEqual(["/api/auth/get-session"]);
    browserFetch.mockRestore();
  });
  it("starts anonymous with a restorable account", async () => {
    const services = await specServices();
    expect(services.account.snapshot().state.isSignedIn()).toBe(false);
  });
  it("tells sync about a saved battle draft", async () => {
    const services = await specServices();
    const changed = vi.spyOn(services.sync, "changed");
    await services.drafts.saveBattleDraft(
      "one",
      LocalDraft.fresh(javascript("code"), APPEARANCE, 1).record(),
    );
    expect(changed).toHaveBeenCalledExactlyOnceWith("battle:one");
  });
  it("tells sync about a saved lesson draft", async () => {
    const services = await specServices();
    const changed = vi.spyOn(services.sync, "changed");
    await services.drafts.saveLearnDraft(
      "lesson",
      LocalDraft.fresh(javascript("code"), APPEARANCE, 1).record(),
    );
    expect(changed).toHaveBeenCalledExactlyOnceWith("learn:lesson:javascript");
  });
  it("tells sync about a completed lesson", async () => {
    const services = await specServices();
    const changed = vi.spyOn(services.sync, "changed");
    await services.progress.markCompleted({ id: "lesson", version: 2 }, "javascript");
    expect(changed).toHaveBeenCalledExactlyOnceWith("progress:lesson@2");
  });
  it("keeps a draft whose name sync cannot carry on this device only", async () => {
    const services = await specServices();
    const changed = vi.spyOn(services.sync, "changed");
    await services.drafts.saveBattleDraft(
      "not a valid name",
      LocalDraft.fresh(javascript("c"), APPEARANCE, 1).record(),
    );
    expect(changed).not.toHaveBeenCalled();
  });
});
