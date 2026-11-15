import { Changes } from "./changes";

export class BatchResults {
  constructor(private readonly results: readonly Changes[]) {}

  first(): Changes {
    return this.results[0] ?? new Changes(0);
  }

  last(): Changes {
    return this.results.at(-1) ?? new Changes(0);
  }
}
