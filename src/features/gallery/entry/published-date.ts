import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";

export class PublishedDate {
  private static readonly FORMAT = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  private static readonly DAY_LENGTH = 10;

  constructor(private readonly at: number) {}

  text(): string {
    const date = PublishedDate.FORMAT.format(new Date(this.at));
    return new Template(EN.published.firstPublished).fill({ date });
  }

  isoDay(): string {
    const iso = new Date(this.at).toISOString();
    return iso.slice(0, PublishedDate.DAY_LENGTH);
  }
}
