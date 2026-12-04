import EN from "../../../../core/ui/locale/en.json";
import { type ReportReasonName, ReportReasons } from "../../../../core/visibility/report-reason";

export type ReasonSelectProps = {
  readonly reason: ReportReasonName;
  readonly onChoose: (reason: ReportReasonName) => void;
};

export function ReasonSelect({ reason, onChoose }: ReasonSelectProps) {
  const names = ReportReasons.ALL.names();
  const options = names.map((value) => ({
    value,
    label: EN.published.reportReasons[value],
  }));
  return (
    <div className="field">
      <span>{EN.published.reportReason}</span>
      <SelectMenu
        label={EN.published.reportReason}
        value={reason}
        options={options}
        onChange={(value) => onChoose(ReportReasons.ALL.require(value))}
      />
    </div>
  );
}

import { SelectMenu } from "../../../../core/ui/select/select-menu";
