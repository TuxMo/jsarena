import { createContext, useContext } from "react";
import { LANGUAGES } from "../core/contracts/strategy";
import type { SourceSandbox } from "../core/sandbox/protocol";
import { spawnSandboxWorker } from "../core/sandbox/quickjs/spawn";
import { RuntimeRegistry } from "../core/sandbox/registry";
import { SandboxClient } from "../core/sandbox/worker/client";
import { DraftBook } from "../core/storage/draft-book";
import { LocalStore } from "../core/storage/local-store";
import { ProfileBook } from "../core/storage/profile";
import { ProgressBook } from "../core/storage/progress";
import { SettingsBook } from "../core/storage/settings";

export type Services = {
  readonly runtimes: RuntimeRegistry;
  readonly drafts: DraftBook;
  readonly progress: ProgressBook;
  readonly settings: SettingsBook;
  readonly profile: ProfileBook;
  readonly storageAvailable: boolean;
  readonly entropy: () => number;
  readonly now: () => number;
  readonly newId: () => string;
};

export type ServiceOptions = {
  readonly storeName?: string;
  readonly indexedDB?: IDBFactory | undefined;
};

export async function createServices(options: ServiceOptions = {}): Promise<Services> {
  const store = await LocalStore.open({
    ...(options.storeName === undefined ? {} : { name: options.storeName }),
    ...("indexedDB" in options ? { factory: options.indexedDB } : {}),
  });
  const entropy = () => crypto.getRandomValues(new Uint32Array(1))[0] as number;
  return {
    runtimes: new RuntimeRegistry(
      new Map<string, () => SourceSandbox>([
        [LANGUAGES.javascript, () => new SandboxClient(spawnSandboxWorker)],
      ]),
    ),
    drafts: new DraftBook(store),
    progress: new ProgressBook(store),
    settings: new SettingsBook(store),
    profile: new ProfileBook(store, entropy),
    storageAvailable: store.isAvailable(),
    entropy,
    now: () => Date.now(),
    newId: () => crypto.randomUUID(),
  };
}

export const ServicesContext = createContext<Services | undefined>(undefined);

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (services === undefined) {
    throw new Error("Services are not available outside the app");
  }
  return services;
}
