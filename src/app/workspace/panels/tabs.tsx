import { type WorkspacePanelChoice, WorkspacePanelChoices } from "./choice";

export type WorkspacePanelTabsProps = {
  readonly selected: WorkspacePanelChoice;
  readonly onSelect: (choice: WorkspacePanelChoice) => void;
};

export function WorkspacePanelTabs({ selected, onSelect }: WorkspacePanelTabsProps) {
  const choices = WorkspacePanelChoices.create();
  const members = choices.list();
  return (
    <div className="workbench-tabs" role="tablist" aria-label="Workbench panels">
      {members.map((choice) => (
        <button
          type="button"
          role="tab"
          key={choice.name}
          aria-selected={choice.is(selected)}
          aria-controls={choice.panelId()}
          onClick={() => onSelect(choice)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}
