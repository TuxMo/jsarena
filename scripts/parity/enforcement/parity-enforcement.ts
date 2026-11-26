import { ReferenceManifest } from "../reference-manifest.ts";
import { EvidenceRequirement } from "./evidence-requirement.ts";

export class ParityEnforcement {
  private readonly root: string;
  constructor(root: string) {
    this.root = root;
  }

  violations(): readonly string[] {
    const requirements = this.requirements();
    const required = requirements.filter((requirement) => requirement.required());
    return required.flatMap((requirement) => requirement.violations(this.root));
  }

  private requirements(): readonly EvidenceRequirement[] {
    const manifest = new ReferenceManifest(this.root);
    const references = manifest.verified();
    const identities = references.identities();
    return identities.map((identity) => new EvidenceRequirement(identity));
  }
}
