export interface RawNode {
  readonly type: string;
  readonly start: number;
  readonly end: number;
  readonly [key: string]: unknown;
}

export class RawValue {
  private readonly value: unknown;

  constructor(value: unknown) {
    this.value = value;
  }

  nodes(): RawNode[] {
    const candidates = Array.isArray(this.value) ? this.value : [this.value];
    return candidates.filter((candidate): candidate is RawNode => this.isNode(candidate));
  }

  private isNode(candidate: unknown): boolean {
    return (
      typeof candidate === "object" &&
      candidate !== null &&
      typeof (candidate as RawNode).type === "string"
    );
  }
}
