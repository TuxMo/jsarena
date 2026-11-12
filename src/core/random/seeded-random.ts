const MULBERRY_INCREMENT = 0x6d2b79f5;
const UINT32_RANGE = 2 ** 32;

export class SeededRandom {
  #state: number;

  constructor(seed: number) {
    this.#state = seed >>> 0;
  }

  nextUint32(): number {
    this.#state = (this.#state + MULBERRY_INCREMENT) >>> 0;
    const mixed = Math.imul(this.#state ^ (this.#state >>> 15), this.#state | 1);
    const remixed = mixed ^ (mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61));
    return (remixed ^ (remixed >>> 14)) >>> 0;
  }

  nextInt(bound: number): number {
    return Math.floor((this.nextUint32() / UINT32_RANGE) * bound);
  }

  pick<Item>(items: readonly Item[]): Item {
    if (items.length === 0) {
      throw new RangeError("Cannot pick from an empty list");
    }
    return items[this.nextInt(items.length)] as Item;
  }

  shuffle<Item>(items: readonly Item[]): Item[] {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      swap(shuffled, index, this.nextInt(index + 1));
    }
    return shuffled;
  }
}

function swap<Item>(items: Item[], first: number, second: number): void {
  const held = items[first] as Item;
  items[first] = items[second] as Item;
  items[second] = held;
}
