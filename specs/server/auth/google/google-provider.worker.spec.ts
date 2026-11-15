import { GoogleProvider } from "@src/server/auth/google/google-provider";
import { describe, expect, it } from "vitest";
import { unsignedIdToken } from "./id-token";

const GOOGLE_AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const CREDENTIALS = { clientId: "client-1", clientSecret: "secret-1" };
const GRANT = {
  code: "code-1",
  redirectURI: "https://jsarena.test/callback",
  codeVerifier: "verifier-1",
};
type Recorded = { url: string; init: RequestInit };
function recordingFetcher(response: Response) {
  const calls: Recorded[] = [];
  const fetcher = async (url: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return response;
  };
  return { calls, fetcher: fetcher as typeof fetch };
}
const tokenResponse = (body: unknown, status = 200) => Response.json(body, { status });
describe("GoogleProvider", () => {
  it("authorizes at Google's authorization endpoint", () => {
    const { fetcher } = recordingFetcher(tokenResponse({}));
    expect(new GoogleProvider(CREDENTIALS, fetcher).authorizationUrl).toBe(
      GOOGLE_AUTHORIZATION_URL,
    );
  });
  it("posts the code, verifier, redirect, and client credentials as a form", async () => {
    const { calls, fetcher } = recordingFetcher(tokenResponse({ access_token: "a" }));
    await new GoogleProvider(CREDENTIALS, fetcher).exchangeCode(GRANT);
    const [call] = calls;
    const form = new URLSearchParams(String(call?.init.body));
    expect(call?.url).toBe(GOOGLE_TOKEN_URL);
    expect(call?.init.method).toBe("POST");
    expect(Object.fromEntries(form)).toEqual({
      grant_type: "authorization_code",
      code: "code-1",
      redirect_uri: "https://jsarena.test/callback",
      code_verifier: "verifier-1",
      client_id: "client-1",
      client_secret: "secret-1",
    });
  });
  it("omits the verifier when the grant has none", async () => {
    const { calls, fetcher } = recordingFetcher(tokenResponse({ access_token: "a" }));
    await new GoogleProvider(CREDENTIALS, fetcher).exchangeCode({
      code: "c",
      redirectURI: "https://x.test/",
    });
    expect(new URLSearchParams(String(calls[0]?.init.body)).has("code_verifier")).toBe(false);
  });
  it("returns only the access token and the id token", async () => {
    const body = { access_token: "a", id_token: "i", refresh_token: "r", scope: "openid" };
    const { fetcher } = recordingFetcher(tokenResponse(body));
    const tokens = await new GoogleProvider(CREDENTIALS, fetcher).exchangeCode(GRANT);
    expect(tokens).toEqual({ accessToken: "a", idToken: "i" });
  });
  it.each([
    ["a rejected exchange", tokenResponse({ error: "invalid_grant" }, 400)],
    ["a body that is not JSON", new Response("nope")],
    ["a body that is not an object", tokenResponse("text")],
    ["a body without an access token", tokenResponse({ id_token: "i" })],
    ["an id token that is not text", tokenResponse({ access_token: "a", id_token: 5 })],
  ])("throws for %s", async (_label, response) => {
    const { fetcher } = recordingFetcher(response);
    await expect(new GoogleProvider(CREDENTIALS, fetcher).exchangeCode(GRANT)).rejects.toThrow();
  });
  it("reads the subject from the id token without any request", async () => {
    const { calls, fetcher } = recordingFetcher(tokenResponse({}));
    const idToken = unsignedIdToken({ sub: "sub-9", aud: "client-1", email: "x@example.com" });
    const profile = await new GoogleProvider(CREDENTIALS, fetcher).fetchProfile({ idToken });
    expect(profile).toEqual({ subject: "sub-9" });
    expect(calls).toEqual([]);
  });
  it("returns no profile when the id token has no valid subject", async () => {
    const { fetcher } = recordingFetcher(tokenResponse({}));
    expect(await new GoogleProvider(CREDENTIALS, fetcher).fetchProfile({})).toBeNull();
  });
});
