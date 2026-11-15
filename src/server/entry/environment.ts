export type Environment = {
  readonly DB: D1Database;
  readonly ASSETS: Fetcher;
  readonly OWNER_TOKEN?: string;
  readonly BETTER_AUTH_SECRET?: string;
  readonly BETTER_AUTH_URL?: string;
  readonly GOOGLE_CLIENT_ID?: string;
  readonly GOOGLE_CLIENT_SECRET?: string;
};
