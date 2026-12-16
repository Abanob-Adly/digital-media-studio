import type { IProject } from "../../../core/interfaces";
import { PublishValidator } from "./PublishValidator";
import type { ValidationResult } from "./PublishValidator";

export class TimelineNotEmptyValidator extends PublishValidator {
  protected check(project: IProject): ValidationResult {
    const passed = project.rootTimeline.length > 0;
    return {
      name: "Timeline content",
      passed,
      message: passed
        ? "Timeline contains at least one scene or clip."
        : "Timeline is empty. Add at least one clip before publishing.",
    };
  }
}
