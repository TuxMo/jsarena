import type { GoogleProfile, GoogleProviderPort } from "@src/server/auth/provider/provider-port";

const AUTHORIZATION_URL = "https://accounts.google.test/authorize";
const ACCESS_TOKEN = "double-access-token";
const REFRESH_TOKEN = "double-refresh-token";
const ID_TOKEN = "double-id-token";
export const NEVER: Promise<never> = new Promise(() => undefined);
export function googleProviderDouble(
  profile: GoogleProfile | null,
  overrides: Partial<GoogleProviderPort> = {},
): GoogleProviderPort {
  return {
    authorizationUrl: AUTHORIZATION_URL,
    exchangeCode: async () => ({
      accessToken: ACCESS_TOKEN,
      refreshToken: REFRESH_TOKEN,
      idToken: ID_TOKEN,
      scopes: ["openid", "email", "profile"],
    }),
    fetchProfile: async () => profile,
    ...overrides,
  };
}
