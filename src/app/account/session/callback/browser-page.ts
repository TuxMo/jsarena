export interface PageLocation {
  current(): string;
  go(url: string): void;
  replace(url: string): void;
}
export class BrowserPage implements PageLocation {
  current(): string {
    return `${location.pathname}${location.search}${location.hash}`;
  }
  go(url: string): void {
    location.assign(url);
  }
  replace(url: string): void {
    history.replaceState(history.state, "", url);
  }
}
