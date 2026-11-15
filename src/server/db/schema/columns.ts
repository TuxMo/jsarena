import { type AnySQLiteColumn, integer, text } from "drizzle-orm/sqlite-core";
export class ForeignColumn {
  constructor(
    private readonly name: string,
    private readonly target: () => AnySQLiteColumn,
  ) {}
  column() {
    const required = text(this.name).notNull();
    return required.references(this.target, { onDelete: "cascade" });
  }
  keyed() {
    const key = text(this.name).primaryKey();
    return key.references(this.target, { onDelete: "cascade" });
  }
}
export class TimestampColumn {
  constructor(private readonly name: string) {}
  column() {
    return integer(this.name, { mode: "timestamp_ms" }).notNull();
  }
}
export class UniqueColumn {
  constructor(private readonly name: string) {}
  column() {
    const required = text(this.name).notNull();
    return required.unique();
  }
}
export class CounterColumn {
  constructor(
    private readonly name: string,
    private readonly initial: number,
  ) {}
  column() {
    const required = integer(this.name).notNull();
    return required.default(this.initial);
  }
}
export class FlagColumn {
  constructor(private readonly name: string) {}
  column() {
    const required = integer(this.name, { mode: "boolean" }).notNull();
    return required.default(false);
  }
}
export class VocabularyColumn<Value extends string> {
  constructor(private readonly names: readonly Value[]) {}
  values(): [Value, ...Value[]] {
    return [...this.names] as [Value, ...Value[]];
  }
}
