import { FailedRequest } from "./failed-request";
import { ApiFailure } from "./failure";
export class RequestTimeout {
  static readonly STANDARD = new RequestTimeout(5000);
  static readonly PATIENT = new RequestTimeout(10000);
  private constructor(private readonly span: number) {}
  milliseconds(): number {
    return this.span;
  }
}
export class Expiry {
  readonly promise: Promise<never>;
  readonly #timer: ReturnType<typeof setTimeout>;
  constructor(timeoutMilliseconds: number, expire: () => void) {
    const slot = Promise.withResolvers<never>();
    this.promise = slot.promise;
    this.#timer = setTimeout(() => {
      expire();
      slot.reject(new FailedRequest(ApiFailure.TIMED_OUT));
    }, timeoutMilliseconds);
  }
  cancel(): void {
    clearTimeout(this.#timer);
  }
}
export class Deadline {
  readonly #controller = new AbortController();
  readonly #expiry: Expiry;
  constructor(timeoutMilliseconds: number) {
    this.#expiry = new Expiry(timeoutMilliseconds, () => this.#controller.abort());
  }
  signal(): AbortSignal {
    return this.#controller.signal;
  }
  expiry(): Promise<never> {
    return this.#expiry.promise;
  }
  cancel(): void {
    this.#expiry.cancel();
  }
}
