import React, { useEffect, useRef, useState } from "react";
import type { IProject } from "../../core/interfaces";
import { initialProject } from "../../core/mockData";
import { ExportJobBuilder } from "./ExportJobBuilder";
import { runExportPackaging } from "./ExportJobRunner";
import type {
  ExportJobState,
  ExportPresetId,
  ExportResolution,
} from "./ExportTypes";

interface ExportModalProps {
  project?: IProject;
  isOpen?: boolean;
  onClose?: () => void;
}

const INITIAL_JOB_STATE: ExportJobState = {
  status: "idle",
  progress: 0,
  message: "Ready to export",
  summary: null,
  error: null,
};

export const ExportModal: React.FC<ExportModalProps> = ({
  project = initialProject,
  isOpen = true,
  onClose,
}) => {
  const [presetId, setPresetId] = useState<ExportPresetId>("web");
  const [resolution, setResolution] = useState<ExportResolution>("1080p");
  const [includeWatermark, setIncludeWatermark] = useState<boolean>(false);
  const [preserveMetadata, setPreserveMetadata] = useState<boolean>(true);
  const [jobState, setJobState] = useState<ExportJobState>(INITIAL_JOB_STATE);

  const intervalRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  if (!isOpen) {
    return null;
  }

  const handlePresetChange = (nextPreset: ExportPresetId) => {
    setPresetId(nextPreset);
    setResolution(nextPreset === "archive" ? "4K" : "1080p");
    if (nextPreset === "archive") {
      setPreserveMetadata(true);
    }
  };

  const handleStartExport = () => {
    clearTimer();

    const config = new ExportJobBuilder(project)
      .withPreset(presetId)
      .withResolution(resolution)
      .withWatermark(includeWatermark)
      .includeMetadata(preserveMetadata)
      .build();

    let summary: ExportJobState["summary"] = null;
    try {
      summary = runExportPackaging(project, config);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Export failed due to an unknown error.";
      setJobState({
        status: "error",
        progress: 0,
        message: "Export failed",
        summary: null,
        error: message,
      });
      return;
    }

    setJobState({
      status: "running",
      progress: 0,
      message: `Building ${config.outputFileName} (${presetId})...`,
      summary: null,
      error: null,
    });

    let currentProgress = 0;
    intervalRef.current = window.setInterval(() => {
      currentProgress = Math.min(100, currentProgress + 20);

      if (currentProgress < 100) {
        setJobState({
          status: "running",
          progress: currentProgress,
          message: `Packaging media... ${currentProgress}%`,
          summary: null,
          error: null,
        });
      } else {
        clearTimer();
        setJobState({
          status: "completed",
          progress: 100,
          message: "Export completed",
          summary,
          error: null,
        });
      }
    }, 250);
  };

  const handleReset = () => {
    clearTimer();
    setJobState(INITIAL_JOB_STATE);
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: 16, borderRadius: 8, maxWidth: 480 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3>Export Studio — {project.title}</h3>
        {onClose && (
          <button type="button" onClick={onClose}>
            Close
          </button>
        )}
      </div>

      <div style={{ marginTop: 12 }}>
        <label htmlFor="export-preset">Preset (Strategy): </label>
        <select
          id="export-preset"
          value={presetId}
          disabled={jobState.status === "running"}
          onChange={(e) => handlePresetChange(e.target.value as ExportPresetId)}
        >
          <option value="social">Social</option>
          <option value="web">Web</option>
          <option value="archive">Archive</option>
        </select>
      </div>

      <div style={{ marginTop: 10 }}>
        <label htmlFor="export-resolution">Resolution: </label>
        <select
          id="export-resolution"
          value={resolution}
          disabled={jobState.status === "running"}
          onChange={(e) => setResolution(e.target.value as ExportResolution)}
        >
          <option value="720p">720p</option>
          <option value="1080p">1080p</option>
          <option value="4K">4K</option>
        </select>
      </div>

      <div style={{ marginTop: 10 }}>
        <label>
          <input
            type="checkbox"
            checked={includeWatermark}
            disabled={jobState.status === "running"}
            onChange={(e) => setIncludeWatermark(e.target.checked)}
          />{" "}
          Include Watermark
        </label>
      </div>

      <div style={{ marginTop: 6 }}>
        <label>
          <input
            type="checkbox"
            checked={preserveMetadata}
            disabled={jobState.status === "running" || presetId === "archive"}
            onChange={(e) => setPreserveMetadata(e.target.checked)}
          />{" "}
          Preserve Metadata
        </label>
      </div>

      <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={handleStartExport}
          disabled={jobState.status === "running"}
        >
          {jobState.status === "running" ? "Exporting..." : "Start Export"}
        </button>
        <button type="button" onClick={handleReset}>
          Reset
        </button>
      </div>

      <div style={{ marginTop: 14 }}>
        <div>
          {jobState.message} ({jobState.progress}%)
        </div>
        <div
          style={{
            width: "100%",
            height: 12,
            backgroundColor: "#eee",
            borderRadius: 6,
            overflow: "hidden",
            marginTop: 6,
          }}
        >
          <div
            style={{
              width: `${jobState.progress}%`,
              height: "100%",
              backgroundColor: jobState.status === "error" ? "#c0392b" : "#2e86de",
              transition: "width 0.2s ease",
            }}
          />
        </div>
      </div>

      {jobState.error && (
        <div style={{ marginTop: 12, color: "#c0392b" }}>
          <strong>Error:</strong> {jobState.error}
        </div>
      )}

      {jobState.summary && (
        <div style={{ marginTop: 12, padding: 10, backgroundColor: "#f7f9fc", borderRadius: 6 }}>
          <div><strong>Output File:</strong> {jobState.summary.fileName}</div>
          <div><strong>Format:</strong> {jobState.summary.format}</div>
          <div><strong>Resolution:</strong> {jobState.summary.resolution}</div>
          <div><strong>Estimated Size:</strong> {jobState.summary.estimatedSizeMB} MB</div>
          <ul>
            {jobState.summary.packagingNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};