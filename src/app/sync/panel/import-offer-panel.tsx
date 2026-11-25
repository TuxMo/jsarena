import { useId } from "react";
import EN from "../../../core/ui/locale/frame.en.json";
import type { ImportChoice } from "./import-choice";

export function ImportOfferPanel({ choice }: { readonly choice: ImportChoice }) {
  const titleId = useId();
  return (
    <section className="notice import-offer" aria-labelledby={titleId}>
      <h2 id={titleId}>{EN.sync.offerTitle}</h2>
      <p>{EN.sync.offerBody}</p>
      <div className="button-row">
        <button type="button" onClick={() => void choice.accept()}>
          {EN.sync.accept}
        </button>
        <button type="button" onClick={() => void choice.decline()}>
          {EN.sync.decline}
        </button>
      </div>
    </section>
  );
}
