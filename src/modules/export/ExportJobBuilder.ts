import type { IProject } from "../../core/interfaces";
import { getExportStrategy } from "./ExportStrategies";
import type {
  ExportJobConfig,
  ExportPresetId,
  ExportResolution,
} from "./ExportTypes";

export class ExportJobBuilder {
  private projectId = "proj-unknown";
  private projectTitle = "Untitled Project";
  private presetId: ExportPresetId = "web";
  private resolution: ExportResolution = "1080p";
  private includeWatermark = false;
  private preserveMetadata = true;
  private customFileName?: string;

  constructor(project?: IProject) {
    if (project) {
      this.forProject(project);
    }
  }

  forProject(project: IProject): this {
    this.projectId = project.id;
    this.projectTitle = project.title;
    return this;
  }

  withPreset(presetId: ExportPresetId): this {
    this.presetId = presetId;
    const strategy = getExportStrategy(presetId);
    this.resolution = strategy.defaultResolution;
    if (presetId === "archive") {
      this.preserveMetadata = true;
    }
    return this;
  }

  withResolution(resolution: ExportResolution): this {
    this.resolution = resolution;
    return this;
  }

  withWatermark(enabled: boolean): this {
    this.includeWatermark = enabled;
    return this;
  }

  includeMetadata(enabled: boolean): this {
    this.preserveMetadata = enabled;
    return this;
  }

  withFileName(fileName: string): this {
    const trimmed = fileName.trim();
    this.customFileName = trimmed.length > 0 ? trimmed : undefined;
    return this;
  }

  reset(project?: IProject): this {
    this.projectId = project?.id ?? "proj-unknown";
    this.projectTitle = project?.title ?? "Untitled Project";
    this.presetId = "web";
    this.resolution = "1080p";
    this.includeWatermark = false;
    this.preserveMetadata = true;
    this.customFileName = undefined;
    return this;
  }

  build(): ExportJobConfig {
    const safeSlug =
      this.projectTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "") || "export";

    const extension =
      this.presetId === "archive"
        ? "mov"
        : this.presetId === "web"
          ? "webm"
          : "mp4";

    return {
      projectId: this.projectId,
      projectTitle: this.projectTitle,
      presetId: this.presetId,
      resolution: this.resolution,
      includeWatermark: this.includeWatermark,
      preserveMetadata: this.preserveMetadata,
      outputFileName: this.customFileName ?? `${safeSlug}_${this.presetId}.${extension}`,
    };
  }
}