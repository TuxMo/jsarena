import { Violations } from "../report/violations.ts";
import { NodeKinds } from "../syntax/kinds/node-kinds.ts";
import type { ParsedFile } from "../syntax/parsed-file.ts";
import type { Rule } from "./rule.ts";

export class CommentBan implements Rule {
  private static readonly COMMENTS = new NodeKinds(["Line", "Block"]);
  readonly id = "comment";
  private readonly message = "comments are not allowed; rename, extract, or document elsewhere";

  check(file: ParsedFile): Violations {
    const finding = { rule: this.id, message: this.message };
    const comments = file.nodes(CommentBan.COMMENTS);
    return new Violations(comments.map((comment) => file.violation(comment, finding)));
  }
}
