import EN from "../../../../core/ui/locale/en.json";
import { type ReportReasonName, ReportReasons } from "../../../../core/visibility/report-reason";

export type ReasonSelectProps = {
  readonly reason: ReportReasonName;
  readonly onChoose: (reason: ReportReasonName) => void;
};

export function ReasonSelect({ reason, onChoose }: ReasonSelectProps) {
  const options = ReportReasons.ALL.names();
  return (
    <label>
      {EN.published.reportReason}
      <select
        value={reason}
        onChange={({ target }) => onChoose(ReportReasons.ALL.require(target.value))}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {EN.published.reportReasons[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
