import { useId } from "react";

export type ApiSectionProps = {
  readonly title: string;
  readonly lines: readonly string[];
};

export function ApiSection({ title, lines }: ApiSectionProps) {
  const headingId = useId();
  return (
    <>
      <h3 id={headingId}>{title}</h3>
      <ul aria-labelledby={headingId}>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </>
  );
}
