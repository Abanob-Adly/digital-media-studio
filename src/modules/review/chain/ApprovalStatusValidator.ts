import type { IProject } from "../../../core/interfaces";
import { PublishValidator } from "./PublishValidator";
import type { ValidationResult } from "./PublishValidator";

export class ApprovalStatusValidator extends PublishValidator {
  protected check(project: IProject): ValidationResult {
    const passed = project.status === "Approved";
    return {
      name: "Approval status",
      passed,
      message: passed
        ? "Project has been approved for publishing."
        : "Project must be in Approved status before publishing.",
    };
  }
}
