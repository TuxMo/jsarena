import { useFlag } from "../../../../app/state/use-flag";
import EN from "../../../../core/ui/locale/en.json";
import { ReportForm, type ReportFormProps } from "./form";

export function ReportButton(props: ReportFormProps) {
  const open = useFlag();
  if (open.isRaised()) {
    return <ReportForm {...props} />;
  }
  return (
    <button type="button" onClick={() => open.raise()}>
      {EN.published.report}
    </button>
  );
}
