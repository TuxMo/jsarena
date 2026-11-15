import { RequestTimeout } from "@src/app/api/deadline";
import { AuthApi } from "@src/app/api/endpoints/auth";
import { describe, expect, it } from "vitest";

describe("AuthApi", () => {
  it("asks for the current session without needing one and waits 10 seconds", () => {
    expect(AuthApi.API.current().terms).toMatchObject({
      method: "GET",
      path: "/api/auth/get-session",
      access: "public",
      timeoutMilliseconds: RequestTimeout.PATIENT.milliseconds(),
    });
  });

  it("accepts no session as null and a session with only an id and an expiry", () => {
    const shape = AuthApi.API.current().response;
    const session = { user: { id: "u1" }, session: { expiresAt: "2026-12-01T00:00:00.000Z" } };
    expect([shape.parse(null).isAccepted(), shape.parse(session).isAccepted()]).toEqual([
      true,
      true,
    ]);
  });

  it("rejects a session that carries a token or personal data", () => {
    const shape = AuthApi.API.current().response;
    const token = { user: { id: "u1" }, session: { expiresAt: "t", token: "secret" } };
    const personal = { user: { id: "u1", email: "a@b.c" }, session: { expiresAt: "t" } };
    expect([shape.parse(token).isAccepted(), shape.parse(personal).isAccepted()]).toEqual([
      false,
      false,
    ]);
  });

  it("sends sign-out with an empty JSON body so the auth server accepts the media type", () => {
    expect(AuthApi.API.end().terms).toMatchObject({
      method: "POST",
      path: "/api/auth/sign-out",
      body: {},
    });
  });
});
