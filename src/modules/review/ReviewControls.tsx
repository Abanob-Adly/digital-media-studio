import { useEffect, useMemo, useRef, useState } from "react";
import type { IProject } from "../../core/interfaces";
import { AuditLogObserver } from "./observer/AuditLogObserver";
import { NotificationObserver } from "./observer/NotificationObserver";
import type { ReviewNotification } from "./observer/NotificationObserver";
import type { ReviewEvent } from "./observer/IReviewObserver";
import { ReviewContext } from "./state/ReviewContext";
import type { ReviewAction } from "./state/IReviewState";
import { ValidationFailedError } from "./state/ValidationFailedError";
import type { ValidationResult } from "./chain/PublishValidator";

interface ReviewControlsProps {
  project: IProject;
  onProjectChange: (project: IProject) => void;
}

const statusStyles: Record<IProject["status"], string> = {
  Draft: "bg-[#3F3F46] text-[#E4E4E7] border-[#52525B]",
  InReview: "bg-[#1E3A8A]/40 text-[#93C5FD] border-[#1D4ED8]/60",
  Approved: "bg-[#14532D]/40 text-[#86EFAC] border-[#166534]/60",
  Rejected: "bg-[#7F1D1D]/40 text-[#FCA5A5] border-[#991B1B]/60",
  Published: "bg-[#312E81]/40 text-[#C4B5FD] border-[#4338CA]/60",
};

const actionLabels: Record<ReviewAction, string> = {
  SUBMIT_FOR_REVIEW: "Submit for Review",
  APPROVE: "Approve",
  REJECT: "Reject",
  PUBLISH: "Publish",
  REOPEN_DRAFT: "Reopen Draft",
};

const actionStyles: Record<ReviewAction, string> = {
  SUBMIT_FOR_REVIEW: "bg-[#2563EB] hover:bg-[#1D4ED8] border-[#2563EB] text-white",
  APPROVE: "bg-[#16A34A] hover:bg-[#15803D] border-[#16A34A] text-white",
  REJECT: "bg-[#DC2626] hover:bg-[#B91C1C] border-[#DC2626] text-white",
  PUBLISH: "bg-[#7C3AED] hover:bg-[#6D28D9] border-[#7C3AED] text-white",
  REOPEN_DRAFT: "bg-[#27272A] hover:bg-[#3F3F46] border-[#3F3F46] text-[#E4E4E7]",
};

function formatStatus(status: IProject["status"]): string {
  if (status === "InReview") return "In Review";
  return status;
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return timestamp;
  return date.toLocaleString();
}

