import { AccountApi } from "@src/app/api/endpoints/account";
import { describe, expect, it } from "vitest";

describe("AccountApi", () => {
  it("reads the profile with a session", () => {
    expect(AccountApi.API.profile().terms).toMatchObject({
      method: "GET",
      path: "/api/me",
      access: "session",
    });
  });

  it("accepts a profile with and without a handle", () => {
    const accepted = [
      { handle: "ada", status: "active" },
      { handle: null, status: "banned" },
    ];
    expect(
      accepted.map((value) => AccountApi.API.profile().response.parse(value).isAccepted()),
    ).toEqual([true, true]);
  });

  it("rejects a profile with an unknown key or status", () => {
    const rejected = [
      { handle: null, status: "active", email: "a@b.c" },
      { handle: null, status: "x" },
    ];
    expect(
      rejected.map((value) => AccountApi.API.profile().response.parse(value).isAccepted()),
    ).toEqual([false, false]);
  });

  it("changes the handle with the handle as the body", () => {
    expect(AccountApi.API.changeHandle("ada").terms).toMatchObject({
      method: "PUT",
      path: "/api/me/handle",
      access: "session",
      body: { handle: "ada" },
    });
  });

  it("accepts the stored handle as the answer to a change", () => {
    expect(AccountApi.API.changeHandle("ada").response.parse({ handle: "ada" }).isAccepted()).toBe(
      true,
    );
  });

  it("deletes the account with a session and confirms only a true result", () => {
    const endpoint = AccountApi.API.remove();
    expect([endpoint.terms.method, endpoint.terms.path, endpoint.terms.access]).toEqual([
      "DELETE",
      "/api/me",
      "session",
    ]);
    expect([
      endpoint.response.parse({ deleted: true }).isAccepted(),
      endpoint.response.parse({ deleted: false }).isAccepted(),
    ]).toEqual([true, false]);
  });
});
