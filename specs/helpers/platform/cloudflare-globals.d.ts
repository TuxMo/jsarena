declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import("@src/server/entry/worker");
  }
  interface Env {
    DB: D1Database;
    ASSETS: Fetcher;
    BETTER_AUTH_SECRET: string;
    BETTER_AUTH_URL: string;
    GOOGLE_CLIENT_ID: string;
    GOOGLE_CLIENT_SECRET: string;
  }
}

declare module "*.sql?raw" {
  const content: string;
  export default content;
}
declare module "*.js?raw" {
  const content: string;
  export default content;
}
interface ImportMeta {
  glob<Value = string>(
    pattern: string,
    options: { query: string; import: string; eager: true },
  ): Record<string, Value>;
}
