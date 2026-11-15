import type { AuthEnvironment } from "./auth-environment";

export class AuthSettings {
  private static readonly SESSION_SECONDS = 30 * 24 * 60 * 60;
  private static readonly COOKIE_ATTRIBUTES = {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
  } as const;
  private static readonly CLIENT_ADDRESS_HEADER = "cf-connecting-ip";
  private static readonly LIMIT = { window: 60, max: 10 };

  constructor(private readonly environment: AuthEnvironment) {}

  secret(): string {
    return this.environment.BETTER_AUTH_SECRET;
  }

  baseURL(): string {
    return this.environment.BETTER_AUTH_URL;
  }

  trustedOrigins(): string[] {
    return [this.baseURL()];
  }

  session() {
    return { expiresIn: AuthSettings.SESSION_SECONDS };
  }

  rateLimit() {
    return {
      enabled: true,
      storage: "database",
      ...AuthSettings.LIMIT,
      customRules: { "/sign-in/*": AuthSettings.LIMIT },
    } as const;
  }

  advanced() {
    return {
      defaultCookieAttributes: AuthSettings.COOKIE_ATTRIBUTES,
      ipAddress: { ipAddressHeaders: [AuthSettings.CLIENT_ADDRESS_HEADER] },
    };
  }
}
