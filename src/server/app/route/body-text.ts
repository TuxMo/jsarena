import { ShapeProblem } from "../../../core/problems/code";
import { ApiError } from "../../problems/api-error";
export class BodyText {
  constructor(private readonly text: string) {}
  json(): unknown {
    return this.text === "" ? undefined : this.parsed();
  }
  private parsed(): unknown {
    try {
      return JSON.parse(this.text);
    } catch {
      throw ApiError.of(ShapeProblem.INVALID);
    }
  }
}
