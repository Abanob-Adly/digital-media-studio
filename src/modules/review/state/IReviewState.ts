import type { ProjectStatus, UserRole } from "../../../core/interfaces";
import type { ReviewContext } from "./ReviewContext";

export type ReviewAction =
  | "SUBMIT_FOR_REVIEW"
  | "APPROVE"
  | "REJECT"
  | "PUBLISH"
  | "REOPEN_DRAFT";

export interface IReviewState {
  readonly name: ProjectStatus;
  canEdit(): boolean;
  getAllowedActions(role: UserRole): ReviewAction[];
  submitForReview(ctx: ReviewContext): void;
  approve(ctx: ReviewContext, comment?: string): void;
  reject(ctx: ReviewContext, comment: string): void;
  publish(ctx: ReviewContext): void;
  reopenAsDraft(ctx: ReviewContext): void;
}
