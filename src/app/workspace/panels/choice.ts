export class WorkspacePanelChoices {
  constructor(private readonly members: readonly WorkspacePanelChoice[]) {}
  static create(): WorkspacePanelChoices {
    return new WorkspacePanelChoices([
      WorkspacePanelChoice.ARENA,
      WorkspacePanelChoice.CODE,
      WorkspacePanelChoice.DETAILS,
    ]);
  }
  list(): readonly WorkspacePanelChoice[] {
    return this.members;
  }
}

export class WorkspacePanelChoice {
  static readonly ARENA = new WorkspacePanelChoice("arena", "Arena");
  static readonly CODE = new WorkspacePanelChoice("code", "Code");
  static readonly DETAILS = new WorkspacePanelChoice("details", "Details");
  private constructor(
    readonly name: string,
    readonly label: string,
  ) {}
  is(other: WorkspacePanelChoice): boolean {
    return this === other;
  }
  className(selected: WorkspacePanelChoice): string {
    return this.is(selected) ? "workbench-panel selected" : "workbench-panel";
  }
  panelId(): string {
    return `workbench-${this.name}`;
  }
}
