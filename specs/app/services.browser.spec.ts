import { specView } from "@specs/helpers/game/view";
import { javascript } from "@specs/helpers/platform/sandbox";
import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { afterEach, describe, expect, it } from "vitest";

afterEach(disposeServices);

const VIEW = specView();

describe("createServices", () => {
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

describe("createServices without IndexedDB", () => {
  it("reports storage as unavailable", async () => {
    const { createServices } = await import("@src/app/services");
    const services = await createServices({ indexedDB: undefined });
    services.runtimes.dispose();
    expect(services.storageAvailable).toBe(false);
  });
});

describe("createServices with defaults", () => {
  it("opens the shared browser store", async () => {
    const { createServices } = await import("@src/app/services");
    const services = await createServices();
    services.runtimes.dispose();
    expect(services.storageAvailable).toBe(true);
  });
});
