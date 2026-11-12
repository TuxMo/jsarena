import { LocalStore } from "@src/core/storage/local-store";
import { SettingsBook } from "@src/core/storage/settings";
import { describe, expect, it } from "vitest";

async function settingsBook(): Promise<{ settings: SettingsBook; store: LocalStore }> {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  return { settings: new SettingsBook(store), store };
}

describe("SettingsBook", () => {
  it("follows the system motion preference by default", async () => {
    const { settings } = await settingsBook();
    expect(await settings.load()).toEqual({ motion: "system" });
  });

  it("remembers a chosen motion preference", async () => {
    const { settings } = await settingsBook();
    await settings.save({ motion: "reduced" });
    expect(await settings.load()).toEqual({ motion: "reduced" });
  });

  it("falls back to the default for an unknown stored preference", async () => {
    const { settings, store } = await settingsBook();
    await store.write("settings", { schemaVersion: 1, motion: "sideways" });
    expect(await settings.load()).toEqual({ motion: "system" });
  });
  it("ignores settings written by a different schema version", async () => {
    const { settings, store } = await settingsBook();
    await store.write("settings", { schemaVersion: 0, motion: "reduced" });
    expect(await settings.load()).toEqual({ motion: "system" });
  });
});
