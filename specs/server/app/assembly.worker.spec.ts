import { env } from "cloudflare:workers";
import { AccountId } from "@src/core/identity/account-id";
import { BodyLimit } from "@src/core/limits/body-limit";
import { ByteSize } from "@src/core/limits/byte-size";
import { ExactShape } from "@src/core/shape/exact";
import { NumberBounds, NumberShape } from "@src/core/shape/numbers";
import { Rejected } from "@src/core/shape/result";
import { StringShape } from "@src/core/shape/text";
import { OptionalSession } from "@src/server/app/access/optional-session";
import { OwnerOnly } from "@src/server/app/access/owner-only";
import type { Guard } from "@src/server/app/access/policy";
import { PublicAccess } from "@src/server/app/access/public";
import { RequiredSession } from "@src/server/app/access/required-session";
import { ApplicationAssembly } from "@src/server/app/assembly";
import { type Endpoint, Endpoints } from "@src/server/app/endpoints";
import { FailureReporter } from "@src/server/app/failure-reporter";
import { NoBodyShape } from "@src/server/app/route/empty-input";
import { Route } from "@src/server/app/route/route";
import type { RouteInput, RouteSpec } from "@src/server/app/route/spec";
import { ServerLogger } from "@src/server/logging/logger";
import { ApiError } from "@src/server/problems/api-error";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const ORIGIN = "https://jsarena.test";
const SAME_ORIGIN = { Origin: ORIGIN, "Content-Type": "application/json" };
const SUBJECT = "player-1";
const SMALL = BodyLimit.SMALL;
const GENERIC_FAILURE = { error: { code: "internal" } };

const nameShape = new ExactShape({ name: new StringShape(ByteSize.bytes(8)) });
const idShape = new ExactShape({ id: new StringShape(ByteSize.bytes(8)) });
const pageShape = new ExactShape({ page: new StringShape(ByteSize.bytes(4)) });
const echoShape = new ExactShape({ echoed: new StringShape(ByteSize.bytes(8)) });
const countShape = new ExactShape({ count: new NumberShape(NumberBounds.between(0, 9)) });
const allow: Guard = { principalOf: async () => AccountId.parse(SUBJECT) };
const deny: Guard = { principalOf: async () => undefined };

const baseRoute: RouteSpec<{ name: string }, { page: string }, { id: string }, { echoed: string }> =
  {
    method: "PUT",
    path: "/api/things/:id",
    access: new PublicAccess(),
    ceiling: SMALL,
    body: nameShape,
    query: pageShape,
    params: idShape,
    response: echoShape,
    async handle({ body, params }) {
      return { echoed: `${params.id}:${body.name}` };
    },
  };

type Overrides = Partial<RouteSpec<unknown, unknown, unknown, unknown>>;

function route(overrides: Overrides = {}) {
  return new Route<unknown, unknown, unknown, unknown>({ ...baseRoute, ...overrides });
}

function appWith(routes: Endpoint[], sink: (line: string) => unknown = () => undefined) {
  const reporter = FailureReporter.standard(ServerLogger.writingTo(sink).logger());
  const app = new ApplicationAssembly(new Endpoints(routes), reporter).build();
  return (path: string, init: RequestInit = {}) =>
    app.fetch(new Request(`${ORIGIN}${path}`, init), env);
}

function put(body: string, headers: Record<string, string> = SAME_ORIGIN): RequestInit {
  return { method: "PUT", body, headers };
}

