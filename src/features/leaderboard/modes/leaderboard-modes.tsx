import { useState } from "react";
import EN from "../../../core/ui/locale/en.json";
import type { Board } from "../board";
import { OwnBots } from "../own-bots";
import { Standings } from "../standings";

export type LeaderboardModesProps = {
  readonly board: Board;
  readonly signedIn: boolean;
};

export function LeaderboardModes({ board, signedIn }: LeaderboardModesProps) {
  const [mode, setMode] = useState("overall");
  return (
    <>
      <div className="leaderboard-mode-bar">
        <p>{EN.leaderboard.verifiedOnly}</p>
        <div role="tablist" aria-label={EN.leaderboard.modesLabel}>
          <ModeTab name="overall" active={mode} choose={setMode} />
          <ModeTab name="week" active={mode} choose={setMode} />
          <ModeTab name="mine" active={mode} choose={setMode} />
        </div>
      </div>
      <div role="tabpanel">
        {mode === "overall" ? <Standings board={board} /> : null}
        {mode === "week" ? <p className="leaderboard-empty">{EN.leaderboard.weekEmpty}</p> : null}
        {mode === "mine" ? <Mine board={board} signedIn={signedIn} /> : null}
      </div>
    </>
  );
}

type ModeTabProps = {
  readonly name: "overall" | "week" | "mine";
  readonly active: string;
  readonly choose: (mode: string) => void;
};

export function ModeTab({ name, active, choose }: ModeTabProps) {
  return (
    <button type="button" role="tab" aria-selected={active === name} onClick={() => choose(name)}>
      {EN.leaderboard.modes[name]}
    </button>
  );
}

export function Mine({ board, signedIn }: LeaderboardModesProps) {
  if (!signedIn) {
    return <p className="leaderboard-empty">{EN.leaderboard.mineSignedOut}</p>;
  }
  const own = board.own();
  return own === undefined ? <p role="status">{EN.leaderboard.loading}</p> : <OwnBots mine={own} />;
}
