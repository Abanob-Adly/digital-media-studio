import type { ProjectStatus, UserRole } from "../../../core/interfaces";
import { BaseReviewState } from "./BaseReviewState";
import type { ReviewAction } from "./IReviewState";
import type { ReviewContext } from "./ReviewContext";
import { DraftState } from "./DraftState";
import { PublishedState } from "./PublishedState";
import { ValidationFailedError } from "./ValidationFailedError";

export class ApprovedState extends BaseReviewState {
  readonly name: ProjectStatus = "Approved";

  getAllowedActions(role: UserRole): ReviewAction[] {
    if (role === "Publisher") {
      return ["PUBLISH", "REOPEN_DRAFT"];
    }
    return [];
  }

  publish(ctx: ReviewContext): void {
    ctx.assertRole("Publisher", "publish");
    const results = ctx.runValidation();
    if (results.some((result) => !result.passed)) {
      throw new ValidationFailedError(results);
    }
    ctx.transitionTo(new PublishedState(), "Published.");
  }

  reopenAsDraft(ctx: ReviewContext): void {
    ctx.assertRole("Publisher", "reopen draft");
    ctx.transitionTo(new DraftState(), "Reopened as draft by publisher.");
  }
}
