import { CoverageCli } from "./cli.ts";

process.exitCode = new CoverageCli(process.cwd(), process.env.GITHUB_SHA).run();
