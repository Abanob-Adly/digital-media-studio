import type { IReviewObserver, ReviewEvent } from "./IReviewObserver";

export interface ReviewNotification {
  id: string;
  message: string;
  timestamp: string;
  read: boolean;
  event: ReviewEvent;
}

export class NotificationObserver implements IReviewObserver {
  private notifications: ReviewNotification[] = [];

  update(event: ReviewEvent): void {
    const projectName = event.projectName?.trim() || "Untitled Project";
    const message = `Project "${projectName}" moved from ${event.fromStatus} to ${event.toStatus} by ${event.actorRole}`;
    const notification: ReviewNotification = {
      id: `${event.projectId}-${event.timestamp}-${this.notifications.length + 1}`,
      message,
      timestamp: event.timestamp,
      read: false,
      event,
    };
    this.notifications = [notification, ...this.notifications];
  }

  getNotifications(): ReviewNotification[] {
    return [...this.notifications];
  }

  getUnreadCount(): number {
    return this.notifications.filter((notification) => !notification.read).length;
  }

  markAllAsRead(): void {
    this.notifications = this.notifications.map((notification) => ({
      ...notification,
      read: true,
    }));
  }
}
