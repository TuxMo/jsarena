import { ReferenceManifest } from "../reference-manifest.ts";
import { EvidenceRequirement } from "./evidence-requirement.ts";
import { RecordedRequirements } from "./recorded-requirements.ts";

export class ParityEnforcement {
  private readonly root: string;
  private readonly recorded: RecordedRequirements;
  constructor(root: string, recorded = new RecordedRequirements(root)) {
    this.root = root;
    this.recorded = recorded;
  }

  violations(): readonly string[] {
    return [...this.referenceViolations(), ...this.recorded.violations()];
  }

  private referenceViolations(): readonly string[] {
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
