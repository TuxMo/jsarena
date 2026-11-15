export type FakeBehavior =
  | "abort-writes"
  | "fail-writes"
  | "throw-on-open"
  | "block-open"
  | "block-then-open"
  | "throw-on-transaction";

type Handlers = {
  onsuccess?: () => void;
  onerror?: (event: Event) => void;
  onblocked?: () => void;
};

class FakeRequest implements Handlers {
  onsuccess?: () => void;
  onerror?: (event: Event) => void;
  onblocked?: () => void;
  onupgradeneeded?: () => void;
  constructor(readonly result: unknown) {}
}

class FakeTransaction {
  oncomplete?: () => void;
  onabort?: () => void;
  onerror?: () => void;
  constructor(private readonly behavior: FakeBehavior | undefined) {}

  objectStore() {
    return {
      put: () =>
        this.behavior === "fail-writes"
          ? this.#failed()
          : this.#settled(this.behavior === "abort-writes"),
      get: () => this.#settled(false),
      getAllKeys: () => this.#settled(false),
    };
  }

  #failed(): FakeRequest {
    queueMicrotask(() => this.onerror?.());
    return new FakeRequest(undefined);
  }

  #settled(abort: boolean): FakeRequest {
    const request = new FakeRequest(undefined);
    queueMicrotask(() => {
      request.onsuccess?.();
      queueMicrotask(() => (abort ? this.onabort?.() : this.oncomplete?.()));
    });
    return request;
  }
}

class FakeDatabase {
  onversionchange?: () => void;
  closed = false;
  constructor(private readonly behavior: FakeBehavior | undefined) {}

  transaction(): FakeTransaction {
    if (this.behavior === "throw-on-transaction") {
      throw new DOMException("The database connection is closing.", "InvalidStateError");
    }
    return new FakeTransaction(this.behavior);
  }

  createObjectStore(): void {}

  close(): void {
    this.closed = true;
  }
}

export type FakeIndexedDB = { readonly factory: IDBFactory; readonly database: FakeDatabase };

function opening(behavior: FakeBehavior | undefined, request: FakeRequest): void {
  const blocked = behavior === "block-open" || behavior === "block-then-open";
  if (blocked) {
    request.onblocked?.();
  }
  if (behavior !== "block-open") {
    queueMicrotask(() => request.onsuccess?.());
  }
}

export function fakeIndexedDB(behavior?: FakeBehavior): FakeIndexedDB {
  const database = new FakeDatabase(behavior);
  const factory = {
    open: () => {
      if (behavior === "throw-on-open") {
        throw new DOMException("Storage is blocked.", "SecurityError");
      }
      const request = new FakeRequest(database);
      queueMicrotask(() => opening(behavior, request));
      return request;
    },
  };
  return { factory: factory as unknown as IDBFactory, database };
}
