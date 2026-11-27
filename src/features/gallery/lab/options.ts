import { Pose, type PoseName } from "../../../core/appearance/reactions";
import { VocabularyTerm } from "../../../core/vocabulary/terms";

export class LabPose extends VocabularyTerm<PoseName> {
  static readonly STEP = new LabPose(Pose.STEP.name);
  static readonly LUNGE = new LabPose(Pose.LUNGE.name);
  static readonly HIT = new LabPose(Pose.HIT.name);
  static readonly VICTORY = new LabPose(Pose.VICTORY.name);
  static readonly SLUMP = new LabPose(Pose.SLUMP.name);
  private constructor(name: PoseName) {
    super(name);
  }
}
export class LabPoses {
  static readonly ALL = new LabPoses([
    LabPose.STEP,
    LabPose.LUNGE,
    LabPose.HIT,
    LabPose.VICTORY,
    LabPose.SLUMP,
  ]);
  private constructor(private readonly members: readonly LabPose[]) {}
  names(): PoseName[] {
    return this.members.map(({ name }) => name);
  }
  find(candidate: string): PoseName {
    const pose = this.members.find(({ name }) => name === candidate);
    return pose?.name as PoseName;
  }
}

export class LabBackdrop extends VocabularyTerm<string> {
  static readonly LEARN = new LabBackdrop("learn", "Learn");
  static readonly BATTLE = new LabBackdrop("battle", "Battle");
  static readonly LIGHT = new LabBackdrop("light", "Light");
  static readonly DARK = new LabBackdrop("dark", "Dark");
  static readonly CONTRAST = new LabBackdrop("contrast", "High contrast");
  private constructor(
    name: string,
    readonly label: string,
  ) {
    super(name);
  }
}
export class LabBackdrops {
  static readonly ALL = new LabBackdrops([
    LabBackdrop.LEARN,
    LabBackdrop.BATTLE,
    LabBackdrop.LIGHT,
    LabBackdrop.DARK,
    LabBackdrop.CONTRAST,
  ]);
  private constructor(private readonly members: readonly LabBackdrop[]) {}
  list(): readonly LabBackdrop[] {
    return this.members;
  }
}
