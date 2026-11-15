import { drizzle } from "drizzle-orm/d1";
import type { Database } from "../db/database";
import type { Environment } from "../entry/environment";
import { type Clock, SystemClock } from "./clock";
import { type IdSource, SystemIdSource } from "./id-source";
import { type SeedSource, SystemSeedSource } from "./seed-source";
export type Sources = {
  readonly clock: Clock;
  readonly ids: IdSource;
  readonly seeds: SeedSource;
};
export class Platform {
  constructor(
    private readonly bindings: Environment,
    private readonly suppliers: Sources,
  ) {}
  static over(environment: Environment): Platform {
    const sources = {
      clock: new SystemClock(),
      ids: new SystemIdSource(),
      seeds: new SystemSeedSource(),
    };
    return new Platform(environment, sources);
  }
  sources(): Sources {
    return this.suppliers;
  }
  environment(): Environment {
    return this.bindings;
  }
  database(): Database {
    return drizzle(this.bindings.DB);
  }
  clock(): Clock {
    return this.suppliers.clock;
  }
  ids(): IdSource {
    return this.suppliers.ids;
  }
  seeds(): SeedSource {
    return this.suppliers.seeds;
  }
}
