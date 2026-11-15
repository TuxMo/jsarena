import type { Declared } from "../syntax/module/module-values.ts";
import type { AllowedName } from "./allowed-name.ts";
import type { Proof } from "./proof/proof.ts";

export class Allowance {
  private readonly names: AllowedName;
  private readonly proof: Proof;
  constructor(names: AllowedName, proof: Proof) {
    this.names = names;
    this.proof = proof;
  }
  named(path: string, name: string): boolean {
    return this.names.matches(path, name);
  }
  permits(path: string, declared: Declared): boolean {
    return this.named(path, declared.name) && this.proof.holds(declared.node);
  }
}
