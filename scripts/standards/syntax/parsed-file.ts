import { Place } from "../report/place.ts";
import { type Finding, Violation } from "../report/violation.ts";
import { NodeKinds } from "./kinds/node-kinds.ts";
import { ModuleMember } from "./module/module-member.ts";
import { NodePart } from "./node-part.ts";
import type { SourceFile } from "./source-file.ts";
import type { SyntaxNode } from "./syntax-node.ts";

export class ParsedFile {
  private readonly source: SourceFile;
  private readonly root: SyntaxNode;
  constructor(source: SourceFile, root: SyntaxNode) {
    this.source = source;
    this.root = root;
  }
  path(): string {
    return this.source.path();
  }
  isSpec(): boolean {
    return this.source.isSpec();
  }
  nodes(kinds: NodeKinds): SyntaxNode[] {
    const nodes = this.root.descendants();
    return nodes.filter((node) => kinds.contains(node));
  }
  functions(): SyntaxNode[] {
    return this.nodes(NodeKinds.FUNCTION);
  }
  classes(): SyntaxNode[] {
    return this.nodes(NodeKinds.CLASS);
  }
  moduleMembers(): ModuleMember[] {
    const statements = this.root.members(NodePart.BODY);
    return statements.map((statement) => new ModuleMember(statement));
  }
  lineCount(node: SyntaxNode): number {
    return this.source.lineOf(node.end()) - this.source.lineOf(node.start()) + 1;
  }
  fileViolation(finding: Finding): Violation {
    return this.violation(this.root, finding);
  }
  violation(node: SyntaxNode, finding: Finding): Violation {
    const line = this.source.lineOf(node.start());
    return new Violation(new Place(this.path(), line), finding);
  }
}
