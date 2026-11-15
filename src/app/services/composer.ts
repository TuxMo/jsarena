import { Language } from "../../core/contracts/strategy";
import type { LanguageRuntimes } from "../../core/sandbox/strategy";
import { LocalStore, type StoreOptions } from "../../core/storage/local-store";
import { ProfileBook } from "../../core/storage/profile";
import { SettingsBook } from "../../core/storage/settings";
import type { Fetcher } from "../api/transport";
import { AccountParts } from "./account-parts";
import { DeferredRuntimes } from "./deferred-runtimes";
import { SaveParts } from "./save-parts";
import type { Services } from "./services";

export type ServiceOptions = {
  readonly storeName?: string;
  readonly indexedDB?: IDBFactory | undefined;
  readonly fetcher?: Fetcher;
};

export class ServiceComposer {
  constructor(private readonly options: ServiceOptions = {}) {}
  async compose(): Promise<Services> {
    const store = await LocalStore.open(this.storeOptions());
    const { client, account } = new AccountParts(store, this.fetcher()).assemble();
    const entropy = () => crypto.getRandomValues(new Uint32Array(1))[0] as number;
    const now = () => Date.now();
    return {
      runtimes: this.runtimes(),
      client,
      account,
      ...new SaveParts(store, client).assemble(now),
      settings: new SettingsBook(store),
      profile: new ProfileBook(store, entropy),
      storageAvailable: store.isAvailable(),
      entropy,
      now,
      newId: () => crypto.randomUUID(),
    };
  }
  private fetcher(): Fetcher {
    return this.options.fetcher ?? ((path, requestInit) => fetch(path, requestInit));
  }
  private storeOptions(): StoreOptions {
    const { storeName, ...rest } = this.options;
    const named: StoreOptions = storeName === undefined ? {} : { name: storeName };
    return "indexedDB" in rest ? { ...named, factory: rest.indexedDB } : named;
  }
  private runtimes(): DeferredRuntimes {
    return new DeferredRuntimes([Language.JAVASCRIPT.name], () => this.#registry());
  }
  async #registry(): Promise<LanguageRuntimes> {
    const [{ RuntimeRegistry }, { SandboxClient }, { SandboxWorkerFactory }] = await Promise.all([
      import("../../core/sandbox/registry"),
      import("../../core/sandbox/worker/client"),
      import("../../core/sandbox/quickjs/spawn"),
    ]);
    const sandbox = () => new SandboxClient(new SandboxWorkerFactory());
    return new RuntimeRegistry(new Map([[Language.JAVASCRIPT.name, sandbox]]));
  }
}
