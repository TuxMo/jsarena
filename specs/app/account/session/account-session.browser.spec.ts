import {
  ClaimedHandle,
  UnclaimedHandle,
  UnknownHandle,
} from "@src/app/account/handle/handle-standing";
import type { AccountSession } from "@src/app/account/session/account-session";
import { Anonymous, SignedIn } from "@src/app/account/session/state";
import { AccountId } from "@src/core/identity/account-id";
import EN from "@src/core/ui/locale/frame.en.json";
import { describe, expect, it } from "vitest";
import {
  accountFor,
  DELETE_ACCOUNT,
  failure,
  GET_PROFILE,
  GET_SESSION,
  json,
  PUT_HANDLE,
  SESSION,
  SIGN_IN,
  SIGN_OUT,
  unreachable,
  WITH_HANDLE,
  WITHOUT_HANDLE,
} from "../support";

const LIVE = { [GET_SESSION]: () => json(SESSION), [GET_PROFILE]: WITH_HANDLE };
const shown = (session: AccountSession) => [
  session.snapshot().state,
  session.snapshot().notice.text(),
];
const keys = (sent: readonly { readonly key: string }[]) => sent.map((entry) => entry.key);

describe("restoring a session", () => {
  it("makes no request for an anonymous visitor", async () => {
    const { session, sent } = await accountFor(LIVE);
    await session.restore();
    expect([keys(sent), session.snapshot().state.isSignedIn()]).toEqual([[], false]);
  });

  it("signs in a remembered player and loads the handle without a notice", async () => {
    const { session } = await accountFor(LIVE, { hinted: true });
    await session.restore();
    expect(shown(session)).toEqual([
      new SignedIn(AccountId.parse("u1"), new ClaimedHandle("ada")),
      "",
    ]);
  });

  it("announces a finished sign-in, remembers it, and removes the marker from the address", async () => {
    const { session, hint, page } = await accountFor(LIVE, { page: "/learn?auth=done" });
    await session.restore();
    expect([session.snapshot().notice.text(), await hint.isSet(), page.replaced]).toEqual([
      EN.account.signedIn,
      true,
      ["/learn"],
    ]);
  });

  it("stays anonymous with a notice when the finished sign-in has no session", async () => {
    const routes = { [GET_SESSION]: () => json(null) };
    const { session, hint } = await accountFor(routes, { page: "/learn?auth=done" });
    await session.restore();
    expect([shown(session), await hint.isSet()]).toEqual([
      [new Anonymous(), EN.account.denied],
      false,
    ]);
  });

  it("stays anonymous with a notice and no request when the provider reported a failure", async () => {
    const { session, sent, page } = await accountFor(LIVE, { page: "/learn?auth=failed" });
    await session.restore();
    expect([session.snapshot().notice.text(), keys(sent), page.replaced]).toEqual([
      EN.account.denied,
      [],
      ["/learn"],
    ]);
  });

  it("says sign-in is unavailable when the service cannot be reached after sign-in", async () => {
    const { session, hint } = await accountFor(
      { [GET_SESSION]: unreachable },
      { page: "/learn?auth=done" },
    );
    await session.restore();
    expect([
      session.snapshot().notice.text(),
      session.snapshot().state.isSignedIn(),
      await hint.isSet(),
    ]).toEqual([EN.account.unavailable, false, false]);
  });

  it("tells the player the session ended and forgets the hint when it expired", async () => {
    const { session, hint } = await accountFor(
      { [GET_SESSION]: () => json(null) },
      { hinted: true },
    );
    await session.restore();
    expect([session.snapshot().notice.text(), await hint.isSet()]).toEqual([
      EN.account.expired,
      false,
    ]);
  });

  it("stays quiet and keeps the hint when a remembered player cannot reach the service", async () => {
    const { session, hint } = await accountFor({ [GET_SESSION]: unreachable }, { hinted: true });
    await session.restore();
    expect([
      session.snapshot().notice.text(),
      session.snapshot().state.isSignedIn(),
      await hint.isSet(),
    ]).toEqual(["", false, true]);
  });

  it("returns to anonymous mode when the profile says the session ended", async () => {
    const routes = { ...LIVE, [GET_PROFILE]: () => failure("auth.required", 401) };
    const { session } = await accountFor(routes, { hinted: true });
    await session.restore();
    expect([session.snapshot().state.isSignedIn(), session.snapshot().notice.text()]).toEqual([
      false,
      EN.account.expired,
    ]);
  });

  it("leaves the handle unknown when the profile cannot be read", async () => {
    const { session } = await accountFor({ ...LIVE, [GET_PROFILE]: unreachable }, { hinted: true });
    await session.restore();
    expect([
      session.snapshot().state.isSignedIn(),
      session.snapshot().state.standing(),
    ]).toStrictEqual([true, new UnknownHandle()]);
  });

  it("reads a player with no handle yet as having none", async () => {
    const { session } = await accountFor(
      { ...LIVE, [GET_PROFILE]: WITHOUT_HANDLE },
      { hinted: true },
    );
    await session.restore();
    expect(session.snapshot().state.standing()).toStrictEqual(new UnclaimedHandle());
  });
});

