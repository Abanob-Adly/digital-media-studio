import type { IReviewObserver, ReviewEvent } from "./IReviewObserver";

export class ReviewSubject {
  private observers: IReviewObserver[] = [];

  subscribe(observer: IReviewObserver): void {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
    }
  }

  unsubscribe(observer: IReviewObserver): void {
    this.observers = this.observers.filter((entry) => entry !== observer);
  }

  notify(event: ReviewEvent): void {
    this.observers.forEach((observer) => observer.update(event));
  }
}
