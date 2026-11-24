import { IdentityProblem, PublishProblem, SyncProblem } from "../../core/problems/code";
import { Problem, type ProblemFamily } from "./problem";
import { HttpStatus } from "./status";
export class PublishProblems implements ProblemFamily {
  problems(): readonly Problem[] {
    return [...this.publishing(), ...this.reporting(), ...this.syncing()];
  }
  private publishing(): Problem[] {
    return [
      new Problem(PublishProblem.VISIBILITY_UNSUPPORTED, HttpStatus.UNPROCESSABLE),
      new Problem(PublishProblem.CAP_REACHED, HttpStatus.CONFLICT),
      new Problem(PublishProblem.PUBLISH_DUPLICATE, HttpStatus.CONFLICT),
      new Problem(PublishProblem.PUBLISH_NO_CHANGE, HttpStatus.CONFLICT),
      new Problem(IdentityProblem.NAME_TAKEN, HttpStatus.CONFLICT),
    ];
  }
  private reporting(): Problem[] {
    return [
      new Problem(PublishProblem.REPORT_DUPLICATE, HttpStatus.CONFLICT),
      new Problem(PublishProblem.REPORT_UNSUPPORTED_TARGET, HttpStatus.UNPROCESSABLE),
    ];
  }
  private syncing(): Problem[] {
    return [
      new Problem(SyncProblem.VERSION_CONFLICT, HttpStatus.CONFLICT),
      new Problem(SyncProblem.VERSION_MISSING, HttpStatus.CONFLICT),
      new Problem(SyncProblem.DRAFT_CONFLICT, HttpStatus.CONFLICT),
      new Problem(SyncProblem.PROGRESS_CONFLICT, HttpStatus.CONFLICT),
    ];
  }
}
