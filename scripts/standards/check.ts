import { fileURLToPath } from "node:url";
import { Allowlist } from "./allowlist/allowlist.ts";
import { StandardsCli } from "./cli.ts";

process.exitCode = new StandardsCli(
  process.cwd(),
  Allowlist.fromFile(fileURLToPath(new URL("./allowlist/allowlist.json", import.meta.url))),
).run(process.argv.slice(2));
