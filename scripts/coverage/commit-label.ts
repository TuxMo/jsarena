export class CommitLabel {
  private static readonly SHORT_LENGTH = 7;
  private static readonly NO_COMMIT = "local";
  private readonly commit: string | undefined;
  constructor(commit: string | undefined) {
    this.commit = commit;
  }
  text(): string {
    const short = (this.commit ?? "").slice(0, CommitLabel.SHORT_LENGTH);
    return short || CommitLabel.NO_COMMIT;
  }
}