describe("ApplicationAssembly pipeline", () => {
  it("answers a valid request with the validated handler output", async () => {
    const send = appWith([route()]);
    const response = await send("/api/things/a1?page=2", put('{"name":"bot"}'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ echoed: "a1:bot" });
  });

  it("rejects an unknown body key as shape.invalid and never runs the handler", async () => {
    let ran = false;
    const handle = async () => {
      ran = true;
      return { echoed: "x" };
    };
    const send = appWith([route({ handle })]);
    const response = await send("/api/things/a1?page=2", put('{"name":"bot","extra":1}'));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: { code: "shape.invalid" } });
    expect(ran).toBe(false);
  });

  it("answers shape.invalid for a rejection code no shape problem is declared for", async () => {
    const stranger = { name: "unknown.code", equals: () => false };
    const body = { parse: () => new Rejected(stranger) };
    const response = await appWith([route({ body })])("/api/things/a1?page=2", put("{}"));
    expect(await response.json()).toEqual({ error: { code: "shape.invalid" } });
  });
  it("rejects a body that is not JSON", async () => {
    const response = await appWith([route()])("/api/things/a1?page=2", put("{nope"));
    expect(response.status).toBe(400);
  });

  it("rejects an unknown or repeated query key", async () => {
    const send = appWith([route()]);
    const unknown = await send("/api/things/a1?page=2&extra=1", put('{"name":"bot"}'));
    const repeated = await send("/api/things/a1?page=2&page=3", put('{"name":"bot"}'));
    expect([unknown.status, repeated.status]).toEqual([400, 400]);
  });

  it("rejects a path parameter over its size with payload.too-large", async () => {
    const send = appWith([route()]);
    const response = await send("/api/things/123456789?page=2", put('{"name":"bot"}'));
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: { code: "payload.too-large" } });
  });

  it("accepts an empty body and query for a route that declares none", async () => {
    const empty = route({
      method: "GET",
      path: "/api/empty",
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: countShape,
      handle: async () => ({ count: 1 }),
    });
    const response = await appWith([empty])("/api/empty");
    expect(await response.json()).toEqual({ count: 1 });
  });

  it("rejects a body sent to a route that declares none", async () => {
    const empty = route({
      path: "/api/empty",
      body: new NoBodyShape(),
      query: new ExactShape({}),
      params: new ExactShape({}),
      response: countShape,
      handle: async () => ({ count: 1 }),
    });
    const response = await appWith([empty])("/api/empty", put("{}"));
    expect(response.status).toBe(400);
  });
});

describe("ApplicationAssembly body ceiling", () => {
  it("refuses a body over the route ceiling with 413 payload.too-large", async () => {
    const send = appWith([route({ ceiling: BodyLimit.of(ByteSize.bytes(16)) })]);
    const response = await send("/api/things/a1?page=2", put(`{"name":"${"a".repeat(32)}"}`));
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: { code: "payload.too-large" } });
  });

  it("refuses a declared oversize body before the origin check", async () => {
    const send = appWith([route({ ceiling: BodyLimit.of(ByteSize.bytes(16)) })]);
    const body = `{"name":"${"a".repeat(32)}"}`;
    const oversize = put(body, { "Content-Length": String(body.length) });
    expect((await send("/api/things/a1?page=2", oversize)).status).toBe(413);
  });

  it("accepts a body exactly at the route ceiling", async () => {
    const body = '{"name":"bot"}';
    const send = appWith([route({ ceiling: BodyLimit.of(ByteSize.bytes(body.length)) })]);
    expect((await send("/api/things/a1?page=2", put(body))).status).toBe(200);
  });
});

describe("ApplicationAssembly origin check", () => {
  it("refuses a state-changing request from another origin with 403 origin.refused", async () => {
    let ran = false;
    const handle = async () => {
      ran = true;
      return { echoed: "x" };
    };
    const send = appWith([route({ handle })]);
    const foreign = put('{"name":"bot"}', { Origin: "https://evil.test" });
    const response = await send("/api/things/a1?page=2", foreign);
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: { code: "origin.refused" } });
    expect(ran).toBe(false);
  });

  it("refuses a foreign origin without reading any of the body", async () => {
    let pulled = false;
    const source = {
      pull(controller: ReadableStreamDefaultController<Uint8Array>) {
        pulled = true;
        controller.close();
      },
    };
    const body = new ReadableStream<Uint8Array>(source, { highWaterMark: 0 });
    const send = appWith([route()]);
    const response = await send("/api/things/a1?page=2", {
      method: "PUT",
      body,
      duplex: "half",
      headers: { Origin: "https://evil.test" },
    } as RequestInit);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(response.status).toBe(403);
    expect(pulled).toBe(false);
  });

  it("does not check the origin of a read", async () => {
    const handle = async () => ({ echoed: "read" });
    const read = route({ method: "GET", body: new NoBodyShape(), handle });
    const response = await appWith([read])("/api/things/a1?page=2", {
      headers: { Origin: "https://evil.test" },
    });
    expect(response.status).toBe(200);
  });
});

