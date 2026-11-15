import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import type { CountedLine } from "./rejected-lines";

export type RejectedItemProps = { readonly line: string; readonly count: number };

export function RejectedItem({ line, count }: RejectedItemProps) {
  return <li>{count > 1 ? new Template(EN.pit.repeated).fill({ line, count }) : line}</li>;
}

export function RejectedActions({ lines }: { readonly lines: readonly CountedLine[] }) {
  return lines.length === 0 ? (
    <p>{EN.pit.noRejected}</p>
  ) : (
    <ul className="rejected-actions">
      {lines.map(([line, count]) => (
        <RejectedItem key={line} line={line} count={count} />
      ))}
    </ul>
  );
}
