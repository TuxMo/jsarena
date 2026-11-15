import EN from "../../../core/ui/locale/en.json";
import { PageHeading } from "../../../core/ui/page-header";
import { LoadFailure, type LoadFailureProps } from "../entry/load-failure";

export function FailedBot({ failure, onRetry }: Pick<LoadFailureProps, "failure" | "onRetry">) {
  return (
    <>
      <PageHeading title={EN.published.botTitle} />
      <LoadFailure summary={EN.published.botFailed} failure={failure} onRetry={onRetry} />
    </>
  );
}
