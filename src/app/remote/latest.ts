import { useState } from "react";

export class Ticket {
  static first(): Ticket {
    return new Ticket(0);
  }
  private constructor(private readonly number: number) {}
  next(): Ticket {
    return new Ticket(this.number + 1);
  }
  isSame(other: Ticket): boolean {
    return this.number === other.number;
  }
}

export class Turn {
  constructor(
    private readonly latest: Latest,
    private readonly ticket: Ticket,
  ) {}
  ifCurrent(action: () => void): void {
    if (this.latest.isCurrent(this.ticket)) {
      action();
    }
  }
}

export class Latest {
  #ticket = Ticket.first();
  begin(): Turn {
    this.#ticket = this.#ticket.next();
    return new Turn(this, this.#ticket);
  }
  isCurrent(ticket: Ticket): boolean {
    return ticket.isSame(this.#ticket);
  }
  guard<Result>(call: Promise<Result>, accept: (result: Result) => void): void {
    const turn = this.begin();
    void call.then((result) => turn.ifCurrent(() => accept(result)));
  }
}

export function useLatest(): Latest {
  return useState(() => new Latest())[0];
}
