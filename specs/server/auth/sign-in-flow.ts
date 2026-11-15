const ORIGIN = "https://jsarena.test";
const CALLBACK_CODE = "double-code";
const PROVIDER_ID = "google";

type Handler = { readonly handler: (request: Request) => Promise<Response> };

const ADDRESS_PREFIX = "203.0.";
const HOSTS_PER_BLOCK = 254;
const ADDRESS_HEADER = "cf-connecting-ip";
let addressCounter = 0;
function nextAddress(): string {
  addressCounter += 1;
  const block = Math.floor(addressCounter / HOSTS_PER_BLOCK);
  return `${ADDRESS_PREFIX}${block}.${(addressCounter % HOSTS_PER_BLOCK) + 1}`;
}
export type CookieJar = Map<string, string>;

export function absorbCookies(jar: CookieJar, response: Response): void {
  for (const header of response.headers.getSetCookie()) {
    const [pair = ""] = header.split(";");
    const separator = pair.indexOf("=");
    jar.set(pair.slice(0, separator), pair.slice(separator + 1));
  }
}

export function cookieHeader(jar: CookieJar): string {
  return [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
}

export function send(
  auth: Handler,
  path: string,
  init: RequestInit & { readonly jar?: CookieJar },
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("origin", ORIGIN);
  headers.set("cookie", cookieHeader(init.jar ?? new Map()));
  if (!headers.has(ADDRESS_HEADER)) {
    headers.set(ADDRESS_HEADER, nextAddress());
  }
  return auth.handler(new Request(`${ORIGIN}${path}`, { ...init, headers }));
}

export async function startSignIn(auth: Handler, jar: CookieJar): Promise<URL> {
  const response = await send(auth, "/api/auth/sign-in/social", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ provider: PROVIDER_ID, callbackURL: "/" }),
    jar,
  });
  absorbCookies(jar, response);
  const body = (await response.json()) as { readonly url: string };
  return new URL(body.url);
}

export async function completeSignIn(auth: Handler, jar: CookieJar): Promise<Response> {
  const authorization = await startSignIn(auth, jar);
  const state = authorization.searchParams.get("state") ?? "";
  const query = new URLSearchParams({ code: CALLBACK_CODE, state });
  const response = await send(auth, `/api/auth/callback/${PROVIDER_ID}?${query}`, {
    method: "GET",
    headers: { "user-agent": "spec-agent" },
    jar,
  });
  absorbCookies(jar, response);
  return response;
}
export async function denySignIn(auth: Handler, jar: CookieJar): Promise<Response> {
  const authorization = await startSignIn(auth, jar);
  const state = authorization.searchParams.get("state") ?? "";
  const query = new URLSearchParams({ error: "access_denied", state });
  const response = await send(auth, `/api/auth/callback/${PROVIDER_ID}?${query}`, {
    method: "GET",
    jar,
  });
  absorbCookies(jar, response);
  return response;
}
