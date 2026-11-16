import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { experimental_readRawConfig } from "wrangler";

const CONFIG_PATH = resolve(import.meta.dirname, "../../../wrangler.jsonc");
const PRODUCTION_DATABASE_ID = "5841488e-adcb-44dd-9b7e-e7517b816953";

const readConfig = () => experimental_readRawConfig({ config: CONFIG_PATH }).rawConfig;

describe("wrangler configuration", () => {
  it("defines the default local environment and exactly one named environment, production", () => {
    expect(Object.keys(readConfig().env ?? {})).toEqual(["production"]);
  });

  it("binds exactly one D1 database in each environment", () => {
    const config = readConfig();
    const production = config.env?.production;
    expect(config.d1_databases).toHaveLength(1);
    expect(production?.d1_databases).toHaveLength(1);
    expect(config.d1_databases?.[0]?.binding).toBe("DB");
    expect(production?.d1_databases?.[0]?.binding).toBe("DB");
  });

  it("binds the configured production database id", () => {
    const production = readConfig().env?.production;
    expect(production?.d1_databases?.[0]?.database_id).toBe(PRODUCTION_DATABASE_ID);
  });

  it("points both environments at the repository migrations", () => {
    const config = readConfig();
    expect(config.d1_databases?.[0]?.migrations_dir).toBe("migrations");
    expect(config.env?.production?.d1_databases?.[0]?.migrations_dir).toBe("migrations");
  });

  it("serves static assets with the Worker first and the single page fallback", () => {
    const config = readConfig();
    const expected = {
      directory: "./dist",
      binding: "ASSETS",
      run_worker_first: true,
      not_found_handling: "single-page-application",
      html_handling: "none",
    };
    expect(config.assets).toEqual(expected);
    expect(config.env?.production?.assets).toEqual(expected);
  });
});
