import type { ItemFacts, Requester } from "./facts";

export interface Entitlements {
  canViewSource(requester: Requester, item: ItemFacts): boolean;
}

export class NoEntitlements implements Entitlements {
  canViewSource(): boolean {
    return false;
  }
}
