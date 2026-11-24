export interface ProblemCode {
  readonly name: string;
  equals(other: ProblemCode): boolean;
}
export class ShapeProblem implements ProblemCode {
  static readonly INVALID = new ShapeProblem("shape.invalid");
  static readonly TOO_LARGE = new ShapeProblem("payload.too-large");
  private constructor(readonly name: string) {}
  equals(other: ProblemCode): boolean {
    return this.name === other.name;
  }
}
export class IdentityProblem implements ProblemCode {
  static readonly HANDLE_FORMAT = new IdentityProblem("handle.format");
  static readonly HANDLE_DISALLOWED = new IdentityProblem("handle.disallowed");
  static readonly NAME_EMPTY = new IdentityProblem("name.empty");
  static readonly NAME_TOO_LONG = new IdentityProblem("name.too-long");
  static readonly NAME_CONTROL = new IdentityProblem("name.control");
  static readonly NAME_DISALLOWED = new IdentityProblem("name.disallowed");
  static readonly NAME_TAKEN = new IdentityProblem("name.taken");
  static readonly DESCRIPTION_TOO_LONG = new IdentityProblem("description.too-long");
  private constructor(readonly name: string) {}
  equals(other: ProblemCode): boolean {
    return this.name === other.name;
  }
}
export class ReplayProblem implements ProblemCode {
  static readonly SEED_INVALID = new ReplayProblem("seed.invalid");
  static readonly SEED_USED = new ReplayProblem("seed.used");
  static readonly EXPIRED = new ReplayProblem("challenge.expired");
  static readonly MISMATCH = new ReplayProblem("revision.mismatch");
  static readonly SUPERSEDED = new ReplayProblem("revision.superseded");
  private constructor(readonly name: string) {}
  equals(other: ProblemCode): boolean {
    return this.name === other.name;
  }
}
export class AccessProblem implements ProblemCode {
  static readonly AUTH_REQUIRED = new AccessProblem("auth.required");
  static readonly ORIGIN_REFUSED = new AccessProblem("origin.refused");
  static readonly OWNER_REFUSED = new AccessProblem("owner.refused");
  static readonly NOT_FOUND = new AccessProblem("not-found");
  static readonly INTERNAL = new AccessProblem("internal");
  static readonly DATABASE_FAILED = new AccessProblem("db.failed");
  static readonly DELETION_FAILED = new AccessProblem("deletion.failed");
  static readonly FEATURE_UNAVAILABLE = new AccessProblem("feature.unavailable");
  static readonly ACCOUNT_UNAVAILABLE = new AccessProblem("account.unavailable");
  static readonly RATE_LIMITED = new AccessProblem("rate.limited");
  static readonly HANDLE_REQUIRED = new AccessProblem("handle.required");
  static readonly HANDLE_TAKEN = new AccessProblem("handle.taken");
  private constructor(readonly name: string) {}
  equals(other: ProblemCode): boolean {
    return this.name === other.name;
  }
}
export class PublishProblem implements ProblemCode {
  static readonly VISIBILITY_UNSUPPORTED = new PublishProblem("visibility.unsupported");
  static readonly CAP_REACHED = new PublishProblem("cap.reached");
  static readonly FORK_INVALID = new PublishProblem("fork.invalid");
  static readonly PUBLISH_DUPLICATE = new PublishProblem("publish.duplicate");
  static readonly PUBLISH_NO_CHANGE = new PublishProblem("publish.no-change");
  static readonly REPORT_DUPLICATE = new PublishProblem("report.duplicate");
  static readonly REPORT_UNSUPPORTED_TARGET = new PublishProblem("report.unsupported-target");
  private constructor(readonly name: string) {}
  equals(other: ProblemCode): boolean {
    return this.name === other.name;
  }
}
export class SyncProblem implements ProblemCode {
  static readonly VERSION_CONFLICT = new SyncProblem("version.conflict");
  static readonly VERSION_MISSING = new SyncProblem("version.missing");
  static readonly DRAFT_CONFLICT = new SyncProblem("draft.conflict");
  static readonly PROGRESS_CONFLICT = new SyncProblem("progress.conflict");
  private constructor(readonly name: string) {}
  equals(other: ProblemCode): boolean {
    return this.name === other.name;
  }
}
export class ChallengeProblem implements ProblemCode {
  static readonly NOT_PUBLIC = new ChallengeProblem("challenge.not-public");
  static readonly NOT_ON_LADDER = new ChallengeProblem("challenge.not-on-ladder");
  static readonly SELF_CHALLENGE = new ChallengeProblem("self-challenge");
  static readonly PAIR_LIMIT = new ChallengeProblem("pair.limit");
  static readonly REPLAY_INVALID = new ChallengeProblem("replay.invalid");
  static readonly REPLAY_TOO_LARGE = new ChallengeProblem("replay.too-large");
  private constructor(readonly name: string) {}
  equals(other: ProblemCode): boolean {
    return this.name === other.name;
  }
}
