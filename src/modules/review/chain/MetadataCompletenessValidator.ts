import type { IProject } from "../../../core/interfaces";
import { PublishValidator } from "./PublishValidator";
import type { ValidationResult } from "./PublishValidator";

export class MetadataCompletenessValidator extends PublishValidator {
  protected check(project: IProject): ValidationResult {
    const hasId = project.id.trim().length > 0;
    const hasTitle = project.title.trim().length > 0;
    const passed = hasId && hasTitle;
    let message = "Required project metadata is complete.";
    if (!hasId) {
      message = "Project ID is missing.";
    } else if (!hasTitle) {
      message = "Project title is required before publishing.";
    }
    return {
      name: "Metadata completeness",
      passed,
      message,
    };
  }
}
