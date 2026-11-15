import type { AccessPolicy } from "./policy";
export class PublicAccess implements AccessPolicy<undefined> {
  async principalFor(): Promise<undefined> {
    return undefined;
  }
}
