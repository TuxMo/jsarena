export class MediaQuery {
  static readonly PHONE = new MediaQuery("(max-width: 48rem)");
  static readonly WORKSPACE_NARROW = new MediaQuery("(max-width: 64rem)");
  static readonly NARROW = new MediaQuery("(max-width: 960px)");
  static readonly REDUCED_MOTION = new MediaQuery("(prefers-reduced-motion: reduce)");
  private constructor(private readonly query: string) {}
  matches(): boolean {
    const media = window.matchMedia(this.query);
    return media.matches;
  }
  subscribe(onChange: () => void): () => void {
    const media = window.matchMedia(this.query);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }
}
