import type { GoogleProviderPort } from "../../../src/server/auth/provider/provider-port";
import { ADDRESS, SUBJECT_COOKIE } from "./address";

export const AUTHORIZE_PATH = "/__e2e/google/authorize";
const DEFAULT_SUBJECT = "e2e-default-subject";

export const googleDouble: GoogleProviderPort = {
  authorizationUrl: `${ADDRESS}${AUTHORIZE_PATH}`,
  exchangeCode: async ({ code }) => ({ accessToken: code, idToken: code }),
  fetchProfile: async ({ accessToken }) => ({ subject: accessToken ?? DEFAULT_SUBJECT }),
};

export function subjectOf(request: Request): string {
  const pattern = new RegExp(`(?:^|; )${SUBJECT_COOKIE}=([^;]+)`);
  return pattern.exec(request.headers.get("cookie") ?? "")?.[1] ?? DEFAULT_SUBJECT;
}

export function authorize(request: Request): Response {
  const query = new URL(request.url).searchParams;
  const target = new URL(query.get("redirect_uri") ?? ADDRESS);
  target.searchParams.set("code", subjectOf(request));
  target.searchParams.set("state", query.get("state") ?? "");
  return Response.redirect(target.toString(), 302);
}

const ADDRESS_HEADER = "cf-connecting-ip";
const HASH_MODULUS = 2 ** 24;

export function addressOf(subject: string): string {
  const hash = [...subject].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % HASH_MODULUS, 7);
  return `10.${hash >> 16}.${(hash >> 8) & 255}.${hash & 255}`;
}

export function fromPlayerAddress(request: Request): Request {
  const headers = new Headers(request.headers);
  headers.set(ADDRESS_HEADER, addressOf(subjectOf(request)));
  return new Request(request, { headers });
}
