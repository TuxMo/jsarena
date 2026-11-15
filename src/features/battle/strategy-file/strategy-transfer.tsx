import EN from "../../../core/ui/locale/en.json";
import { FilePicker } from "./file-picker";
import { StrategyFileType } from "./strategy-file-type";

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
        <a href={exportUrl} download={StrategyFileType.JSON.fileName()}>
          {EN.pit.download}
        </a>
      )}
      <FilePicker accept={StrategyFileType.JSON.accept()} onImport={onImport} />
    </>
  );
}
