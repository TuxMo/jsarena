import { ReleaseCli } from "./cli.ts";

process.exitCode = new ReleaseCli(process.cwd()).run();
