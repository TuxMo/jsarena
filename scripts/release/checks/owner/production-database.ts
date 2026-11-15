import type { RepositoryTexts } from "../../facts/texts.ts";
import type { TrackedFiles } from "../../facts/tracked-files.ts";
import { Listing } from "../../results/listing.ts";
import type { CheckResult } from "../../results/result.ts";
import type { ReleaseCheck } from "../release-check.ts";

export class ProductionDatabaseCheck implements ReleaseCheck {
  private static readonly CONFIGURATION = "wrangler.jsonc";
  private static readonly PRODUCTION_SECTION = /"production"[\s\S]*$/;
  private static readonly PLACEHOLDER = /"database_id":\s*"0{8}-0{4}-0{4}-0{4}-0{12}"/;
  private static readonly LISTING = new Listing("production-database", {
    ok: "Production database identifier supplied",
    problem: `${ProductionDatabaseCheck.CONFIGURATION} needs`,
  });

  result(_tracked: TrackedFiles, texts: RepositoryTexts): CheckResult {
    const configuration = texts.textOf(ProductionDatabaseCheck.CONFIGURATION);
    const production = ProductionDatabaseCheck.PRODUCTION_SECTION.exec(configuration)?.[0] ?? "";
    const missing = ProductionDatabaseCheck.PLACEHOLDER.test(production) || production === "";
    return ProductionDatabaseCheck.LISTING.result(missing ? ["production database_id"] : []);
  }
}
