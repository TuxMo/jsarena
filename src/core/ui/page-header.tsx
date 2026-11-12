import { useEffect } from "react";
import { EN } from "./locale/en";
import { uiText } from "./text";

export type PageHeaderProps = { readonly title: string; readonly concept: string };

export function PageHeader({ title, concept }: PageHeaderProps) {
  return (
    <header className="page-header">
      <PageHeading title={title} />
      <p className="concept">{concept}</p>
    </header>
  );
}

export function PageHeading({ title }: { readonly title: string }) {
  useEffect(() => {
    document.title = uiText(EN.app.documentTitle, { page: title });
  }, [title]);
  return <h1>{title}</h1>;
}
