import type { IProject } from "../../core/interfaces";
import { getExportStrategy } from "./ExportStrategies";
import type { ExportJobConfig, ExportOutputSummary } from "./ExportTypes";

export function validateExportReadiness(project: IProject): string | null {
  if (!project.title.trim()) {
    return "Cannot export: Project title is missing.";
  }
  if (project.rootTimeline.length === 0 && project.assets.length === 0) {
    return "Cannot export: Project has no timeline clips or media assets.";
  }
  return null;
}

export function runExportPackaging(
  project: IProject,
  config: ExportJobConfig
): ExportOutputSummary {
  const validationError = validateExportReadiness(project);
  if (validationError) {
    throw new Error(validationError);
  }

  const strategy = getExportStrategy(config.presetId);
  return strategy.packageProject(project, config);
}