export function ReviewControls({ project, onProjectChange }: ReviewControlsProps) {
  const auditObserverRef = useRef<AuditLogObserver | null>(null);
  const notificationObserverRef = useRef<NotificationObserver | null>(null);
  const contextRef = useRef<ReviewContext | null>(null);

  if (!auditObserverRef.current) {
    auditObserverRef.current = new AuditLogObserver();
  }
  if (!notificationObserverRef.current) {
    notificationObserverRef.current = new NotificationObserver();
  }
  if (!contextRef.current) {
    contextRef.current = new ReviewContext(project);
    contextRef.current.subscribe(auditObserverRef.current);
    contextRef.current.subscribe(notificationObserverRef.current);
  }

  const context = contextRef.current;
  const auditObserver = auditObserverRef.current;
  const notificationObserver = notificationObserverRef.current;

  const [status, setStatus] = useState<IProject["status"]>(project.status);
  const [canEdit, setCanEdit] = useState<boolean>(context.canEdit());
  const [allowedActions, setAllowedActions] = useState<ReviewAction[]>(context.getAllowedActions());
  const [notifications, setNotifications] = useState<ReviewNotification[]>(notificationObserver.getNotifications());
  const [history, setHistory] = useState<ReviewEvent[]>(auditObserver.getHistory());
  const [unreadCount, setUnreadCount] = useState<number>(notificationObserver.getUnreadCount());
  const [activeCommentAction, setActiveCommentAction] = useState<ReviewAction | null>(null);
  const [commentText, setCommentText] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);
  const [showValidation, setShowValidation] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAuditLog, setShowAuditLog] = useState(false);

  useEffect(() => {
    context.syncProject(project);
    setStatus(context.getProject().status);
    setCanEdit(context.canEdit());
    setAllowedActions(context.getAllowedActions());
  }, [context, project]);

  const syncView = () => {
    const nextProject = context.getProject();
    setStatus(nextProject.status);
    setCanEdit(context.canEdit());
    setAllowedActions(context.getAllowedActions());
    setNotifications(notificationObserver.getNotifications());
    setHistory(auditObserver.getHistory());
    setUnreadCount(notificationObserver.getUnreadCount());
    onProjectChange(nextProject);
  };

  const closeCommentModal = () => {
    setActiveCommentAction(null);
    setCommentText("");
    setActionError(null);
  };

  const runAction = (action: ReviewAction, comment?: string) => {
    setActionError(null);
    try {
      if (action === "SUBMIT_FOR_REVIEW") {
        context.submitForReview();
      } else if (action === "APPROVE") {
        context.approve(comment);
      } else if (action === "REJECT") {
        context.reject(comment ?? "");
      } else if (action === "PUBLISH") {
        const results = context.runValidation();
        setValidationResults(results);
        setShowValidation(true);
        context.publish();
      } else if (action === "REOPEN_DRAFT") {
        context.reopenAsDraft();
      }
      syncView();
      closeCommentModal();
      if (action === "PUBLISH") {
        setValidationResults(context.getValidationResults());
        setShowValidation(true);
      }
    } catch (error) {
      if (error instanceof ValidationFailedError) {
        setValidationResults(error.results);
        setShowValidation(true);
        setActionError(null);
      } else if (error instanceof Error) {
        setActionError(error.message);
      } else {
        setActionError("Action failed.");
      }
    }
  };

  const handleActionClick = (action: ReviewAction) => {
    setActionError(null);
    if (action === "APPROVE" || action === "REJECT") {
      setActiveCommentAction(action);
      setCommentText("");
      return;
    }
    runAction(action);
  };

  const handleCommentSubmit = () => {
    if (!activeCommentAction) return;
    if (activeCommentAction === "REJECT" && commentText.trim().length === 0) {
      setActionError("A comment is required to reject.");
      return;
    }
    runAction(activeCommentAction, commentText);
  };

  const handleMarkNotificationsRead = () => {
    notificationObserver.markAllAsRead();
    setNotifications(notificationObserver.getNotifications());
    setUnreadCount(notificationObserver.getUnreadCount());
  };

  const statusBadgeClass = useMemo(() => statusStyles[status], [status]);

  return (
    <div className="flex items-center gap-3 relative">
      <div className="flex items-center gap-2 font-mono text-[11px] text-[#A1A1AA]">
        <span className={`px-2 py-0.5 border ${statusBadgeClass}`}>{formatStatus(status)}</span>
        <span className={`px-2 py-0.5 border ${canEdit ? "border-[#166534]/60 text-[#86EFAC] bg-[#14532D]/20" : "border-[#3F3F46] text-[#A1A1AA] bg-[#27272A]"}`}>
          {canEdit ? "EDITABLE" : "LOCKED"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {allowedActions.map((action) => (
          <button
            key={action}
            onClick={() => handleActionClick(action)}
            className={`font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border transition cursor-pointer ${actionStyles[action]}`}
          >
            {actionLabels[action]}
          </button>
        ))}
      </div>

      <div className="relative">
        <button
          onClick={() => {
            setShowNotifications((value) => !value);
            setShowAuditLog(false);
          }}
          className="relative font-mono text-[11px] px-2 py-1 border border-[#3F3F46] bg-[#27272A] text-[#E4E4E7] hover:bg-[#3F3F46] transition cursor-pointer"
          aria-label="Notifications"
          title="Notifications"
        >
          Bell
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-white text-[9px] leading-4 text-center">
              {unreadCount}
            </span>
          )}
        </button>

        {showNotifications && (
          <div className="absolute right-0 top-9 w-80 bg-[#1C1C1F] border border-[#3F3F46] shadow-xl z-30">
            <div className="px-3 py-2 border-b border-[#2E2E32] flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">Notifications</span>
              <button
                onClick={handleMarkNotificationsRead}
                className="font-mono text-[10px] text-[#60A5FA] hover:text-[#93C5FD] cursor-pointer"
              >
                Mark all read
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-3 py-4 text-xs text-[#71717A]">No notifications yet.</div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`px-3 py-2 border-b border-[#27272A] ${notification.read ? "opacity-70" : ""}`}
                  >
                    <div className="text-xs text-[#E4E4E7]">{notification.message}</div>
                    <div className="font-mono text-[10px] text-[#71717A] mt-1">
                      {formatTimestamp(notification.timestamp)}
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="px-3 py-2 border-t border-[#2E2E32] flex items-center justify-between">
              <button
                onClick={() => {
                  setShowAuditLog(true);
                  setShowNotifications(false);
                }}
                className="font-mono text-[10px] text-[#A1A1AA] hover:text-[#E4E4E7] cursor-pointer"
              >
                Open audit log
              </button>
              <button
                onClick={() => setShowNotifications(false)}
                className="font-mono text-[10px] text-[#71717A] hover:text-[#E4E4E7] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        onClick={() => {
          setShowAuditLog((value) => !value);
          setShowNotifications(false);
        }}
        className="font-mono text-[11px] px-2 py-1 border border-[#3F3F46] bg-[#27272A] text-[#E4E4E7] hover:bg-[#3F3F46] transition cursor-pointer"
      >
        Audit Log
      </button>

      {activeCommentAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40">
          <div className="w-full max-w-md bg-[#1C1C1F] border border-[#3F3F46] p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-[#F4F4F5]">
                {activeCommentAction === "REJECT" ? "Reject with Comment" : "Approve"}
              </h3>
              <button
                onClick={closeCommentModal}
                className="font-mono text-[10px] text-[#A1A1AA] hover:text-[#E4E4E7] cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-[#A1A1AA] mb-3">
              {activeCommentAction === "REJECT"
                ? "A comment is required to reject this project."
                : "Add an optional approval comment."}
            </p>
            <textarea
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              className="w-full h-28 bg-[#18181B] border border-[#3F3F46] text-[#E4E4E7] text-sm p-2 outline-none focus:border-[#3B82F6] resize-none"
              placeholder={activeCommentAction === "REJECT" ? "Explain what needs to change..." : "Optional comment..."}
            />
            {actionError && <div className="mt-2 text-xs text-[#FCA5A5]">{actionError}</div>}
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                onClick={closeCommentModal}
                className="font-mono text-[10px] uppercase tracking-wider px-3 py-1.5 border border-[#3F3F46] bg-[#27272A] text-[#E4E4E7] hover:bg-[#3F3F46] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleCommentSubmit}
                className={`font-mono text-[10px] uppercase tracking-wider px-3 py-1.5 border cursor-pointer ${
                  activeCommentAction === "REJECT"
                    ? "bg-[#DC2626] hover:bg-[#B91C1C] border-[#DC2626] text-white"
                    : "bg-[#16A34A] hover:bg-[#15803D] border-[#16A34A] text-white"
                }`}
              >
                {activeCommentAction === "REJECT" ? "Confirm Reject" : "Confirm Approve"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showValidation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40">
          <div className="w-full max-w-lg bg-[#1C1C1F] border border-[#3F3F46] p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-[#F4F4F5]">Pre-Publish Validation</h3>
              <button
                onClick={() => setShowValidation(false)}
                className="font-mono text-[10px] text-[#A1A1AA] hover:text-[#E4E4E7] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="space-y-2">
              {validationResults.length === 0 ? (
                <div className="text-xs text-[#71717A]">No validation has been run yet.</div>
              ) : (
                validationResults.map((result) => (
                  <div
                    key={result.name}
                    className={`p-2 border ${result.passed ? "border-[#166534]/60 bg-[#14532D]/10" : "border-[#991B1B]/60 bg-[#7F1D1D]/10"}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-[#E4E4E7]">{result.name}</span>
                      <span className={`font-mono text-[10px] ${result.passed ? "text-[#86EFAC]" : "text-[#FCA5A5]"}`}>
                        {result.passed ? "PASS" : "FAIL"}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#A1A1AA] mt-1">{result.message}</div>
                  </div>
                ))
              )}
            </div>
            {validationResults.some((result) => !result.passed) && (
              <div className="mt-3 text-xs text-[#FCA5A5]">
                Publishing is blocked until all validation checks pass.
              </div>
            )}
          </div>
        </div>
      )}

      {showAuditLog && (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowAuditLog(false)} />
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-[#1C1C1F] border-l border-[#3F3F46] shadow-2xl flex flex-col">
            <div className="px-4 py-3 border-b border-[#2E2E32] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-[#F4F4F5]">Audit Log</h3>
                <p className="font-mono text-[10px] text-[#71717A] mt-0.5">Chronological review transitions</p>
              </div>
              <button
                onClick={() => setShowAuditLog(false)}
                className="font-mono text-[10px] text-[#A1A1AA] hover:text-[#E4E4E7] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {history.length === 0 ? (
                <div className="px-4 py-6 text-xs text-[#71717A]">No review events recorded yet.</div>
              ) : (
                history
                  .slice()
                  .reverse()
                  .map((event, index) => (
                    <div key={`${event.timestamp}-${index}`} className="px-4 py-3 border-b border-[#27272A]">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[10px] text-[#93C5FD]">
                          {formatStatus(event.fromStatus)} {"->"} {formatStatus(event.toStatus)}
                        </span>
                        <span className="font-mono text-[10px] text-[#71717A]">{formatTimestamp(event.timestamp)}</span>
                      </div>
                      <div className="text-[11px] text-[#A1A1AA] mt-1">Actor: {event.actorRole}</div>
                      {event.comment && <div className="text-xs text-[#E4E4E7] mt-2">{event.comment}</div>}
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {actionError && !activeCommentAction && !showValidation && (
        <div className="absolute top-9 right-0 max-w-xs text-[11px] text-[#FCA5A5] bg-[#7F1D1D]/20 border border-[#991B1B]/60 px-2 py-1">
          {actionError}
        </div>
      )}
    </div>
  );
}
