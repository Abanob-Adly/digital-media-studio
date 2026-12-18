import type { IProject, UserRole } from "../../../core/interfaces";
import { createPublishValidationChain } from "../chain/ValidationChain";
import type { PublishValidator, ValidationResult } from "../chain/PublishValidator";
import type { ReviewEvent } from "../observer/IReviewObserver";
import { ReviewSubject } from "../observer/ReviewSubject";
import type { IReviewState, ReviewAction } from "./IReviewState";
import { ApprovedState } from "./ApprovedState";
import { DraftState } from "./DraftState";
import { InReviewState } from "./InReviewState";
import { PublishedState } from "./PublishedState";
import { RejectedState } from "./RejectedState";

function createStateForStatus(status: IProject["status"]): IReviewState {
  switch (status) {
    case "Draft":
      return new DraftState();
    case "InReview":
      return new InReviewState();
    case "Approved":
      return new ApprovedState();
    case "Rejected":
      return new RejectedState();
    case "Published":
      return new PublishedState();
    default:
      return new DraftState();
  }
}

export class ReviewContext extends ReviewSubject {
  private currentState: IReviewState;
  private project: IProject;
  private currentRole: UserRole;
  private validationChain: PublishValidator;
  private lastValidationResults: ValidationResult[] = [];

  constructor(project: IProject, validationChain: PublishValidator = createPublishValidationChain()) {
    super();
    this.project = project;
    this.currentRole = project.currentUserRole;
    this.currentState = createStateForStatus(project.status);
    this.validationChain = validationChain;
  }

  getState(): IReviewState {
    return this.currentState;
  }

  getProject(): IProject {
    return this.project;
  }

  getRole(): UserRole {
    return this.currentRole;
  }

  setRole(role: UserRole): void {
    this.currentRole = role;
    this.project = { ...this.project, currentUserRole: role };
  }

  syncProject(project: IProject): void {
    this.project = project;
    this.currentRole = project.currentUserRole;
    if (this.currentState.name !== project.status) {
      this.currentState = createStateForStatus(project.status);
    }
  }

  getAllowedActions(): ReviewAction[] {
    return this.currentState.getAllowedActions(this.currentRole);
  }

  canEdit(): boolean {
    return this.currentState.canEdit();
  }

  getValidationResults(): ValidationResult[] {
    return [...this.lastValidationResults];
  }

  runValidation(): ValidationResult[] {
    this.lastValidationResults = this.validationChain.validate(this.project);
    return this.getValidationResults();
  }

  assertRole(expected: UserRole, action: string): void {
    if (this.currentRole !== expected) {
      throw new Error(`Only ${expected} can ${action}.`);
    }
  }

  setState(nextState: IReviewState): void {
    this.currentState = nextState;
    this.project = { ...this.project, status: nextState.name };
  }

  transitionTo(nextState: IReviewState, comment: string): void {
    const fromStatus = this.currentState.name;
    this.setState(nextState);
    const trimmed = comment.trim();
    if (trimmed.length > 0) {
      this.project = {
        ...this.project,
        reviewComments: [...this.project.reviewComments, trimmed],
      };
    }
    const event: ReviewEvent = {
      projectId: this.project.id,
      projectName: this.project.title?.trim() || "Untitled Project",
      actorRole: this.currentRole,
      fromStatus,
      toStatus: nextState.name,
      comment: trimmed,
      timestamp: new Date().toISOString(),
    };
    this.notify(event);
  }

  submitForReview(): void {
    this.currentState.submitForReview(this);
  }

  approve(comment?: string): void {
    this.currentState.approve(this, comment);
  }

  reject(comment: string): void {
    this.currentState.reject(this, comment);
  }

  publish(): void {
    this.currentState.publish(this);
  }

  reopenAsDraft(): void {
    this.currentState.reopenAsDraft(this);
  }
}
