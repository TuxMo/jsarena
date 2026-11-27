import type { ExpressionName } from "../../appearance/expression";
import type { PaletteName } from "../../appearance/palette";
import type { AccessoryName, EyeStyleName, MouthStyleName } from "../../appearance/parts";
import type { SilhouetteName } from "../../appearance/silhouette";
import type { ChallengeReasonName } from "../../challenges/types";
import type { DiagnosticKindName, ResultProblemName } from "../../contracts/decision";
import type { BlockReasonName, RejectionReasonName } from "../../contracts/event";
import type { KnownLanguageName } from "../../contracts/strategy";
import type { DuelReasonName } from "../../engine/match/duel";
import type { ImportProblemName } from "../../storage/import-problem";
import type English from "./en.json";
import type FrameEnglish from "./frame.en.json";

export type DiagnosticCopy = {
  readonly title: string;
  readonly explanation: string;
  readonly recovery: string;
};

export type LanguageCopy = {
  readonly name: string;
  readonly logLine: string;
  readonly diagnostics: Readonly<Partial<Record<DiagnosticKindName, Partial<DiagnosticCopy>>>>;
};

export type VerdictCopy = { readonly player: string; readonly other: string };

export type CopyTables = {
  readonly diagnostics: Record<DiagnosticKindName, DiagnosticCopy>;
  readonly resultProblems: Record<ResultProblemName, string>;
  readonly blockReasons: Record<BlockReasonName, string>;
  readonly rejectionReasons: Record<RejectionReasonName, string>;
  readonly challengeReasons: Record<ChallengeReasonName, string>;
  readonly duelReasons: Record<DuelReasonName, VerdictCopy>;
  readonly look: {
    readonly palettes: Record<PaletteName, string>;
    readonly silhouettes: Record<SilhouetteName, string>;
    readonly eyes: Record<EyeStyleName, string>;
    readonly mouths: Record<MouthStyleName, string>;
    readonly accessories: Record<AccessoryName, string>;
  };
  readonly expressions: Record<ExpressionName, string>;
  readonly gallery: { readonly expressionOptions: Record<ExpressionName, string> };
  readonly importProblems: Record<ImportProblemName, string>;
  readonly languageCopy: Record<KnownLanguageName, LanguageCopy>;
};

type Complete<Copy extends CopyTables> = Copy;

export type EnglishCopy = Complete<typeof English & typeof FrameEnglish>;
