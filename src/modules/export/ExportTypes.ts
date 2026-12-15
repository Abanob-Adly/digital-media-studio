import type { IProject } from "../../core/interfaces";

export type ExportPresetId = "social" | "web" | "archive";
export type ExportResolution = "1080p" | "4K" | "720p";
export type ExportJobStatus = "idle" | "running" | "completed" | "error";

export interface IExportPackagingStrategy {
  readonly presetId: ExportPresetId;
  readonly label: string;
  readonly containerFormat: string;
  readonly defaultResolution: ExportResolution;
  packageProject(project: IProject, config: ExportJobConfig): ExportOutputSummary;
}

export interface ExportJobConfig {
  projectId: string;
  projectTitle: string;
  presetId: ExportPresetId;
  resolution: ExportResolution;
  includeWatermark: boolean;
  preserveMetadata: boolean;
  outputFileName: string;
}

export interface ExportOutputSummary {
  fileName: string;
  format: string;
  resolution: ExportResolution;
  estimatedSizeMB: number;
  assetCount: number;
  timelineNodeCount: number;
  packagingNotes: string[];
}

export interface ExportJobState {
  status: ExportJobStatus;
  progress: number; // 0 to 100
  message: string;
  summary: ExportOutputSummary | null;
  error: string | null;
}