describe("signing in", () => {
  const START = {
    [SIGN_IN]: () => json({ url: "https://accounts.example/auth?x=1", redirect: true }),
  };

  it("asks to come back to the same page and goes to the provider", async () => {
    const { session, sent, page } = await accountFor(START, { page: "/battle?draft=a" });
    await session.signIn();
    expect([sent[0]?.body, page.went]).toEqual([
      {
        provider: "google",
        callbackURL: "/battle?draft=a&auth=done",
        errorCallbackURL: "/battle?draft=a&auth=failed",
      },
      ["https://accounts.example/auth?x=1"],
    ]);
  });

  it("does not stack markers when started from a returned page", async () => {
    const { session, sent } = await accountFor(START, { page: "/learn?auth=failed" });
    await session.signIn();
    expect(sent[0]?.body).toMatchObject({ callbackURL: "/learn?auth=done" });
  });

  it("says sign-in is unavailable and goes nowhere when it cannot start", async () => {
    const { session, page } = await accountFor({ [SIGN_IN]: unreachable });
    await session.signIn();
    expect([session.snapshot().notice.text(), page.went]).toEqual([EN.account.unavailable, []]);
  });

  it("says sign-in is unavailable when the service answers with something unexpected", async () => {
    const { session, page } = await accountFor({ [SIGN_IN]: () => json({ url: 5 }) });
    await session.signIn();
    expect([session.snapshot().notice.text(), page.went]).toEqual([EN.account.unavailable, []]);
  });
});

describe("signing out", () => {
  const SIGNED_OUT = { ...LIVE, [SIGN_OUT]: () => json({ success: true }) };

  it("returns to anonymous mode, forgets the hint, and says so", async () => {
    const { session, hint } = await accountFor(SIGNED_OUT, { hinted: true });
    await session.restore();
    await session.signOut();
    expect([shown(session), await hint.isSet()]).toEqual([
      [new Anonymous(), EN.account.signedOut],
      false,
    ]);
  });

  it("stays signed in with a message when the service cannot end the session", async () => {
    const { session } = await accountFor({ ...LIVE, [SIGN_OUT]: unreachable }, { hinted: true });
    await session.restore();
    await session.signOut();
    expect([session.snapshot().state.isSignedIn(), session.snapshot().notice.text()]).toEqual([
      true,
      "The online service could not be reached. Play continues locally.",
    ]);
  });

  it("counts an already ended session as signed out", async () => {
    const ended = { ...LIVE, [SIGN_OUT]: () => failure("auth.required", 401) };
    const { session } = await accountFor(ended, { hinted: true });
    await session.restore();
    await session.signOut();
    expect(session.snapshot().state.isSignedIn()).toBe(false);
  });
});

describe("saving a handle", () => {
  const rejected = (code: string, extra: object = {}) => ({
    ...LIVE,
    [GET_PROFILE]: WITHOUT_HANDLE,
    [PUT_HANDLE]: () => failure(code, 409, extra),
  });

  it("keeps the saved handle", async () => {
    const routes = {
      ...LIVE,
      [GET_PROFILE]: WITHOUT_HANDLE,
      [PUT_HANDLE]: () => json({ handle: "ada" }),
    };
    const { session, sent } = await accountFor(routes, { hinted: true });
    await session.restore();
    const result = await session.saveHandle("ada");
    expect([result, session.snapshot().state.standing(), sent.at(-1)?.body]).toStrictEqual([
      { ok: true },
      new ClaimedHandle("ada"),
      { handle: "ada" },
    ]);
  });

  it("returns the reason and leaves the handle alone when it is taken", async () => {
    const { session } = await accountFor(rejected("handle.taken"), { hinted: true });
    await session.restore();
    expect([await session.saveHandle("ada"), session.snapshot().state.standing()]).toStrictEqual([
      { ok: false, message: "That handle is already taken. Choose another." },
      new UnclaimedHandle(),
    ]);
  });

  it("returns limit text with the wait when too many changes were made", async () => {
    const { session } = await accountFor(rejected("rate.limited", { retryAfterSeconds: 30 }), {
      hinted: true,
    });
    await session.restore();
    expect(await session.saveHandle("ada")).toEqual({
      ok: false,
      message: "You have reached the limit for this action. Try again in 30 seconds.",
    });
  });

  it("returns to anonymous mode when the session ended during the save", async () => {
    const { session } = await accountFor(rejected("auth.required"), { hinted: true });
    await session.restore();
    await session.saveHandle("ada");
    expect(session.snapshot().notice.text()).toBe(EN.account.expired);
  });
});

describe("deleting the account", () => {
  it("returns to anonymous mode, forgets the hint, and says it was deleted", async () => {
    const routes = { ...LIVE, [DELETE_ACCOUNT]: () => json({ deleted: true }) };
    const { session, hint } = await accountFor(routes, { hinted: true });
    await session.restore();
    await session.deleteAccount();
    expect([shown(session), await hint.isSet()]).toEqual([
      [new Anonymous(), EN.account.deleted],
      false,
    ]);
  });

  it("stays signed in and says it did not finish when deletion fails", async () => {
    const routes = { ...LIVE, [DELETE_ACCOUNT]: () => failure("deletion.failed", 500) };
    const { session } = await accountFor(routes, { hinted: true });
    await session.restore();
    await session.deleteAccount();
    expect([session.snapshot().state.isSignedIn(), session.snapshot().notice.text()]).toEqual([
      true,
      "Deleting the account did not finish. Your local data is unchanged. Try again.",
    ]);
  });
});
