export class DuplicateSource extends Error {
  constructor() {
    super("duplicate source");
  }
}

export class NoChange extends Error {
  constructor() {
    super("no change");
  }
}
