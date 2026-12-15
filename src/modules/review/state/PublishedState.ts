import type { ProjectStatus, UserRole } from "../../../core/interfaces";
import { BaseReviewState } from "./BaseReviewState";
import type { ReviewAction } from "./IReviewState";
import type { ReviewContext } from "./ReviewContext";
import { DraftState } from "./DraftState";

export class PublishedState extends BaseReviewState {
  readonly name: ProjectStatus = "Published";

  getAllowedActions(role: UserRole): ReviewAction[] {
    if (role === "Publisher") {
      return ["REOPEN_DRAFT"];
    }
    return [];
  }

  reopenAsDraft(ctx: ReviewContext): void {
    ctx.assertRole("Publisher", "reopen draft");
    ctx.transitionTo(new DraftState(), "Reopened as draft after publish.");
  }
}
