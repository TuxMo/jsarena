import type { AppearanceIdentity } from "../../../core/contracts/appearance";
import { HttpMethod } from "../../../core/contracts/http-method";
import type { LanguageId } from "../../../core/contracts/strategy";
import {
  BotPageResponse,
  ItemResponse,
  OwnItemsResponse,
  PublishResponse,
} from "../../../core/responses/gallery";
import { ReportResponse } from "../../../core/responses/report";
import type { ParsedOf } from "../../../core/shape/shape";
import type { ForkSource } from "../../../core/versions/draft";
import { ReportKind } from "../../../core/visibility/report-kind";
import type { ReportReasonName } from "../../../core/visibility/report-reason";
import { Endpoint } from "../endpoint";
import { ApiPath } from "./path";
export type BotPage = ParsedOf<BotPageResponse>;
export type OwnItems = ParsedOf<OwnItemsResponse>;
export type PublishBody = {
  readonly versionId: string;
  readonly language: LanguageId;
  readonly source: string;
  readonly displayName: string;
  readonly description: string;
  readonly appearance: AppearanceIdentity;
  readonly forkSource: ForkSource | null;
  readonly visibility: string;
};
export type EditBody = Pick<
  PublishBody,
  "displayName" | "description" | "appearance" | "visibility"
>;
export class PublishedItems {
  static readonly API = new PublishedItems(ApiPath.of("/api/published"));
  private static readonly OWN_PATH = "/api/me/published";
  private static readonly REPORTS_PATH = "/api/reports";
  constructor(private readonly path: ApiPath) {}
  bot(id: string) {
    return Endpoint.read(this.path.child(id), new BotPageResponse());
  }
  own() {
    const request = { method: HttpMethod.GET.name, path: PublishedItems.OWN_PATH };
    return Endpoint.withSession(request, new OwnItemsResponse());
  }
  publish(body: PublishBody) {
    const request = { method: HttpMethod.POST.name, path: this.path.child(), body };
    return Endpoint.withSession(request, new PublishResponse());
  }
  republish(id: string, body: PublishBody) {
    const request = { method: HttpMethod.PUT.name, path: this.path.child(id), body };
    return Endpoint.withSession(request, new PublishResponse());
  }
  edit(id: string, body: EditBody) {
    const request = { method: HttpMethod.PATCH.name, path: this.path.child(id), body };
    return Endpoint.withSession(request, new ItemResponse());
  }
  unpublish(id: string) {
    const request = { method: HttpMethod.DELETE.name, path: this.path.child(id) };
    return Endpoint.withSession(request, new ItemResponse());
  }
  report(itemId: string, reason: ReportReasonName) {
    const body = { kind: ReportKind.ITEM.name, target: itemId, reason };
    const request = { method: HttpMethod.POST.name, path: PublishedItems.REPORTS_PATH, body };
    return Endpoint.withSession(request, new ReportResponse());
  }
}
