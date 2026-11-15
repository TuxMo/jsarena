import EN from "../../../../core/ui/locale/en.json";
import type { ReportState } from "./state";

export function ReportStatus({ state }: { readonly state: ReportState }) {
  return (
    <>
      {state.show({
        idle: () => null,
        sending: () => <p role="status">{EN.published.reportSending}</p>,
        sent: () => <p role="status">{EN.published.reportSent}</p>,
        failed: (message) => <p role="alert">{message}</p>,
      })}
    </>
  );
}
