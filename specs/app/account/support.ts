import { AccountSession } from "@src/app/account/session/account-session";
import type { PageLocation } from "@src/app/account/session/callback/browser-page";
import { AccountGateway } from "@src/app/account/session/gateway";
import { SessionStore } from "@src/app/account/session/store";
import { AccountView } from "@src/app/account/session/view";
import { ApiClient } from "@src/app/api/client";
import type { Fetcher } from "@src/app/api/transport";
import { LocalStore } from "@src/core/storage/local-store";
import { AccountFlag } from "@src/core/storage/sync/account-flag";

export type Routes = Readonly<Record<string, () => Response | Promise<Response>>>;
export type Sent = { readonly key: string; readonly body: unknown };

export const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status });
export const failure = (code: string, status: number, extra: object = {}): Response =>
  json({ error: { code, ...extra } }, status);
export const unreachable = (): Promise<Response> => Promise.reject(new TypeError("offline"));

export const SESSION = { user: { id: "u1" }, session: { expiresAt: "2030-01-01T00:00:00Z" } };
export const GET_SESSION = "GET /api/auth/get-session";
export const GET_PROFILE = "GET /api/me";
export const SIGN_IN = "POST /api/auth/sign-in/social";
export const SIGN_OUT = "POST /api/auth/sign-out";
export const PUT_HANDLE = "PUT /api/me/handle";
export const DELETE_ACCOUNT = "DELETE /api/me";
export const WITH_HANDLE = () => json({ handle: "ada", status: "active" });
export const WITHOUT_HANDLE = () => json({ handle: null, status: "active" });

export type FakePage = PageLocation & {
  readonly went: string[];
  readonly replaced: string[];
};

export function fakePage(initial: string): FakePage {
  const went: string[] = [];
  const replaced: string[] = [];
  return {
    went,
    replaced,
    current: () => initial,
    go: (url) => void went.push(url),
    replace: (url) => void replaced.push(url),
  };
}

export type Setup = { readonly page?: string; readonly hinted?: boolean };

export async function accountFor(routes: Routes, setup: Setup = {}) {
  const sent: Sent[] = [];
  const fetcher: Fetcher = async (path, init) => {
    const key = `${init.method ?? "GET"} ${path}`;
    sent.push({ key, body: init.body === undefined ? undefined : JSON.parse(String(init.body)) });
    return (await routes[key]?.()) ?? failure("not-found", 404);
  };
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const hint = AccountFlag.signedInHint(store);
  if (setup.hinted === true) {
    await hint.set();
  }
  const page = fakePage(setup.page ?? "/learn");
  const sessionStore = new SessionStore(new AccountView(), hint);
  const api = new ApiClient(sessionStore, fetcher);
  return {
    session: new AccountSession(new AccountGateway(api, page), sessionStore),
    sent,
    hint,
    page,
    store,
  };
}
