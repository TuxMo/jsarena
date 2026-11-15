import { SizeCli } from "./cli.ts";

process.exitCode = new SizeCli(process.cwd(), process.argv.slice(2)).run();
