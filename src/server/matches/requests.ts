import { PinnedRevisionShape } from "../../core/responses/match";
import { ExactShape } from "../../core/shape/exact";
import { AnythingShape } from "../../core/shape/records";
import { ReferenceShape } from "../../core/shape/text";

export class ChallengeRequest {
  private readonly shape = new ExactShape({
    ownItemId: new ReferenceShape(),
    opponentItemId: new ReferenceShape(),
  });

  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}

export class ReplayUpload {
  private readonly shape = new ExactShape({
    replay: new AnythingShape(),
    challenger: new PinnedRevisionShape(),
    opponent: new PinnedRevisionShape(),
  });

  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
