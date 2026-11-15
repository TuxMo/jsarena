import { Deadline } from "./deadline";
import { FailedRequest } from "./failed-request";
import { ApiFailure } from "./failure";
export type Fetcher = (path: string, requestInit: RequestInit) => Promise<Response>;
export type ExchangeRequest = { readonly path: string; readonly requestInit: RequestInit };
class JsonBody {
  constructor(private readonly text: string) {}
  parsed(): unknown {
    try {
      return JSON.parse(this.text);
    } catch {
      return undefined;
    }
  }
}
export class Exchange {
  private static readonly FIRST_SUCCESS = 200;
  private static readonly LAST_SUCCESS = 299;
  constructor(
    readonly status: number,
    readonly payload: unknown,
  ) {}
  static async of(response: Response): Promise<Exchange> {
    return new Exchange(response.status, new JsonBody(await response.text()).parsed());
  }
  isSuccess(): boolean {
    return this.status >= Exchange.FIRST_SUCCESS && this.status <= Exchange.LAST_SUCCESS;
  }
}
export class Transport {
  constructor(private readonly fetcher: Fetcher) {}
  async exchange(request: ExchangeRequest, timeoutMilliseconds: number): Promise<Exchange> {
    const deadline = new Deadline(timeoutMilliseconds);
    try {
      return await Promise.race([this.read(request, deadline.signal()), deadline.expiry()]);
    } finally {
      deadline.cancel();
    }
  }
  private async read(request: ExchangeRequest, signal: AbortSignal): Promise<Exchange> {
    const requestInit = { ...request.requestInit, signal };
    try {
      return await Exchange.of(await this.fetcher(request.path, requestInit));
    } catch {
      throw new FailedRequest(ApiFailure.UNREACHABLE);
    }
  }
}
