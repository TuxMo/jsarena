import type { SizedFile } from "./build/sized-file.ts";
export class Build {
  private readonly members: readonly SizedFile[];
  constructor(members: readonly SizedFile[]) {
    this.members = members;
  }
  files(): SizedFile[] {
    return [...this.members];
  }
  landingGzip(): number {
    const landing = this.members.filter((file) => file.isLanding());
    return landing.reduce((total, file) => total + file.gzipBytes(), 0);
  }
  find(target: SizedFile): SizedFile | undefined {
    return this.members.find((file) => file.sameAs(target));
  }
  missingFrom(other: Build): SizedFile[] {
    return this.members.filter((file) => other.find(file) === undefined);
  }
}
