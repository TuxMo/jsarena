import { gitFacts, releaseReport, runPnpmScript } from "./report.ts";

const directory = process.cwd();
const report = releaseReport(gitFacts(directory), (script) => runPnpmScript(script, directory));
process.stdout.write(`${report.lines.join("\n")}\n`);
process.exitCode = report.passed ? 0 : 1;
