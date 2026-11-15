import { Anonymous, SignedIn } from "@src/app/account/session/state";
import { Endpoint } from "@src/app/api/endpoint";
import { FailedRequest } from "@src/app/api/failed-request";
import { ApiFailure } from "@src/app/api/failure";
import { Exchange } from "@src/app/api/transport";
import { AccountId } from "@src/core/identity/account-id";
import { ExactShape } from "@src/core/shape/exact";
import { NumberBounds, NumberShape } from "@src/core/shape/numbers";
import { describe, expect, it } from "vitest";

const count = new ExactShape({ count: new NumberShape(NumberBounds.between(0, 9)) });
const terms = (access: "session" | "public") => ({
  method: "GET" as const,
  path: "/api/count",
  access,
  timeoutMilliseconds: 1000,
});

describe("Endpoint", () => {
  it("admits a public request from an anonymous session", () => {
    expect(() => new Endpoint(terms("public"), count).admit(new Anonymous())).not.toThrow();
  });

  it("refuses a session request from an anonymous session", () => {
    expect(() => new Endpoint(terms("session"), count).admit(new Anonymous())).toThrow(
      FailedRequest,
    );
  });

  it("admits a session request from a signed-in session", () => {
    const session = SignedIn.entering(AccountId.parse("u1"));
    expect(() => new Endpoint(terms("session"), count).admit(session)).not.toThrow();
  });

  it("interprets a matching success reply as a value", () => {
    const reply = new Exchange(200, { count: 3 });
    const outcome = new Endpoint(terms("public"), count).interpret(reply);
    expect([outcome.isDelivered(), outcome.value()]).toEqual([true, { count: 3 }]);
  });

  it("interprets a success reply that breaks the shape as invalid", () => {
    const reply = new Exchange(200, { count: 30 });
    const outcome = new Endpoint(terms("public"), count).interpret(reply);
    expect([outcome.isDelivered(), outcome.failure()]).toEqual([
      false,
      ApiFailure.of("response.invalid"),
    ]);
  });
});
