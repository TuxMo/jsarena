import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { render, unmountAll } from "@specs/helpers/ui/render";
import type { RunControls } from "@src/app/run/run-controls";
import { Finished, Idle, Running } from "@src/app/run/run-state";
import { useRun } from "@src/app/run/use-run";
import { ServicesScope } from "@src/app/services/services-scope";
import { RunCancelledError } from "@src/core/sandbox/worker/client";
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

type Probe = { current: RunControls<string> | undefined };

function Harness({ probe }: { readonly probe: Probe }) {
  probe.current = useRun<string>();
  return <output>{probe.current.status()}</output>;
}

async function mount(): Promise<Probe> {
  const probe: Probe = { current: undefined };
  await render(
    <ServicesScope.HERE.context.Provider value={ServicesScope.HERE.held(await specServices())}>
      <Harness probe={probe} />
    </ServicesScope.HERE.context.Provider>,
  );
  return probe;
}

function run(probe: Probe): RunControls<string> {
  return probe.current as RunControls<string>;
}

describe("useRun", () => {
  it("starts idle with no status text", async () => {
    const probe = await mount();
    expect([run(probe).isRunning(), run(probe).result(), run(probe).status()]).toEqual([
      false,
      undefined,
      "",
    ]);
  });

  it("shows the starting text, then progress reports", async () => {
    const probe = await mount();
    const gate = Promise.withResolvers<string>();
    await act(async () =>
      run(probe).start((report) => {
        report("halfway");
        return gate.promise;
      }, "starting"),
    );
    expect([run(probe).isRunning(), run(probe).status()]).toEqual([true, "halfway"]);
    await act(async () => gate.resolve("done"));
  });

  it("finishes with the task's result", async () => {
    const probe = await mount();
    await act(async () => run(probe).start(async () => "result", "starting"));
    await expect.poll(() => run(probe).result()).toBe("result");
  });

  it("treats a cancelled task as stopped", async () => {
    const probe = await mount();
    await act(async () =>
      run(probe).start(() => Promise.reject(new RunCancelledError()), "starting"),
    );
    await expect.poll(() => run(probe).status()).toBe("Stopped. Your code is unchanged.");
  });

  it("reports any other failure calmly, without losing the code", async () => {
    const probe = await mount();
    await act(async () =>
      run(probe).start(() => Promise.reject(new Error("unexpected")), "starting"),
    );
    await expect
      .poll(() => run(probe).status())
      .toBe("Something went wrong while running your strategy. Your code is unchanged.");
  });
  it("ignores a superseded run that settles after a newer one started", async () => {
    const probe = await mount();
    const first = Promise.withResolvers<string>();
    await act(async () => run(probe).start(() => first.promise, "first"));
    await act(async () => run(probe).start(async () => "second result", "second"));
    await act(async () => first.resolve("first result"));
    await expect.poll(() => run(probe).result()).toBe("second result");
  });
  it("ignores progress from a superseded run", async () => {
    const probe = await mount();
    const reports: ((progress: string) => void)[] = [];
    const task = (report: (progress: string) => void) => {
      reports.push(report);
      return new Promise<string>(() => undefined);
    };
    await act(async () => run(probe).start(task, "first"));
    await act(async () => run(probe).start(task, "second"));
    await act(async () => reports[0]?.("stale progress"));
    expect(run(probe).status()).toBe("second");
  });
});

describe("RunState", () => {
  it("gives the result of a finished run and nothing otherwise", () => {
    expect([new Finished(7).result(), new Running("busy").result(), Idle.AT_REST.result()]).toEqual(
      [7, undefined, undefined],
    );
  });
});
