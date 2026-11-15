import { HttpMethod } from "../../../core/contracts/http-method";
import { PageSize } from "../../../core/paging/page-size";
import {
  DraftPageResponse,
  DraftRecordShape,
  ProgressPageResponse,
  ProgressRecordShape,
  UploadResponse,
  VersionRecordShape,
} from "../../../core/responses/sync";
import { ArrayShape, NullableShape } from "../../../core/shape/collections";
import { ExactShape } from "../../../core/shape/exact";
import { AnythingShape } from "../../../core/shape/records";
import type { ParsedOf, Shape } from "../../../core/shape/shape";
import { DraftKeyShape } from "../../../core/versions/draft-key";
import { ProgressKeyShape } from "../../../core/versions/progress-key";
import { Endpoint } from "../endpoint";
import { ApiPath } from "./path";
export type VersionRecord = ParsedOf<VersionRecordShape>;
export type VersionUpload = Omit<VersionRecord, "id">;
export type DraftRecord = ParsedOf<DraftRecordShape>;
export type DraftBody = Omit<DraftRecord, "key">;
export type ProgressRecord = ParsedOf<ProgressRecordShape>;
export type ProgressBody = Omit<ProgressRecord, "key">;
export type DraftPage = ParsedOf<DraftPageResponse>;
export type ProgressPage = ParsedOf<ProgressPageResponse>;
class SyncListing {
  constructor(private readonly path: ApiPath) {}
  endpoint<Value>(cursor: string | undefined, shape: Shape<Value>) {
    const request = { method: HttpMethod.GET.name, path: this.path.page(cursor) };
    return Endpoint.withSession(request, shape);
  }
}
export class SyncedVersions {
  static readonly API = new SyncedVersions(ApiPath.of("/api/versions"));
  constructor(private readonly path: ApiPath) {}
  get(id: string) {
    const request = { method: HttpMethod.GET.name, path: this.path.child(id) };
    return Endpoint.withSession(request, new VersionRecordShape());
  }
  put(id: string, version: VersionUpload) {
    const request = { method: HttpMethod.PUT.name, path: this.path.child(id), body: version };
    return Endpoint.withSession(request, new UploadResponse());
  }
}
export class SyncedDrafts {
  static readonly API = new SyncedDrafts(
    ApiPath.of("/api/drafts"),
    new SyncListing(ApiPath.of("/api/sync/drafts")),
  );
  constructor(
    private readonly path: ApiPath,
    private readonly listing: SyncListing,
  ) {}
  page(cursor: string | undefined) {
    return this.listing.endpoint(cursor, new DraftPageResponse());
  }
  entries(cursor: string | undefined) {
    const entries = new ArrayShape(new AnythingShape(), PageSize.STANDARD.limit());
    const nextCursor = new NullableShape(new DraftKeyShape());
    return this.listing.endpoint(cursor, new ExactShape({ drafts: entries, nextCursor }));
  }
  put(draftKey: string, draft: DraftBody) {
    const request = { method: HttpMethod.PUT.name, path: this.path.child(draftKey), body: draft };
    return Endpoint.withSession(request, new DraftRecordShape());
  }
}
export class SyncedProgress {
  static readonly API = new SyncedProgress(
    ApiPath.of("/api/progress"),
    new SyncListing(ApiPath.of("/api/sync/progress")),
  );
  constructor(
    private readonly path: ApiPath,
    private readonly listing: SyncListing,
  ) {}
  page(cursor: string | undefined) {
    return this.listing.endpoint(cursor, new ProgressPageResponse());
  }
  entries(cursor: string | undefined) {
    const entries = new ArrayShape(new AnythingShape(), PageSize.STANDARD.limit());
    const nextCursor = new NullableShape(new ProgressKeyShape());
    return this.listing.endpoint(cursor, new ExactShape({ progress: entries, nextCursor }));
  }
  put(progressKey: string, entry: ProgressBody) {
    const request = {
      method: HttpMethod.PUT.name,
      path: this.path.child(progressKey),
      body: entry,
    };
    return Endpoint.withSession(request, new ProgressRecordShape());
  }
}
