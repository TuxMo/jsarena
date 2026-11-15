import EN from "../../../core/ui/locale/en.json";

export type FilePickerProps = {
  readonly accept: string;
  readonly onImport: (file: File) => void;
};

export class ChosenFile {
  constructor(private readonly input: HTMLInputElement) {}

  deliver(onImport: (file: File) => void): void {
    const file = this.input.files?.[0];
    this.input.value = "";
    if (file !== undefined) {
      onImport(file);
    }
  }
}

export function FilePicker({ accept, onImport }: FilePickerProps) {
  return (
    <label className="file-picker">
      {EN.pit.import}
      <input
        type="file"
        accept={accept}
        onChange={({ target }) => new ChosenFile(target).deliver(onImport)}
      />
    </label>
  );
}
