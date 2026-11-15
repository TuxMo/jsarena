export type StoreOptions = {
  readonly name?: string;
  readonly factory?: IDBFactory | undefined;
};
type Outcome<Value> = { readonly succeeded: boolean; readonly value?: Value };
class StoreSchema {
  static readonly CURRENT = new StoreSchema("records", 1);
  private constructor(
    private readonly records: string,
    private readonly version: number,
  ) {}
  open(factory: IDBFactory, name: string): IDBOpenDBRequest {
    const request = factory.open(name, this.version);
    request.onupgradeneeded = () => this.create(request);
    return request;
  }
  private create(request: IDBOpenDBRequest): void {
    const database = request.result;
    database.createObjectStore(this.records);
  }
  transaction(database: IDBDatabase, mode: IDBTransactionMode): IDBTransaction {
    return database.transaction(this.records, mode);
  }
  write(database: IDBDatabase, key: string, value: unknown): IDBTransaction {
    const transaction = this.transaction(database, "readwrite");
    this.store(transaction).put(value, key);
    return transaction;
  }
  store(transaction: IDBTransaction): IDBObjectStore {
    return transaction.objectStore(this.records);
  }
}
class StoreRequest<Value> {
  constructor(private readonly request: IDBRequest<Value>) {}
  settled(): Promise<Outcome<Value>> {
    return new Promise((resolve) => {
      this.request.onsuccess = () => resolve({ succeeded: true, value: this.request.result });
      this.request.onerror = (event) => {
        event.preventDefault();
        resolve({ succeeded: false });
      };
    });
  }
}
class StoreDatabase {
  constructor(private readonly database: IDBDatabase) {}
  async get(key: string): Promise<unknown> {
    try {
      const outcome = await new StoreRequest(this.store("readonly").get(key)).settled();
      return outcome.value;
    } catch {
      return undefined;
    }
  }
  async keys(): Promise<readonly string[]> {
    try {
      const outcome = await new StoreRequest(this.store("readonly").getAllKeys()).settled();
      const keys = outcome.value ?? [];
      return keys.filter((key): key is string => typeof key === "string");
    } catch {
      return [];
    }
  }
  async put(key: string, value: unknown): Promise<boolean> {
    try {
      const transaction = StoreSchema.CURRENT.write(this.database, key, value);
      return await this.committed(transaction);
    } catch {
      return false;
    }
  }
  private store(mode: IDBTransactionMode): IDBObjectStore {
    const schema = StoreSchema.CURRENT;
    return schema.store(schema.transaction(this.database, mode));
  }
  private committed(transaction: IDBTransaction): Promise<boolean> {
    return new Promise((resolve) => {
      transaction.oncomplete = () => resolve(true);
      transaction.onabort = () => resolve(false);
      transaction.onerror = () => resolve(false);
    });
  }
}
class StoreOpening {
  constructor(
    private readonly factory: IDBFactory,
    private readonly name: string,
  ) {}
  async database(): Promise<StoreDatabase | undefined> {
    const request = this.request();
    const outcome = request === undefined ? undefined : await this.settled(request);
    return outcome?.succeeded ? this.watched(outcome.value as IDBDatabase) : undefined;
  }
  private request(): IDBOpenDBRequest | undefined {
    try {
      return StoreSchema.CURRENT.open(this.factory, this.name);
    } catch {
      return undefined;
    }
  }
  private settled(request: IDBOpenDBRequest): Promise<Outcome<IDBDatabase>> {
    return new Promise((resolve) => {
      const settling = new StoreRequest(request).settled();
      void settling.then(resolve);
      request.onblocked = () => {
        request.onsuccess = () => this.closed(request);
        resolve({ succeeded: false });
      };
    });
  }
  private closed(request: IDBOpenDBRequest): void {
    const database = request.result;
    database.close();
  }
  private watched(database: IDBDatabase): StoreDatabase {
    database.onversionchange = () => database.close();
    return new StoreDatabase(database);
  }
}
class BrowserFactory {
  constructor(private readonly options: StoreOptions) {}
  factory(): IDBFactory | undefined {
    return "factory" in this.options ? this.options.factory : this.browser();
  }
  private browser(): IDBFactory | undefined {
    try {
      return globalThis.indexedDB;
    } catch {
      return undefined;
    }
  }
}
export class LocalStore {
  private static readonly DEFAULT_DATABASE = "jsarena";
  readonly #database: StoreDatabase | undefined;
  private constructor(database: StoreDatabase | undefined) {
    this.#database = database;
  }
  static async open(options: StoreOptions = {}): Promise<LocalStore> {
    const factory = new BrowserFactory(options).factory();
    const name = options.name ?? LocalStore.DEFAULT_DATABASE;
    const opening = factory === undefined ? undefined : new StoreOpening(factory, name);
    return new LocalStore(await opening?.database());
  }
  isAvailable(): boolean {
    return this.#database !== undefined;
  }
  async read(key: string): Promise<unknown> {
    return this.#database?.get(key);
  }
  async write(key: string, value: unknown): Promise<boolean> {
    return (await this.#database?.put(key, value)) ?? false;
  }
  async keys(): Promise<readonly string[]> {
    return (await this.#database?.keys()) ?? [];
  }
}
