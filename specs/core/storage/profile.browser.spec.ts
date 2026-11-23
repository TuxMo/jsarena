import { AppearanceGenerator } from "@src/core/appearance/generator";
import { LocalStore } from "@src/core/storage/local-store";
import { ProfileBook } from "@src/core/storage/profile";
import { describe, expect, it } from "vitest";

async function store(): Promise<LocalStore> {
  return LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
}

describe("ProfileBook", () => {
  it("creates the player's appearance from entropy on first use", async () => {
    const appearance = await new ProfileBook(await store(), () => 1234).appearance();
    expect(appearance).toEqual(AppearanceGenerator.CURRENT.create(1234));
  });

  it("keeps the same appearance on later visits", async () => {
    const shared = await store();
    await new ProfileBook(shared, () => 1234).appearance();
    expect(await new ProfileBook(shared, () => 9999).appearance()).toEqual(
      AppearanceGenerator.CURRENT.create(1234),
    );
  });

  it("saves a chosen appearance as the new default", async () => {
    const shared = await store();
    const profile = new ProfileBook(shared, () => 1);
    await profile.saveAppearance({
      seed: 77,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    });
    expect(await profile.appearance()).toEqual({
      seed: 77,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    });
  });

  it("replaces a damaged profile with a fresh appearance", async () => {
    const shared = await store();
    await shared.write("profile", { schemaVersion: 1, appearance: { seed: "bad" } });
    expect(await new ProfileBook(shared, () => 55).appearance()).toEqual(
      AppearanceGenerator.CURRENT.create(55),
    );
  });

  it("gives every caller the same new appearance when asked at the same moment", async () => {
    let draws = 0;
    const profile = new ProfileBook(await store(), () => {
      draws += 1;
      return draws * 1000;
    });
    const [first, second] = await Promise.all([profile.appearance(), profile.appearance()]);
    expect([first, second, draws]).toEqual([first, first, 1]);
  });

  it("keeps entropy within the 32-bit seed range", async () => {
    expect((await new ProfileBook(await store(), () => 2 ** 32 + 3).appearance()).seed).toBe(3);
  });
  it("tries again after a lookup that failed", async () => {
    const shared = await store();
    const read = shared.read.bind(shared);
    let calls = 0;
    const flaky = Object.assign(Object.create(shared), {
      read: (key: string) => (++calls === 1 ? Promise.reject(new Error("busy")) : read(key)),
      write: shared.write.bind(shared),
    }) as LocalStore;
    const profile = new ProfileBook(flaky, () => 77);
    await expect(profile.appearance()).rejects.toThrow("busy");
    expect(await profile.appearance()).toEqual(AppearanceGenerator.CURRENT.create(77));
  });

  it("ignores a profile written by a different schema version", async () => {
    const shared = await store();
    await shared.write("profile", {
      schemaVersion: 0,
      appearance: {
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
    });
    expect((await new ProfileBook(shared, () => 9).appearance()).seed).toBe(9);
  });
});
