import type { ProjectStatus, UserRole } from "../../../core/interfaces";
import { BaseReviewState } from "./BaseReviewState";
import type { ReviewAction } from "./IReviewState";
import type { ReviewContext } from "./ReviewContext";
import { ApprovedState } from "./ApprovedState";
import { RejectedState } from "./RejectedState";

export class InReviewState extends BaseReviewState {
  readonly name: ProjectStatus = "InReview";

  getAllowedActions(role: UserRole): ReviewAction[] {
    if (role === "Reviewer") {
      return ["APPROVE", "REJECT"];
    }
    return [];
  }

  approve(ctx: ReviewContext, comment?: string): void {
    ctx.assertRole("Reviewer", "approve");
    ctx.transitionTo(new ApprovedState(), comment ?? "Approved.");
  }

  reject(ctx: ReviewContext, comment: string): void {
    ctx.assertRole("Reviewer", "reject");
    const trimmed = comment.trim();
    if (!trimmed) {
      throw new Error("A comment is required to reject.");
    }
    ctx.transitionTo(new RejectedState(), trimmed);
  }
}
