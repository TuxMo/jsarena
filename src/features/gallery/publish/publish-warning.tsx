import EN from "../../../core/ui/locale/en.json";

export function PublishWarning() {
  return (
    <p className="notice" role="note">
      {EN.published.publishWarning}
    </p>
  );
}
