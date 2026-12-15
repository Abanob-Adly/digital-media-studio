import type { IReviewObserver, ReviewEvent } from "./IReviewObserver";

export class AuditLogObserver implements IReviewObserver {
  private history: ReviewEvent[] = [];

  update(event: ReviewEvent): void {
    this.history = [...this.history, event];
  }

  getHistory(): ReviewEvent[] {
    return [...this.history];
  }
}
