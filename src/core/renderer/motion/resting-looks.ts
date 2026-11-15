import { Pose, type PoseName } from "../../appearance/reactions";
import type { RestingValues } from "./types";

class RestingLook {
  constructor(
    private readonly pose: PoseName,
    private readonly values: RestingValues,
  ) {}
  appliesTo(pose: PoseName | undefined): boolean {
    return this.pose === pose;
  }
  look(): RestingValues {
    return this.values;
  }
}
export class RestingLooks {
  static readonly ALL = new RestingLooks([
    new RestingLook(Pose.COLLAPSE.name, { alpha: 0.4, scaleY: 0.6 }),
    new RestingLook(Pose.SLUMP.name, { alpha: 0.85, scaleY: 0.9 }),
  ]);
  private static readonly STANDING: RestingValues = { alpha: 1, scaleY: 1 };
  private constructor(private readonly members: readonly RestingLook[]) {}
  of(pose: PoseName | undefined): RestingValues {
    const [match] = this.members.filter((member) => member.appliesTo(pose));
    return match === undefined ? RestingLooks.STANDING : match.look();
  }
}
