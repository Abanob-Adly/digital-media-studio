import type { ProjectStatus, UserRole } from "../../../core/interfaces";
import { BaseReviewState } from "./BaseReviewState";
import type { ReviewAction } from "./IReviewState";
import type { ReviewContext } from "./ReviewContext";
import { InReviewState } from "./InReviewState";

export class DraftState extends BaseReviewState {
  readonly name: ProjectStatus = "Draft";

  canEdit(): boolean {
    return true;
  }

  getAllowedActions(role: UserRole): ReviewAction[] {
    if (role === "Creator") {
      return ["SUBMIT_FOR_REVIEW"];
    }
    return [];
  }

  submitForReview(ctx: ReviewContext): void {
    ctx.assertRole("Creator", "submit for review");
    ctx.transitionTo(new InReviewState(), "Submitted for review.");
  }
}
