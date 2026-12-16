import type { ProjectStatus, UserRole } from "../../../core/interfaces";
import { BaseReviewState } from "./BaseReviewState";
import type { ReviewAction } from "./IReviewState";
import type { ReviewContext } from "./ReviewContext";
import { DraftState } from "./DraftState";
import { InReviewState } from "./InReviewState";

export class RejectedState extends BaseReviewState {
  readonly name: ProjectStatus = "Rejected";

  canEdit(): boolean {
    return true;
  }

  getAllowedActions(role: UserRole): ReviewAction[] {
    if (role === "Creator") {
      return ["REOPEN_DRAFT", "SUBMIT_FOR_REVIEW"];
    }
    return [];
  }

  reopenAsDraft(ctx: ReviewContext): void {
    ctx.assertRole("Creator", "reopen draft");
    ctx.transitionTo(new DraftState(), "Reopened as draft.");
  }

  submitForReview(ctx: ReviewContext): void {
    ctx.assertRole("Creator", "submit for review");
    ctx.transitionTo(new InReviewState(), "Resubmitted for review.");
  }
}
