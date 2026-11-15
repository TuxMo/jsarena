import { PublishedDate } from "./published-date";

export function FirstPublished({ at }: { readonly at: number }) {
  const published = new PublishedDate(at);
  return <time dateTime={published.isoDay()}>{published.text()}</time>;
}
