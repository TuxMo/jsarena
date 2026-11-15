import type { ReactNode } from "react";
import type { ApiFailure } from "../api/failure";
export type RemoteViews<Value> = {
  readonly loading: () => ReactNode;
  readonly failed: (failure: ApiFailure) => ReactNode;
  readonly ready: (value: Value) => ReactNode;
};
export interface Remote<Value> {
  show(views: RemoteViews<Value>): ReactNode;
}
export class Pending implements Remote<never> {
  static readonly WAITING = new Pending();
  show(views: RemoteViews<never>): ReactNode {
    return views.loading();
  }
}
export class Failed implements Remote<never> {
  readonly #failure: ApiFailure;
  constructor(failure: ApiFailure) {
    this.#failure = failure;
  }
  show(views: RemoteViews<never>): ReactNode {
    return views.failed(this.#failure);
  }
}
export class Ready<Value> implements Remote<Value> {
  readonly #value: Value;
  constructor(value: Value) {
    this.#value = value;
  }
  show(views: RemoteViews<Value>): ReactNode {
    return views.ready(this.#value);
  }
}
