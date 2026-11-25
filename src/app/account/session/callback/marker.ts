import EN from "../../../../core/ui/locale/frame.en.json";
import { Notice } from "../notice";
import type { PageLocation } from "./browser-page";
export type Memory = { readonly remembers: () => Promise<boolean> };
export class MarkerUrl {
  private static readonly BASE = "https://page.invalid";
  private static readonly MARKER = "auth";
  private static readonly PROVIDER_ERROR = "error";
  private static readonly DONE = "done";
  private static readonly FAILED = "failed";
  private readonly url: URL;
  constructor(page: string) {
    this.url = new URL(page, MarkerUrl.BASE);
  }
  marker(): CallbackMarker {
    const { searchParams } = this.url;
    const returned = searchParams.get(MarkerUrl.MARKER);
    return this.classified(returned, searchParams.has(MarkerUrl.PROVIDER_ERROR));
  }
  without(): string {
    const { searchParams } = this.url;
    searchParams.delete(MarkerUrl.MARKER);
    searchParams.delete(MarkerUrl.PROVIDER_ERROR);
    return this.relative();
  }
  done(): string {
    return this.attach(MarkerUrl.DONE);
  }
  failed(): string {
    return this.attach(MarkerUrl.FAILED);
  }
  private classified(returned: string | null, errored: boolean): CallbackMarker {
    if (returned === MarkerUrl.FAILED || (returned === MarkerUrl.DONE && errored)) {
      return new Failed();
    }
    return returned === MarkerUrl.DONE ? new Done() : new NoMarker();
  }
  private attach(marker: string): string {
    const { searchParams } = this.url;
    searchParams.set(MarkerUrl.MARKER, marker);
    return this.relative();
  }
  private relative(): string {
    const { pathname, search, hash } = this.url;
    return `${pathname}${search}${hash}`;
  }
}
export abstract class CallbackMarker {
  abstract tidy(page: PageLocation): void;
  shouldCheck(memory: Memory): Promise<boolean> {
    return memory.remembers();
  }
  signedInNotice(): Notice {
    return Notice.none();
  }
  unreachedNotice(): Notice {
    return Notice.none();
  }
  endedNotice(): Notice {
    return Notice.of(EN.account.expired);
  }
  declinedNotice(): Notice {
    return Notice.none();
  }
}
export class NoMarker extends CallbackMarker {
  tidy(): void {}
}
abstract class Returned extends CallbackMarker {
  abstract appendedTo(page: string): string;
  tidy(page: PageLocation): void {
    page.replace(new MarkerUrl(page.current()).without());
  }
}
export class Done extends Returned {
  appendedTo(page: string): string {
    return new MarkerUrl(page).done();
  }
  override shouldCheck(): Promise<boolean> {
    return Promise.resolve(true);
  }
  override signedInNotice(): Notice {
    return Notice.of(EN.account.signedIn);
  }
  override unreachedNotice(): Notice {
    return Notice.of(EN.account.unavailable);
  }
  override endedNotice(): Notice {
    return Notice.of(EN.account.denied);
  }
}
export class Failed extends Returned {
  appendedTo(page: string): string {
    return new MarkerUrl(page).failed();
  }
  override shouldCheck(): Promise<boolean> {
    return Promise.resolve(false);
  }
  override declinedNotice(): Notice {
    return Notice.of(EN.account.denied);
  }
}
