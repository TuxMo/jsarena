import EN from "../../core/ui/locale/en.json";
import type { ApiFailure } from "../api/failure";

export type RemoteFailureProps = { readonly failure: ApiFailure; readonly onRetry: () => void };

export function RemoteFailure({ failure, onRetry }: RemoteFailureProps) {
  return (
    <div role="alert" className="notice">
      <p>{failure.message()}</p>
      <button type="button" onClick={onRetry}>
        {EN.remote.retry}
      </button>
    </div>
  );
}
