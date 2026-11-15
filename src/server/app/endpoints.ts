import type { Hono } from "hono";
import type { Environment } from "../entry/environment";
export type AppBindings = { Bindings: Environment };
export interface Endpoint {
  mountOn(app: Hono<AppBindings>): void;
}
export class Endpoints implements Endpoint {
  constructor(private readonly members: readonly Endpoint[]) {}
  mountOn(app: Hono<AppBindings>): void {
    for (const member of this.members) {
      member.mountOn(app);
    }
  }
}
