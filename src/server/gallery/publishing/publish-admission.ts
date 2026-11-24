import type { AccountId } from "../../../core/identity/account-id";
import { BotDescription } from "../../../core/identity/bot-description";
import { DisplayName } from "../../../core/identity/display-name";
import { AccessProblem, PublishProblem } from "../../../core/problems/code";
import { Visibility } from "../../../core/visibility/facts";
import { ApiError } from "../../problems/api-error";
import type { RateEvents } from "../../rate/events";
import { RatePolicy } from "../../rate/policy";
import type { Handles } from "./handles";
export type Content = {
  readonly visibility: string;
  readonly displayName: string;
  readonly description: string;
};
export class PublishAdmission {
  constructor(
    private readonly handles: Handles,
    private readonly rates: RateEvents,
  ) {}
  async admit(owner: AccountId, content: Content, now: number): Promise<void> {
    await this.requireHandle(owner);
    this.assertContent(content);
    await this.rates.admit(owner, RatePolicy.PUBLISH, now);
  }
  assertContent(content: Content): void {
    if (content.visibility !== Visibility.PUBLIC.name) {
      throw ApiError.of(PublishProblem.VISIBILITY_UNSUPPORTED);
    }
    DisplayName.of(content.displayName);
    BotDescription.of(content.description);
  }
  private async requireHandle(owner: AccountId): Promise<void> {
    if (!(await this.handles.isSet(owner))) {
      throw ApiError.of(AccessProblem.HANDLE_REQUIRED);
    }
  }
}
