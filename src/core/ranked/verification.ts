import { Vocabulary, VocabularyTerm } from "../vocabulary/terms";
export class VerificationState<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly LOCAL = new VerificationState("local");
  static readonly SUBMITTED = new VerificationState("submitted");
  static readonly VERIFIED = new VerificationState("verified");
  static readonly VOIDED = new VerificationState("voided");
}
export type VerificationStateName =
  | typeof VerificationState.LOCAL.name
  | typeof VerificationState.SUBMITTED.name
  | typeof VerificationState.VERIFIED.name
  | typeof VerificationState.VOIDED.name;
export type MatchVerificationName = Exclude<VerificationStateName, "local">;
export class MatchVerifications extends Vocabulary<VerificationState<MatchVerificationName>> {
  static readonly ALL = new MatchVerifications([
    VerificationState.SUBMITTED,
    VerificationState.VERIFIED,
    VerificationState.VOIDED,
  ]);
}
