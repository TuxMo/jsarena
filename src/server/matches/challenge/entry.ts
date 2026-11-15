import type { ChallengeParties, OpenRequest, Parties } from "./parties";

export class ChallengeEntry {
  constructor(private readonly parties: ChallengeParties) {}

  async admitted(request: OpenRequest): Promise<Parties> {
    const parties = await this.parties.load(request);
    parties.assertAdmitted();
    return parties;
  }
}
