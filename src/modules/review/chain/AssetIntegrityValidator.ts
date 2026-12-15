import type { IProject } from "../../../core/interfaces";
import { PublishValidator } from "./PublishValidator";
import type { ValidationResult } from "./PublishValidator";

export class AssetIntegrityValidator extends PublishValidator {
  protected check(project: IProject): ValidationResult {
    const hasAssets = project.assets.length > 0;
    const allValid = project.assets.every(
      (asset) =>
        asset.id.trim().length > 0 &&
        asset.name.trim().length > 0 &&
        asset.sizeMB > 0 &&
        asset.duration >= 0,
    );
    const passed = hasAssets && allValid;
    let message = "All project assets are present and valid.";
    if (!hasAssets) {
      message = "Project has no assets. Import at least one valid asset before publishing.";
    } else if (!allValid) {
      message = "One or more assets are missing required data or appear corrupted.";
    }
    return {
      name: "Asset integrity",
      passed,
      message,
    };
  }
}
