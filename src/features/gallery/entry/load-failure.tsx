import type { ApiFailure } from "../../../app/api/failure";
import EN from "../../../core/ui/locale/en.json";

export type LoadFailureProps = {
  readonly summary: string;
  readonly failure: ApiFailure;
  readonly onRetry: () => void;
};

export function LoadFailure({ summary, failure, onRetry }: LoadFailureProps) {
  return (
    <div role="alert" className="notice">
      <p>{summary}</p>
      <p>{failure.message()}</p>
      <button type="button" onClick={onRetry}>
        {EN.remote.retry}
      </button>
    </div>
  );
}
