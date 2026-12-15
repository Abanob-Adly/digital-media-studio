import type { ProjectStatus, UserRole } from "../../../core/interfaces";
import type { IReviewState, ReviewAction } from "./IReviewState";
import type { ReviewContext } from "./ReviewContext";

export abstract class BaseReviewState implements IReviewState {
  abstract readonly name: ProjectStatus;

  canEdit(): boolean {
    return false;
  }

  getAllowedActions(_role: UserRole): ReviewAction[] {
    return [];
  }

  submitForReview(_ctx: ReviewContext): void {
    throw new Error(`Cannot submit for review from ${this.name}.`);
  }

  approve(_ctx: ReviewContext, _comment?: string): void {
    throw new Error(`Cannot approve from ${this.name}.`);
  }

  reject(_ctx: ReviewContext, _comment: string): void {
    throw new Error(`Cannot reject from ${this.name}.`);
  }

  publish(_ctx: ReviewContext): void {
    throw new Error(`Cannot publish from ${this.name}.`);
  }

  reopenAsDraft(_ctx: ReviewContext): void {
    throw new Error(`Cannot reopen draft from ${this.name}.`);
  }
}
