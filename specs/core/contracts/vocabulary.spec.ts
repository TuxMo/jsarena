import {
  DecisionKind,
  DiagnosticKind,
  DiagnosticKinds,
  ResultProblem,
} from "@src/core/contracts/decision";
import { BlockReason, EventKind, RejectionReason } from "@src/core/contracts/event";
import { HttpMethod } from "@src/core/contracts/http-method";
import { ActorStatus, ActorStatuses, CellKind, CellKinds } from "@src/core/contracts/state";
import { Language } from "@src/core/contracts/strategy";
import { ReleaseVersions } from "@src/core/contracts/versions";
import { ChallengeLabel } from "@src/core/ranked/challenge-status";
import { VerificationState } from "@src/core/ranked/verification";
import { CombatantRole } from "@src/core/replay/record";
import { UploadStatus } from "@src/core/versions/upload-status";
import { Lifecycle, Moderation, OwnerStatus, Visibility } from "@src/core/visibility/facts";
import { TakedownAction } from "@src/core/visibility/moderation-state";
import { ReportKind } from "@src/core/visibility/report-kind";
import { ReportReason } from "@src/core/visibility/report-reason";
import { describe, expect, it } from "vitest";

type Member = { equals(other: unknown): boolean };

describe("named vocabularies", () => {
  it.each<[string, Member, Member]>([
    ["DiagnosticKind", DiagnosticKind.TIMEOUT, DiagnosticKind.SYNTAX_ERROR],
    ["ResultProblem", ResultProblem.NOT_JSON, ResultProblem.NO_RESULT],
    ["DecisionKind", DecisionKind.ACTION, DecisionKind.FAULT],
    ["EventKind", EventKind.MOVED, EventKind.WAITED],
    ["BlockReason", BlockReason.WALL, BlockReason.EDGE],
    ["RejectionReason", RejectionReason.SELF, RejectionReason.ALLY],
    ["HttpMethod", HttpMethod.GET, HttpMethod.POST],
    ["CellKind", CellKind.WALL, CellKind.EXIT],
    ["ActorStatus", ActorStatus.ACTIVE, ActorStatus.FAULTED],
    ["UploadStatus", UploadStatus.CREATED, UploadStatus.CONFLICT],
    ["VerificationState", VerificationState.LOCAL, VerificationState.VOIDED],
    ["ChallengeLabel", ChallengeLabel.OPEN, ChallengeLabel.EXPIRED],
    ["CombatantRole", CombatantRole.PLAYER, CombatantRole.DUMMY],
    ["Visibility", Visibility.PUBLIC, Visibility.PRIVATE],
    ["Lifecycle", Lifecycle.ACTIVE, Lifecycle.UNPUBLISHED],
    ["Moderation", Moderation.VISIBLE, Moderation.TAKEN_DOWN],
    ["OwnerStatus", OwnerStatus.ACTIVE, OwnerStatus.BANNED],
    ["ReportKind", ReportKind.ITEM, ReportKind.HANDLE],
    ["ReportReason", ReportReason.COPIED, ReportReason.OTHER],
    ["TakedownAction", TakedownAction.TAKEDOWN, TakedownAction.RESTORE],
  ])("%s equals itself and no other member", (_vocabulary, member, other) => {
    void _vocabulary;
    expect([member.equals(member), member.equals(other)]).toEqual([true, false]);
  });

  it("gives each cell kind the symbol its board rows use", () => {
    expect(
      [CellKind.FLOOR, CellKind.WALL, CellKind.TRAP, CellKind.EXIT].map((kind) => kind.symbol),
    ).toEqual([".", "#", "^", "E"]);
  });

  it.each([
    [".", "floor"],
    ["#", "wall"],
    ["^", "trap"],
    ["E", "exit"],
    ["?", undefined],
  ])("names the cell kind drawn as %s", (symbol, name) => {
    expect(CellKinds.ALL.nameOf(symbol)).toBe(name);
  });
  it.each(["invalid-result", "unsupported-result", "result-too-large"])(
    "treats %s as a problem with the returned result",
    (name) => {
      expect(DiagnosticKinds.ALL.find(name)?.isResultProblem()).toBe(true);
    },
  );
  it.each(["timeout", "syntax-error", "invalid-response"])(
    "treats %s as a fault rather than a result problem",
    (name) => {
      expect(DiagnosticKinds.ALL.find(name)?.isResultProblem()).toBe(false);
    },
  );
  it.each(["teleport", 3, "__proto__"])("finds no diagnostic kind named %j", (name) => {
    expect(DiagnosticKinds.ALL.find(name)).toBeUndefined();
  });
  it("names javascript as the supported language", () => {
    expect(Language.JAVASCRIPT.equals(Language.JAVASCRIPT)).toBe(true);
  });

  it("reports the current engine, player API and replay schema versions", () => {
    const current = ReleaseVersions.CURRENT;
    expect([current.engine(), current.playerApi(), current.replaySchema()]).toEqual([1, 1, 1]);
  });
});

describe("vocabulary collections", () => {
  it("lists every diagnostic kind by name", () => {
    expect(DiagnosticKinds.ALL.names()).toContain("syntax-error");
    expect(DiagnosticKinds.ALL.names()).toHaveLength(13);
  });

  it("lists the actor statuses by name", () => {
    expect(ActorStatuses.ALL.names()).toEqual(["active", "defeated", "faulted"]);
  });
});
