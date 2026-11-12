const DEFAULT_DATABASE = "jsarena";
const DATABASE_VERSION = 1;
const RECORDS = "records";

export type StoreOptions = {
  readonly name?: string;
  readonly factory?: IDBFactory | undefined;
};

export class LocalStore {
  readonly #database: IDBDatabase | undefined;

  private constructor(database: IDBDatabase | undefined) {
    this.#database = database;
  }

  static async open(options: StoreOptions = {}): Promise<LocalStore> {
    const factory = "factory" in options ? options.factory : browserFactory();
    const database =
      factory === undefined
        ? undefined
        : await openDatabase(factory, options.name ?? DEFAULT_DATABASE);
    return new LocalStore(database);
  }

  isAvailable(): boolean {
    return this.#database !== undefined;
  }

  async read(key: string): Promise<unknown> {
    const database = this.#database;
    return database === undefined ? undefined : get(database, key);
  }

  async write(key: string, value: unknown): Promise<boolean> {
    const database = this.#database;
    return database === undefined ? false : put(database, key, value);
  }
}

function browserFactory(): IDBFactory | undefined {
  try {
    return globalThis.indexedDB;
  } catch {
    return undefined;
  }
}

async function get(database: IDBDatabase, key: string): Promise<unknown> {
  try {
    const outcome = await settle(records(database, "readonly").get(key));
    return outcome.value;
  } catch {
    return undefined;
  }
}

async function put(database: IDBDatabase, key: string, value: unknown): Promise<boolean> {
  try {
    const transaction = database.transaction(RECORDS, "readwrite");
    transaction.objectStore(RECORDS).put(value, key);
    return await committed(transaction);
  } catch {
    return false;
  }
}

function committed(transaction: IDBTransaction): Promise<boolean> {
  return new Promise((resolve) => {
    transaction.oncomplete = () => resolve(true);
    transaction.onabort = () => resolve(false);
    transaction.onerror = () => resolve(false);
  });
}

function records(database: IDBDatabase, mode: IDBTransactionMode): IDBObjectStore {
  return database.transaction(RECORDS, mode).objectStore(RECORDS);
}

async function openDatabase(factory: IDBFactory, name: string): Promise<IDBDatabase | undefined> {
  const request = requestOpen(factory, name);
  const outcome = request === undefined ? undefined : await settleOpen(request);
  return outcome?.succeeded ? watched(outcome.value as IDBDatabase) : undefined;
}

function settleOpen(request: IDBOpenDBRequest): ReturnType<typeof settle<IDBDatabase>> {
  return new Promise((resolve) => {
    void settle(request).then(resolve);
    request.onblocked = () => {
      request.onsuccess = () => request.result.close();
      resolve({ succeeded: false });
    };
  });
}

function requestOpen(factory: IDBFactory, name: string): IDBOpenDBRequest | undefined {
  try {
    const request = factory.open(name, DATABASE_VERSION);
    request.onupgradeneeded = () => request.result.createObjectStore(RECORDS);
    return request;
  } catch {
    return undefined;
  }
}

function watched(database: IDBDatabase): IDBDatabase {
  database.onversionchange = () => database.close();
  return database;
}

function settle<Value>(
  request: IDBRequest<Value>,
): Promise<{ readonly succeeded: boolean; readonly value?: Value }> {
  return new Promise((resolve) => {
    request.onsuccess = () => resolve({ succeeded: true, value: request.result });
    request.onerror = (event) => {
      event.preventDefault();
      resolve({ succeeded: false });
    };
  });
}
