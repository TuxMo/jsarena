import { ParityCli } from "./cli.ts";

process.exitCode = new ParityCli(process.cwd()).run();
