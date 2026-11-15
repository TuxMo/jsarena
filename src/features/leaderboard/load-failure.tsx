import EN from "../../core/ui/locale/en.json";
export function LoadFailure({ onRetry }: { readonly onRetry: () => void }) {
  return (
    <div>
      <p role="alert">{EN.leaderboard.failed}</p>
      <button type="button" onClick={onRetry}>
        {EN.remote.retry}
      </button>
    </div>
  );
}
