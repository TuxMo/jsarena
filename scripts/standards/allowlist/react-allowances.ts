import type { Declared } from "../syntax/module/module-values.ts";
import { Allowance } from "./allowance.ts";
import { AllowedName, type AllowedNameEntry } from "./allowed-name.ts";
import { HookProof } from "./proof/hook-proof.ts";
import { RenderingProof } from "./proof/rendering-proof.ts";

export interface ReactEntries {
  readonly components: AllowedNameEntry;
  readonly hooks: AllowedNameEntry;
}

export class ReactAllowances {
  private readonly components: Allowance;
  private readonly hooks: Allowance;
  constructor(entries: ReactEntries) {
    this.components = new Allowance(new AllowedName(entries.components), new RenderingProof());
    this.hooks = new Allowance(new AllowedName(entries.hooks), new HookProof());
  }
  permits(path: string, declared: Declared): boolean {
    return this.components.permits(path, declared) || this.hooks.permits(path, declared);
  }
  isHook(path: string, name: string): boolean {
    return this.hooks.named(path, name);
  }
}
