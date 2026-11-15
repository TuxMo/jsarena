import EN from "../../../core/ui/locale/en.json";
export type NameFieldProps = { readonly name: string; readonly onChange: (name: string) => void };
export function NameField({ name, onChange }: NameFieldProps) {
  return (
    <label>
      {EN.published.publishName}
      <input type="text" value={name} onChange={({ target }) => onChange(target.value)} />
    </label>
  );
}
