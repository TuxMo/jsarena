import { BotDescriptionLength } from "../../core/identity/bot-description";
import { DisplayNameLength } from "../../core/identity/display-name";
import { HandleLength } from "../../core/identity/handle";
import EN from "../../core/ui/locale/frame.en.json";
import { Template } from "../../core/ui/text/template";
import type { ApiFailure } from "./failure";

type ProblemCopy = typeof EN.problems;
type KnownCode = keyof ProblemCopy["messages"];
export class ProblemMessages {
  static readonly ENGLISH = new ProblemMessages(EN.problems);
  constructor(private readonly copy: ProblemCopy) {}
  messageFor(failure: ApiFailure): string {
    const text = this.textFor(failure.code);
    const wait = failure.wait();
    return wait.appendedTo(text, (base, seconds) => this.retryAfter(base, seconds));
  }
  private textFor(code: string): string {
    const known = Object.hasOwn(this.copy.messages, code);
    return known ? this.filled(this.copy.messages[code as KnownCode]) : this.copy.fallback;
  }
  private filled(text: string): string {
    return new Template(text).fill({
      minimum: HandleLength.STANDARD.minimum(),
      maximum: HandleLength.STANDARD.maximum(),
      characters: DisplayNameLength.STANDARD.characters(),
      descriptionCharacters: BotDescriptionLength.STANDARD.characters(),
    });
  }
  private retryAfter(text: string, seconds: number): string {
    return new Template(this.copy.retry).fill({ text, wait: this.waitText(seconds) });
  }
  private waitText(seconds: number): string {
    const many = new Template(this.copy.manySeconds).fill({ seconds });
    return seconds === 1 ? this.copy.oneSecond : many;
  }
}
