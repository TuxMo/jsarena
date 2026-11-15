import { useState } from "react";
import { useAccountSession } from "../account-context";
import { HandleFormControls, HandleFormFields, HandleSubmission } from "./handle-form-controls";
import { HandleFormState } from "./handle-form-state";
export function useHandleForm(onSaved: () => void): HandleFormControls {
  const session = useAccountSession();
  const [state, show] = useState(HandleFormState.EMPTY);
  const fields = new HandleFormFields(state, show);
  return new HandleFormControls(fields, new HandleSubmission(session, onSaved));
}
