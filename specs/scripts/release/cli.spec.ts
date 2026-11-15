import { afterEach, describe, expect, it, vi } from "vitest";
import { ReleaseCli } from "../../../scripts/release/cli.ts";

const outcome = vi.hoisted(() => ({ passed: true }));
const runPnpmScript = vi.hoisted(() =>
  vi.fn<(script: string, directory: string) => boolean>(() => true),
);

vi.mock("../../../scripts/release/facts/git-repository.ts", () => ({
  GitRepository: class {},
}));

vi.mock("../../../scripts/release/pnpm-scripts.ts", () => ({
  PnpmScripts: class {
    private readonly directory: string;
    constructor(directory: string) {
      this.directory = directory;
    }
    run = (script: string) => runPnpmScript(script, this.directory);
  },
}));

vi.mock("../../../scripts/release/tool.ts", () => ({
  ReleaseTool: class {
    private readonly scripts: { run: (script: string) => boolean };
    constructor(_repository: unknown, scripts: { run: (script: string) => boolean }) {
      this.scripts = scripts;
    }
    report = () => {
      this.scripts.run("lint");
      return {
        text: () => "PASS  commands  ok\n",
        exitCode: () => (outcome.passed ? 0 : 1),
      };
    };
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
});

function run(passed: boolean): { written: string; code: number } {
  outcome.passed = passed;
  const written: string[] = [];
  vi.spyOn(process.stdout, "write").mockImplementation((text) => {
    written.push(String(text));
    return true;
  });
  const code = new ReleaseCli("/project").run();
  return { written: written.join(""), code };
}

describe("ReleaseCli", () => {
  it("prints every report line", () => {
    expect(run(true).written).toBe("PASS  commands  ok\n");
  });

  it("exits cleanly when the release is ready", () => {
    expect(run(true).code).toBe(0);
  });

  it("exits with a failure when any check fails", () => {
    expect(run(false).code).toBe(1);
  });

  it("runs each command in the directory it was given", () => {
    run(true);
    expect(runPnpmScript).toHaveBeenCalledWith("lint", "/project");
  });
});
