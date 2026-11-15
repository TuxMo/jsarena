import EN from "../../core/ui/locale/en.json";

export type RunToggleProps = {
  readonly running: boolean;
  readonly runnable: boolean;
  readonly label: string;
  readonly onRun: () => void;
  readonly onStop: () => void;
};

export function RunToggle({ running, runnable, label, onRun, onStop }: RunToggleProps) {
  return running ? (
    <button type="button" className="danger" onClick={onStop}>
      {EN.workbench.stop}
    </button>
  ) : (
    <button type="button" className="primary" onClick={onRun} disabled={!runnable}>
      {label}
    </button>
  );
}
