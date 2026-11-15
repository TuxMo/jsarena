import { SqlGateway } from "../db/sql-gateway";
import type { Platform } from "../platform/platform";
import { DraftRepository } from "./drafts/repository";
import { DraftService } from "./drafts/service";
import { ProgressRepository } from "./progress/repository";
import { ProgressService } from "./progress/service";
import { VersionRepository } from "./versions/repository";
import { VersionService } from "./versions/service";

export class SyncServices {
  constructor(private readonly platform: Platform) {}

  versions(): VersionService {
    return new VersionService(new VersionRepository(this.gateway()));
  }

  drafts(): DraftService {
    const drafts = new DraftRepository(this.gateway(), this.platform.clock());
    return new DraftService(drafts, new VersionRepository(this.gateway()));
  }

  progress(): ProgressService {
    return new ProgressService(new ProgressRepository(this.gateway()));
  }

  private gateway(): SqlGateway {
    const { DB } = this.platform.environment();
    return new SqlGateway(DB);
  }
}
