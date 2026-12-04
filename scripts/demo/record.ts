import { DemoCli } from "./cli.ts";

process.exitCode = await new DemoCli(process.env.BASE_URL).run();
