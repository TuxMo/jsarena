import type { VerificationState } from "../../core/ranked/verification";
import EN from "../../core/ui/locale/en.json";

type ShownState = (typeof VerificationState.LOCAL | typeof VerificationState.SUBMITTED)["name"];

export function VerificationLabel({ state }: { readonly state: ShownState }) {
  return <p className={`badge ${state}`}>{EN.ranked[state]}</p>;
}
