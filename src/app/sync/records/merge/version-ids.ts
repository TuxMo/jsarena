export class VersionIds {
  constructor(private readonly ids: readonly string[]) {}

  sameAs(other: VersionIds): boolean {
    const held = new Set(other.ids);
    return this.ids.length === other.ids.length && this.ids.every((id) => held.has(id));
  }
}