describe("ApplicationAssembly access policies", () => {
  it("refuses a session route with 401 auth.required when the guard finds no session", async () => {
    const send = appWith([route({ access: new RequiredSession(deny) })]);
    const response = await send("/api/things/a1?page=2", put('{"name":"bot"}'));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: { code: "auth.required" } });
  });

  it("hands the guard principal to the handler of a session route", async () => {
    const handle = async ({ principal }: RouteInput<unknown, unknown, unknown>) => ({
      echoed: principal?.value() ?? "none",
    });
    const send = appWith([route({ access: new RequiredSession(allow), handle })]);
    const response = await send("/api/things/a1?page=2", put('{"name":"bot"}'));
    expect(await response.json()).toEqual({ echoed: SUBJECT });
  });

  it("lets an optional route run without a principal", async () => {
    const send = appWith([route({ access: new OptionalSession(deny) })]);
    expect((await send("/api/things/a1?page=2", put('{"name":"bot"}'))).status).toBe(200);
  });

  it("never consults a guard for a public route", async () => {
    const send = appWith([route()]);
    expect((await send("/api/things/a1?page=2", put('{"name":"bot"}'))).status).toBe(200);
  });

  it("refuses an owner route with 401 owner.refused when the owner guard denies", async () => {
    const send = appWith([route({ access: new OwnerOnly(deny) })]);
    const response = await send("/api/things/a1?page=2", put('{"name":"bot"}'));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: { code: "owner.refused" } });
  });
});

describe("ApplicationAssembly errors", () => {
  it("returns a domain error with its status, code, and retry delay", async () => {
    const handle = async () => {
      throw new ApiError(429, "rate.limited", 7);
    };
    const response = await appWith([route({ handle })])(
      "/api/things/a1?page=2",
      put('{"name":"b"}'),
    );
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({
      error: { code: "rate.limited", retryAfterSeconds: 7 },
    });
  });

  it("returns a generic 500 with no message, stack, or SQL for an unexpected error", async () => {
    const handle = async () => {
      throw new Error("SELECT * FROM player failed at /src/secret.ts");
    };
    const response = await appWith([route({ handle })])(
      "/api/things/a1?page=2",
      put('{"name":"b"}'),
    );
    expect(response.status).toBe(500);
    expect(await response.text()).toBe(JSON.stringify(GENERIC_FAILURE));
  });

  it("returns a generic 500 and omits the data when the response fails its shape", async () => {
    const handle = async () => ({ echoed: "far too long a value", leaked: "secret" });
    const response = await appWith([route({ handle })])(
      "/api/things/a1?page=2",
      put('{"name":"b"}'),
    );
    expect(response.status).toBe(500);
    expect(await response.text()).toBe(JSON.stringify(GENERIC_FAILURE));
  });

  it("logs one entry with request id, route pattern, status, and error class", async () => {
    const lines: string[] = [];
    const handle = async () => {
      throw new RangeError("boom");
    };
    const send = appWith([route({ handle })], (line) => lines.push(line));
    await send("/api/things/a1?page=2", put('{"name":"b"}'));
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0] ?? "")).toMatchObject({
      route: "/api/things/:id",
      status: 500,
      errorClass: "RangeError",
    });
  });

  it("sends the same response when the logger sink throws", async () => {
    const handle = async () => {
      throw new RangeError("boom");
    };
    const send = appWith([route({ handle })], () => {
      throw new Error("sink down");
    });
    const response = await send("/api/things/a1?page=2", put('{"name":"b"}'));
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual(GENERIC_FAILURE);
  });
});

