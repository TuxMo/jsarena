import type { Endpoint } from "./endpoints";
export interface RouteSet {
  routes(): readonly Endpoint[];
}
