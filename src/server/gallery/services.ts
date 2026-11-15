import { LadderStandings } from "../ladder/standings";
import type { Platform } from "../platform/platform";
import { RateEvents } from "../rate/events";
import { BotQuery } from "./catalogue/bot-query";
import { BotRows } from "./catalogue/bot-rows";
import { Catalogue } from "./catalogue/catalogue";
import { ForkSources } from "./catalogue/fork-sources";
import { Handles } from "./publishing/handles";
import { PublishAdmission } from "./publishing/publish-admission";
import { Publishing } from "./publishing/publishing";
import { Release } from "./publishing/release";
import { Showcase } from "./publishing/showcase";
import { ClaimStatements } from "./shelf/claim-statements";
import { RevisionCommit } from "./shelf/revision-commit";
import { Revisions } from "./shelf/revisions";
import { Shelf } from "./shelf/shelf";
import { SourceClaims } from "./shelf/source-claims";
export class GalleryServices {
  constructor(private readonly platform: Platform) {}
  catalogue(): Catalogue {
    const database = this.platform.database();
    const rows = new BotRows(new BotQuery(database), new ForkSources(database));
    return new Catalogue(rows, new LadderStandings(database));
  }
  publishing(): Publishing {
    const database = this.platform.database();
    const commit = new RevisionCommit(database, new ClaimStatements(database));
    const revisions = new Revisions(commit, new SourceClaims(database));
    return new Publishing(this.admission(), new Release(this.shelf(), revisions));
  }
  showcase(): Showcase {
    return new Showcase(this.admission(), this.shelf());
  }
  private shelf(): Shelf {
    const database = this.platform.database();
    return new Shelf(database, new ClaimStatements(database));
  }
  private admission(): PublishAdmission {
    const database = this.platform.database();
    const rates = new RateEvents(database, this.platform.ids());
    return new PublishAdmission(new Handles(database), rates);
  }
}