describe("ApplicationAssembly responses", () => {
  it("returns a JSON 404 for an unmatched api path and never the app document", async () => {
    const response = await appWith([])("/api/nothing/here");
    expect(response.status).toBe(404);
    expect(response.headers.get("Content-Type")).toContain("application/json");
    expect(await response.json()).toEqual({ error: { code: "not-found" } });
  });

  it("returns a JSON 404 for an unsupported method on a known api path", async () => {
    const response = await appWith([route()])("/api/things/a1?page=2", { method: "DELETE" });
    expect(response.status).toBe(404);
  });

  it("wraps success, failure, and not-found responses with the security headers", async () => {
    const send = appWith([route()]);
    const responses = [
      await send("/api/things/a1?page=2", put('{"name":"bot"}')),
      await send("/api/things/a1?page=2", put("{nope")),
      await send("/api/nothing"),
    ];
    for (const response of responses) {
      expect(response.headers.get("Content-Security-Policy")).toContain("default-src 'self'");
      expect(response.headers.get("Cache-Control")).toBe("no-store");
    }
  });
});
describe("ApplicationAssembly raw mounts", () => {
  const mount: Endpoint = {
    mountOn: (app) =>
      app.all("/api/raw/*", ({ req, env: bindings }) =>
        Response.json({ url: new URL(req.url).pathname, sameEnvironment: bindings === env }),
      ),
  };
  const send = (path: string) => appWith([mount, route()])(path);
  it("hands every request under the mounted path to the mount with the environment", async () => {
    const response = await send("/api/raw/deep/path");
    expect(await response.json()).toEqual({ url: "/api/raw/deep/path", sameEnvironment: true });
  });
  it("wraps the mount response with the security headers", async () => {
    const response = await send("/api/raw/x");
    expect(response.headers.get("Content-Security-Policy")).toContain("default-src 'self'");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
  it("leaves unmatched api paths outside the mount as JSON 404", async () => {
    const response = await send("/api/other");
    expect([response.status, await response.json()]).toEqual([
      404,
      { error: { code: "not-found" } },
    ]);
  });
});

describe("ApplicationAssembly error properties", () => {
  const failure = fc
    .tuple(fc.constantFrom(Error, TypeError, RangeError), fc.string({ maxLength: 60 }))
    .map(([kind, message]) => new kind(`SELECT ${message} at /src/secret.ts`));
  async function respondTo(thrown: unknown, sink: (line: string) => unknown) {
    const handle = async () => {
      throw thrown;
    };
    const response = await appWith([route({ handle })], sink)(
      "/api/things/a1?page=2",
      put('{"name":"b"}'),
    );
    return { status: response.status, body: await response.text() };
  }
  it("answers any thrown value with the generic failure and nothing from the error", async () => {
    await fc.assert(
      fc.asyncProperty(failure, async (thrown) => {
        const { status, body } = await respondTo(thrown, () => undefined);
        expect(status).toBe(500);
        expect(body).toBe(JSON.stringify(GENERIC_FAILURE));
      }),
      { numRuns: 100 },
    );
  });
  it("answers any thrown value, Error or not, with the generic failure", async () => {
    await fc.assert(
      fc.asyncProperty(fc.anything(), async (thrown) => {
        const { status, body } = await respondTo(thrown, () => undefined);
        expect(status).toBe(500);
        expect(body).toBe(JSON.stringify(GENERIC_FAILURE));
      }),
      { numRuns: 100 },
    );
  });
  it("logs one 500 entry for any thrown value", async () => {
    await fc.assert(
      fc.asyncProperty(fc.anything(), async (thrown) => {
        const lines: string[] = [];
        await respondTo(thrown, (line) => lines.push(line));
        expect(lines).toHaveLength(1);
        expect(JSON.parse(lines[0] ?? "")).toMatchObject({ status: 500 });
      }),
      { numRuns: 100 },
    );
  });
  it("answers identically when the logger sink throws", async () => {
    await fc.assert(
      fc.asyncProperty(failure, async (thrown) => {
        const working = await respondTo(thrown, () => undefined);
        const broken = await respondTo(thrown, () => {
          throw new Error("sink down");
        });
        expect(broken).toEqual(working);
      }),
      { numRuns: 100 },
    );
  });
});
