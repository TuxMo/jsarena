import { Anonymous, SignedIn } from "@src/app/account/session/state";
import { ApiClient } from "@src/app/api/client";
import { RequestTimeout } from "@src/app/api/deadline";
import { Endpoint, type EndpointTerms } from "@src/app/api/endpoint";
import { ApiFailure } from "@src/app/api/failure";
import { AccountId } from "@src/core/identity/account-id";
import { ByteSize } from "@src/core/limits/byte-size";
import { ExactShape } from "@src/core/shape/exact";
import { StringShape } from "@src/core/shape/text";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const greeting = new ExactShape({ greeting: new StringShape(ByteSize.bytes(16)) });
const signedIn = SignedIn.entering(AccountId.parse("u1"));
const signedOut = new Anonymous();

const read = (
  access: "session" | "public",
  timeoutMilliseconds: number = RequestTimeout.STANDARD.milliseconds(),
): Endpoint<unknown> =>
  new Endpoint({ method: "GET", path: "/api/thing", access, timeoutMilliseconds }, greeting);

const answer = (status: number, body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

describe("ApiClient", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("makes no request to a session route while signed out", async () => {
    const fetcher = vi.fn();
    const outcome = await new ApiClient(signedOut, fetcher).call(read("session"));
    expect(fetcher).not.toHaveBeenCalled();
    expect([outcome.isDelivered(), outcome.failure()]).toEqual([
      false,
      ApiFailure.of("auth.required"),
    ]);
  });

  it("sends a public route while signed out", async () => {
    const fetcher = vi.fn(() => answer(200, { greeting: "hi" }));
    const outcome = await new ApiClient(signedOut, fetcher).call(read("public"));
    expect([outcome.isDelivered(), outcome.value()]).toEqual([true, { greeting: "hi" }]);
  });

  it("sends the session cookie on the same origin only", async () => {
    const fetcher = vi.fn(() => answer(200, { greeting: "hi" }));
    await new ApiClient(signedIn, fetcher).call(read("session"));
    const [path, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(path).toBe("/api/thing");
    expect(init).toMatchObject({ method: "GET", credentials: "same-origin" });
  });

  it("sends a JSON body with its content type", async () => {
    const fetcher = vi.fn(() => answer(200, { greeting: "hi" }));
    const terms: EndpointTerms = {
      ...read("session").terms,
      method: "PUT",
      body: { handle: "ada" },
    };
    const write = new Endpoint(terms, greeting);
    await new ApiClient(signedIn, fetcher).call(write);
    const [, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.body).toBe('{"handle":"ada"}');
    expect(init.headers).toEqual({ "content-type": "application/json" });
  });

  it("sends no body and no content type for a read", async () => {
    const fetcher = vi.fn(() => answer(200, { greeting: "hi" }));
    await new ApiClient(signedIn, fetcher).call(read("session"));
    const [, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.body).toBeUndefined();
    expect(init.headers).toEqual({});
  });

  it("rejects a response that fails the shared shape", async () => {
    const fetcher = vi.fn(() => answer(200, { greeting: "hi", extra: 1 }));
    const outcome = await new ApiClient(signedIn, fetcher).call(read("public"));
    expect([outcome.isDelivered(), outcome.failure()]).toEqual([
      false,
      ApiFailure.of("response.invalid"),
    ]);
  });

  it("rejects a success response that is not JSON", async () => {
    const fetcher = vi.fn(() => Promise.resolve(new Response("<html>", { status: 200 })));
    const outcome = await new ApiClient(signedIn, fetcher).call(read("public"));
    expect([outcome.isDelivered(), outcome.failure()]).toEqual([
      false,
      ApiFailure.of("response.invalid"),
    ]);
  });

  it("maps an error envelope to a failure with the wait time", async () => {
    const body = { error: { code: "rate.limited", retryAfterSeconds: 30 } };
    const fetcher = vi.fn(() => answer(429, body));
    const outcome = await new ApiClient(signedIn, fetcher).call(read("session"));
    expect([outcome.isDelivered(), outcome.failure()]).toEqual([
      false,
      ApiFailure.of("rate.limited", 30),
    ]);
  });

  it("maps an error envelope without a wait time", async () => {
    const fetcher = vi.fn(() => answer(409, { error: { code: "handle.taken" } }));
    const outcome = await new ApiClient(signedIn, fetcher).call(read("session"));
    expect([outcome.isDelivered(), outcome.failure()]).toEqual([
      false,
      ApiFailure.of("handle.taken"),
    ]);
  });

  it("does not trust an error body with extra fields", async () => {
    const fetcher = vi.fn(() => answer(500, { error: { code: "x", stack: "s" } }));
    const outcome = await new ApiClient(signedIn, fetcher).call(read("public"));
    expect([outcome.isDelivered(), outcome.failure()]).toEqual([
      false,
      ApiFailure.of("response.invalid"),
    ]);
  });

  it("reports a network failure as unreachable", async () => {
    const fetcher = vi.fn(() => Promise.reject(new TypeError("offline")));
    const outcome = await new ApiClient(signedIn, fetcher).call(read("public"));
    expect([outcome.isDelivered(), outcome.failure()]).toEqual([
      false,
      ApiFailure.of("network.unreachable"),
    ]);
  });

  it("lets a programmer error in response parsing surface instead of reporting unreachable", async () => {
    const broken = {
      parse: () => {
        throw new RangeError("bug");
      },
    };
    const endpoint = new Endpoint(read("public").terms, broken as unknown as typeof greeting);
    const fetcher = vi.fn(() => answer(200, { greeting: "hi" }));
    await expect(new ApiClient(signedIn, fetcher).call(endpoint)).rejects.toThrow("bug");
  });
  it("times out after 5 seconds by default and not before", async () => {
    const fetcher = vi.fn(() => new Promise<Response>(() => undefined));
    const pending = new ApiClient(signedIn, fetcher).call(read("public"));
    await vi.advanceTimersByTimeAsync(4999);
    const early = await Promise.race([pending, Promise.resolve("waiting")]);
    await vi.advanceTimersByTimeAsync(1);
    expect(early).toBe("waiting");
    const outcome = await pending;
    expect([outcome.isDelivered(), outcome.failure()]).toEqual([
      false,
      ApiFailure.of("network.timeout"),
    ]);
  });

  it("allows 10 seconds for a patient request", async () => {
    const fetcher = vi.fn(() => new Promise<Response>(() => undefined));
    const pending = new ApiClient(signedIn, fetcher).call(
      read("public", RequestTimeout.PATIENT.milliseconds()),
    );
    await vi.advanceTimersByTimeAsync(9999);
    const early = await Promise.race([pending, Promise.resolve("waiting")]);
    await vi.advanceTimersByTimeAsync(1);
    expect(early).toBe("waiting");
    const outcome = await pending;
    expect([outcome.isDelivered(), outcome.failure().code]).toEqual([false, "network.timeout"]);
  });

  it("aborts the request when the time runs out", async () => {
    const fetcher = vi.fn(
      (_path: string, _init: RequestInit) => new Promise<Response>(() => undefined),
    );
    const pending = new ApiClient(signedIn, fetcher).call(read("public"));
    await vi.advanceTimersByTimeAsync(RequestTimeout.STANDARD.milliseconds());
    await pending;
    expect(fetcher.mock.calls[0]?.[1].signal?.aborted).toBe(true);
  });

  it("times out a response whose body never arrives", async () => {
    const stalled = new Response(new ReadableStream({ start: () => undefined }), { status: 200 });
    const fetcher = vi.fn(() => Promise.resolve(stalled));
    const pending = new ApiClient(signedIn, fetcher).call(read("public"));
    await vi.advanceTimersByTimeAsync(RequestTimeout.STANDARD.milliseconds());
    const outcome = await pending;
    expect([outcome.isDelivered(), outcome.failure().code]).toEqual([false, "network.timeout"]);
  });

  it("leaves no timer running after an answer", async () => {
    const fetcher = vi.fn(() => answer(200, { greeting: "hi" }));
    await new ApiClient(signedIn, fetcher).call(read("public"));
    expect(vi.getTimerCount()).toBe(0);
  });
});
