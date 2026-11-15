import { NodeKinds } from "./kinds/node-kinds.ts";
import { NodePart } from "./node-part.ts";
import { type RawNode, RawValue } from "./raw-value.ts";
import { Span } from "./span.ts";
export class SyntaxNode {
  private static readonly SCOPES = NodeKinds.FUNCTION.plus(new NodeKinds(["ClassBody"]));
  private readonly raw: RawNode;
  constructor(raw: RawNode) {
    this.raw = raw;
  }
  span(): Span {
    return new Span(this.raw.start, this.raw.end);
  }
  start(): number {
    return this.raw.start;
  }
  end(): number {
    return this.raw.end;
  }
  isOneOf(types: readonly string[]): boolean {
    return types.includes(this.raw.type);
  }
  textOf(part: NodePart): string {
    return String(part.of(this.raw) ?? "");
  }
  flag(part: NodePart): boolean {
    return part.of(this.raw) === true;
  }
  members(part: NodePart): SyntaxNode[] {
    return this.wrap(part.of(this.raw));
  }
  nameOf(part: NodePart): string {
    const names = this.members(part).map((member) => member.textOf(NodePart.NAME));
    return names.join("");
  }
  children(): SyntaxNode[] {
    return Object.values(this.raw).flatMap((value) => this.wrap(value));
  }
  descendants(): SyntaxNode[] {
    return this.children().flatMap((child) => [child, ...child.descendants()]);
  }
  ownDescendants(): SyntaxNode[] {
    return this.children().flatMap((child) => child.within());
  }
  private within(): SyntaxNode[] {
    return SyntaxNode.SCOPES.contains(this) ? [this] : [this, ...this.ownDescendants()];
  }
  private wrap(value: unknown): SyntaxNode[] {
    const raws = new RawValue(value).nodes();
    return raws.map((raw) => new SyntaxNode(raw));
  }
}
