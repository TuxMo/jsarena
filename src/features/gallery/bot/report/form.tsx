import type { ApiClient } from "../../../../app/api/client";
import EN from "../../../../core/ui/locale/en.json";
import { ReasonSelect } from "./reason-select";
import { ReportStatus } from "./status";
import { useReportForm } from "./use-form";

export type ReportFormProps = { readonly client: ApiClient; readonly itemId: string };

export function ReportForm({ client, itemId }: ReportFormProps) {
  const controls = useReportForm(client, itemId);
  const state = controls.state();
  return (
    <form onSubmit={(event) => controls.submit(event)} className="report-form">
      <ReasonSelect reason={controls.reason()} onChoose={(reason) => controls.choose(reason)} />
      <button type="submit" disabled={state.isSending()}>
        {EN.published.reportSend}
      </button>
      <ReportStatus state={state} />
    </form>
  );
}
