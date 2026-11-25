import { useEffect } from "react";
import EN from "./locale/frame.en.json";
import { Template } from "./text/template";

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
    document.title = new Template(EN.app.documentTitle).fill({ page: title });
  }, [title]);
  return <h1>{title}</h1>;
}
