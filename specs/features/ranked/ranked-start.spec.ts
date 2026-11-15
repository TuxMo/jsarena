import { ScriptedServer } from "@specs/helpers/platform/scripted-server";
import { ApiFailure } from "@src/app/api/failure";
import { Latest } from "@src/app/remote/latest";
import { RunChannel } from "@src/app/run/run-channel";
import { RunControls } from "@src/app/run/run-controls";
import { RunLaunch } from "@src/app/run/run-launch";
import { Finished, Idle, type RunState } from "@src/app/run/run-state";
import { RankedChallenge } from "@src/features/ranked/duel/challenge";
import { RankedMatch } from "@src/features/ranked/duel/match";
import { type ChallengeOutcome, Refused } from "@src/features/ranked/duel/outcome";
import { RankedStart } from "@src/features/ranked/ranked-start";
import { describe, expect, it, vi } from "vitest";

const runtimes = { decide: () => Promise.reject(new Error("not run")) };
const challenge = new RankedChallenge(new ScriptedServer([]).api, new RankedMatch(runtimes));
function start(state: RunState<ChallengeOutcome>): RankedStart {
  const launch = new RunLaunch({ cancel: vi.fn() }, new RunChannel(new Latest(), vi.fn()));
  return new RankedStart(new RunControls(state, launch), challenge);
}
describe("RankedStart", () => {
  it("offers to start before any challenge", () => {
    expect(start(Idle.AT_REST).startLabel()).toBe("Start challenge");
  });
  it("offers a retry once a challenge has finished", () => {
    const refused = new Refused(ApiFailure.of("rate.limited"));
    expect(start(new Finished(refused)).startLabel()).toBe("Try again");
  });
});
