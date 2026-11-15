import { Anonymous, type Running, type SyncSession } from "@src/app/sync/session";
import { IdentityRejected } from "@src/core/identity/identity-rejected";
import { describe, expect, it } from "vitest";

function engine() {
  const calls: string[] = [];
  const running: Running = {
    track: async (key) => void calls.push(`track ${key}`),
    begin: () => void calls.push("begin"),
    end: () => void calls.push("end"),
  };
  return { calls, running };
}
describe("Anonymous session", () => {
  it("has no account to record a choice for", () => {
    expect(() => new Anonymous(engine().running).accountId()).toThrow(IdentityRejected);
  });
  it("ignores changes and starts nothing", async () => {
    const { calls, running } = engine();
    const session: SyncSession = new Anonymous(running);
    await session.changed("battle:one");
    expect([session.proceed(), calls]).toEqual([session, []]);
  });
  it("ends the engine when halted and stays anonymous", () => {
    const { calls, running } = engine();
    const session = new Anonymous(running);
    expect([session.halt(), calls]).toEqual([session, ["end"]]);
  });
});
describe("Pending session", () => {
  it("knows the signed-in account and ignores changes until the choice is made", async () => {
    const { calls, running } = engine();
    const pending = new Anonymous(running).signIn("acct-1");
    await pending.changed("battle:one");
    expect([pending.accountId(), calls]).toEqual(["acct-1", []]);
  });
  it("holds a key saved while pending and sends it once it proceeds", async () => {
    const { calls, running } = engine();
    const pending = new Anonymous(running).signIn("acct-1");
    const saving = pending.changed("battle:one");
    const held = [...calls];
    pending.proceed();
    await saving;
    expect([held, calls]).toEqual([[], ["begin", "track battle:one"]]);
  });
  it("sends nothing for a key saved while pending when it is halted", async () => {
    const { calls, running } = engine();
    const pending = new Anonymous(running).signIn("acct-1");
    void pending.changed("battle:one");
    pending.halt();
    await Promise.resolve();
    expect(calls).toEqual(["end"]);
  });
  it("becomes active and starts the engine when it proceeds", async () => {
    const { calls, running } = engine();
    const active = new Anonymous(running).signIn("acct-1").proceed();
    await active.changed("battle:one");
    expect([active.accountId(), calls]).toEqual(["acct-1", ["begin", "track battle:one"]]);
  });
  it("returns to anonymous and ends the engine when halted", () => {
    const { calls, running } = engine();
    const anonymous = new Anonymous(running).signIn("acct-1").halt();
    expect(calls).toEqual(["end"]);
    expect(() => anonymous.accountId()).toThrow(IdentityRejected);
  });
  it("takes another account when signed in again", () => {
    const pending = new Anonymous(engine().running).signIn("acct-1").signIn("acct-2");
    expect(pending.accountId()).toBe("acct-2");
  });
});
describe("Active session", () => {
  it("stays active with the new account when signed in again", async () => {
    const { calls, running } = engine();
    const active = new Anonymous(running).signIn("acct-1").proceed().signIn("acct-2");
    await active.changed("battle:one");
    expect([active.accountId(), calls]).toEqual(["acct-2", ["begin", "track battle:one"]]);
  });
  it("starts the engine again when it proceeds", () => {
    const { calls, running } = engine();
    new Anonymous(running).signIn("acct-1").proceed().proceed();
    expect(calls).toEqual(["begin", "begin"]);
  });
  it("returns to anonymous and ends the engine when halted", () => {
    const { calls, running } = engine();
    new Anonymous(running).signIn("acct-1").proceed().halt();
    expect(calls).toEqual(["begin", "end"]);
  });
});
