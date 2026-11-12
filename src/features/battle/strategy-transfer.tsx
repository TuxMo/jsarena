import { EN } from "../../core/ui/locale/en";

const EXPORT_FILE_NAME = "jsarena-strategy.json";

const STRATEGY_FILE_TYPES = "application/json,.json";

export type StrategyTransferProps = {
  readonly exportUrl: string | undefined;
  readonly onExport: () => void;
  readonly onImport: (file: File) => void;
};

export function StrategyTransfer({ exportUrl, onExport, onImport }: StrategyTransferProps) {
  return (
    <>
      <button type="button" onClick={onExport}>
        {EN.pit.export}
      </button>
      {exportUrl !== undefined && (
        <a href={exportUrl} download={EXPORT_FILE_NAME}>
          {EN.pit.download}
        </a>
      )}
      <label className="file-picker">
        {EN.pit.import}
        <input
          type="file"
          accept={STRATEGY_FILE_TYPES}
          onChange={(event) => chosen(event.target, onImport)}
        />
      </label>
    </>
  );
}

function chosen(input: HTMLInputElement, onImport: (file: File) => void): void {
  const file = input.files?.[0];
  input.value = "";
  if (file !== undefined) {
    onImport(file);
  }
}
