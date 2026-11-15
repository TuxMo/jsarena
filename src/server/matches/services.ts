import { PairWindow } from "../../core/rating/pair-limit";
import type { Platform } from "../platform/platform";
import { RateEvents } from "../rate/events";
import { Acceptance } from "./acceptance/acceptance";
import { ChallengeDesk } from "./challenge/desk";
import { ChallengeEntry } from "./challenge/entry";
import { ChallengeLimits } from "./challenge/limits";
import { ChallengeMinting } from "./challenge/minting";
import { ChallengeParties } from "./challenge/parties";
import { ChallengeService } from "./challenge/service";
import { PairAllowance } from "./pair-allowance";
import { ReplayAdmission } from "./replay/admission";
import { ReplayAttempts } from "./replay/attempts";
import { ReplayCommit } from "./replay/commit";
import { Replayability, ReplayGate } from "./replay/gate";
import { ReplayScoring } from "./replay/scoring";
import { ReplayService } from "./replay/service";
import { ReplaySettlement } from "./replay/settlement";
import { Bots } from "./store/bots";
import { Challenges } from "./store/challenges";
import { MatchResults } from "./store/match-results";
import { PairHistory } from "./store/pair-history";
import { Players } from "./store/players";

export class MatchServices {
  constructor(private readonly platform: Platform) {}

  challenges(): ChallengeService {
    const database = this.platform.database();
    const parties = new ChallengeParties(new Players(database), new Bots(database));
    return new ChallengeService(new ChallengeEntry(parties), this.desk());
  }

  replays(): ReplayService {
    return new ReplayService(this.admission(), this.settlement());
  }

  results(): MatchResults {
    return new MatchResults(this.platform.database());
  }

  private desk(): ChallengeDesk {
    const database = this.platform.database();
    const rates = new RateEvents(database, this.platform.ids());
    const limits = new ChallengeLimits(rates, this.pairs());
    const minting = new ChallengeMinting(new Challenges(database), this.platform.sources());
    return new ChallengeDesk(limits, minting);
  }

  private admission(): ReplayAdmission {
    const challenges = new Challenges(this.platform.database());
    return new ReplayAdmission(new ReplayAttempts(challenges, this.platform.clock()), this.gate());
  }

  private settlement(): ReplaySettlement {
    const scoring = new ReplayScoring(new Bots(this.platform.database()), this.platform.ids());
    return new ReplaySettlement(scoring, new ReplayCommit(this.acceptance(), this.gate()));
  }

  private gate(): ReplayGate {
    const database = this.platform.database();
    const replayability = new Replayability(new Bots(database), new Challenges(database));
    return new ReplayGate(replayability, this.pairs());
  }

  private pairs(): PairAllowance {
    return new PairAllowance(new PairHistory(this.platform.database()));
  }

  private acceptance(): Acceptance {
    const { DB } = this.platform.environment();
    return new Acceptance(DB, PairWindow.STANDARD.window());
  }
}
