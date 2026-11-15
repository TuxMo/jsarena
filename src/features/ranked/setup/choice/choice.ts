export type Identified = { readonly id: string };

export class Choice<Item extends Identified> {
  constructor(
    private readonly items: readonly Item[],
    private readonly chosenId: string | undefined,
  ) {}

  selected(): Item | undefined {
    return this.items.find((item) => item.id === this.chosenId) ?? this.items[0];
  }
}

export class ChoiceControls<Item extends Identified> {
  constructor(
    private readonly choice: Choice<Item>,
    private readonly change: (id: string) => void,
  ) {}

  selected(): Item | undefined {
    return this.choice.selected();
  }

  choose(id: string): void {
    this.change(id);
  }
}
