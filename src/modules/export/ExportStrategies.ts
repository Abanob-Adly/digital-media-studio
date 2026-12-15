import type { IProject } from "../../core/interfaces";
import type {
  ExportJobConfig,
  ExportOutputSummary,
  ExportPresetId,
  ExportResolution,
  IExportPackagingStrategy,
} from "./ExportTypes";

function calculateBaseSizeMB(project: IProject): number {
  const rawSum = project.assets.reduce((acc, asset) => acc + asset.sizeMB, 0);
  return Number((rawSum > 0 ? rawSum : 5).toFixed(1));
}

export class SocialExportStrategy implements IExportPackagingStrategy {
  readonly presetId: ExportPresetId = "social";
  readonly label = "Social (Vertical / Fast Share)";
  readonly containerFormat = "MP4 (H.264 AAC)";
  readonly defaultResolution: ExportResolution = "1080p";

  packageProject(project: IProject, config: ExportJobConfig): ExportOutputSummary {
    const baseSize = calculateBaseSizeMB(project);
    const scaledSize = Number((baseSize * 0.75).toFixed(1));

    return {
      fileName: config.outputFileName,
      format: this.containerFormat,
      resolution: config.resolution,
      estimatedSizeMB: scaledSize,
      assetCount: project.assets.length,
      timelineNodeCount: project.rootTimeline.length,
      packagingNotes: [
        "Optimized bitrate for social feeds",
        config.includeWatermark ? "Creator watermark burned in" : "No watermark applied",
        config.preserveMetadata ? "Basic tags retained" : "Stripped extra metadata",
      ],
    };
  }
}

export class WebExportStrategy implements IExportPackagingStrategy {
  readonly presetId: ExportPresetId = "web";
  readonly label = "Web (Balanced Streaming)";
  readonly containerFormat = "WebM / MP4";
  readonly defaultResolution: ExportResolution = "1080p";

  packageProject(project: IProject, config: ExportJobConfig): ExportOutputSummary {
    const baseSize = calculateBaseSizeMB(project);
    const scaledSize = Number((baseSize * 0.85).toFixed(1));

    return {
      fileName: config.outputFileName,
      format: this.containerFormat,
      resolution: config.resolution,
      estimatedSizeMB: scaledSize,
      assetCount: project.assets.length,
      timelineNodeCount: project.rootTimeline.length,
      packagingNotes: [
        "Fast-start headers enabled for browser playback",
        config.includeWatermark ? "Watermark overlay enabled" : "Clean frame output",
        config.preserveMetadata ? "Title & creator metadata kept" : "Minimal web metadata",
      ],
    };
  }
}

export class ArchiveExportStrategy implements IExportPackagingStrategy {
  readonly presetId: ExportPresetId = "archive";
  readonly label = "Archive (High-Quality Master)";
  readonly containerFormat = "MOV / Lossless-Simulated";
  readonly defaultResolution: ExportResolution = "4K";

  packageProject(project: IProject, config: ExportJobConfig): ExportOutputSummary {
    const baseSize = calculateBaseSizeMB(project);
    const scaledSize = Number((baseSize * 1.4).toFixed(1));

    return {
      fileName: config.outputFileName,
      format: this.containerFormat,
      resolution: config.resolution,
      estimatedSizeMB: scaledSize,
      assetCount: project.assets.length,
      timelineNodeCount: project.rootTimeline.length,
      packagingNotes: [
        "High-bitrate master profile for long-term storage",
        config.includeWatermark ? "Archive stamp included" : "Unwatermarked master",
        "Full project & asset metadata preserved",
      ],
    };
  }
}

export function getExportStrategy(presetId: ExportPresetId): IExportPackagingStrategy {
  switch (presetId) {
    case "social":
      return new SocialExportStrategy();
    case "web":
      return new WebExportStrategy();
    case "archive":
      return new ArchiveExportStrategy();
  }
}