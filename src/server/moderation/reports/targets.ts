import { PublishProblem } from "../../../core/problems/code";
import { ReportKind } from "../../../core/visibility/report-kind";
import { ApiError } from "../../problems/api-error";
import { HandleTarget } from "./handle-target";
import { ItemTarget } from "./item-target";
import type { ReportTarget } from "./target";

class TargetSource {
  constructor(
    private readonly kind: string,
    private readonly build: (subject: string) => ReportTarget,
  ) {}
  serves(kind: string): boolean {
    return kind === this.kind;
  }
  targetFor(subject: string): ReportTarget {
    return this.build(subject);
  }
}
export class ReportTargets {
  static readonly STANDARD = new ReportTargets([
    new TargetSource(ReportKind.ITEM.name, (subject) => new ItemTarget(subject)),
    new TargetSource(ReportKind.HANDLE.name, (subject) => new HandleTarget(subject)),
  ]);
  private constructor(private readonly sources: readonly TargetSource[]) {}
  targetFor(kind: string, subject: string): ReportTarget {
    const source = this.sources.find((candidate) => candidate.serves(kind));
    if (source === undefined) {
      throw ApiError.of(PublishProblem.REPORT_UNSUPPORTED_TARGET);
    }
    return source.targetFor(subject);
  }
  accountOf(kind: string, subject: string, itemOwner: string | null): string {
    return this.targetFor(kind, subject).accountOf(itemOwner);
  }
}
