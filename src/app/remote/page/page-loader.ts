import type { Dispatch, SetStateAction } from "react";
import type { ApiClient } from "../../api/client";
import type { Endpoint } from "../../api/endpoint";
import type { Latest } from "../latest";
import type { PageState, ReadPage } from "./page-state";

export type PageSource<Raw, Item> = {
  readonly endpointAt: (cursor: string | undefined) => Endpoint<Raw>;
  readonly read: ReadPage<Raw, Item>;
};

export class PageLoader<Raw, Item> {
  constructor(
    private readonly client: ApiClient,
    private readonly source: PageSource<Raw, Item>,
  ) {}
  load(
    latest: Latest,
    cursor: string | undefined,
    setState: Dispatch<SetStateAction<PageState<Raw, Item>>>,
  ): void {
    setState((current) => current.waiting());
    latest.guard(this.client.call(this.source.endpointAt(cursor)), (outcome) =>
      setState((current) => current.settled(outcome, cursor, this.source.read)),
    );
  }
}
