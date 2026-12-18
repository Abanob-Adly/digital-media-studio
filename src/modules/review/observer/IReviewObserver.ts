import type { ProjectStatus, UserRole } from "../../../core/interfaces";

export interface ReviewEvent {
  projectId: string;
  projectName: string;
  actorRole: UserRole;
  fromStatus: ProjectStatus;
  toStatus: ProjectStatus;
  comment: string;
  timestamp: string;
}

export interface IReviewObserver {
  update(event: ReviewEvent): void;
}
