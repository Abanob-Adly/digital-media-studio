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

  const isRunning = jobState.status === "running";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg bg-[#18181B] border border-[#2E2E32] text-[#E4E4E7] rounded-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="h-11 px-4 bg-[#202023] border-b border-[#2E2E32] flex items-center justify-between">
          <h3 className="font-mono text-xs uppercase tracking-wider text-[#F4F4F5]">
            Export Studio — {project.title}
          </h3>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="font-mono text-xs text-[#A1A1AA] hover:text-white px-2 py-0.5 rounded hover:bg-[#27272A] transition cursor-pointer"
            >
              Close
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 text-xs">
          {/* Preset */}
          <div className="space-y-1">
            <label
              htmlFor="export-preset"
              className="block font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]"
            >
              Preset (Strategy)
            </label>
            <select
              id="export-preset"
              value={presetId}
              disabled={isRunning}
              onChange={(e) => handlePresetChange(e.target.value as ExportPresetId)}
              className="w-full bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] rounded px-3 py-2 outline-none focus:border-[#2563EB] disabled:opacity-50"
            >
              <option value="social">Social</option>
              <option value="web">Web</option>
              <option value="archive">Archive</option>
            </select>
          </div>

          {/* Resolution */}
          <div className="space-y-1">
            <label
              htmlFor="export-resolution"
              className="block font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]"
            >
              Resolution
            </label>
            <select
              id="export-resolution"
              value={resolution}
              disabled={isRunning}
              onChange={(e) => setResolution(e.target.value as ExportResolution)}
              className="w-full bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] rounded px-3 py-2 outline-none focus:border-[#2563EB] disabled:opacity-50"
            >
              <option value="720p">720p</option>
              <option value="1080p">1080p</option>
              <option value="4K">4K</option>
            </select>
          </div>

          {/* Options */}
          <div className="flex flex-col gap-2 pt-1">
            <label className="flex items-center gap-2 text-[#D4D4D8] cursor-pointer">
              <input
                type="checkbox"
                checked={includeWatermark}
                disabled={isRunning}
                onChange={(e) => setIncludeWatermark(e.target.checked)}
                className="accent-[#2563EB] w-3.5 h-3.5"
              />
              Include Watermark
            </label>

            <label className="flex items-center gap-2 text-[#D4D4D8] cursor-pointer">
              <input
                type="checkbox"
                checked={preserveMetadata}
                disabled={isRunning || presetId === "archive"}
                onChange={(e) => setPreserveMetadata(e.target.checked)}
                className="accent-[#2563EB] w-3.5 h-3.5"
              />
              Preserve Metadata
              {presetId === "archive" && (
                <span className="font-mono text-[10px] text-[#71717A]">
                  (required for Archive)
                </span>
              )}
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleStartExport}
              disabled={isRunning}
              className="font-mono text-xs uppercase tracking-wider bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:bg-[#27272A] disabled:text-[#52525B] border border-[#2563EB] disabled:border-[#3F3F46] px-4 py-1.5 rounded transition cursor-pointer disabled:cursor-not-allowed"
            >
              {isRunning ? "Exporting..." : "Start Export"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="font-mono text-xs uppercase tracking-wider bg-[#27272A] text-[#D4D4D8] hover:bg-[#3F3F46] border border-[#3F3F46] px-4 py-1.5 rounded transition cursor-pointer"
            >
              Reset
            </button>
          </div>

          {/* Progress */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between font-mono text-[11px] text-[#A1A1AA]">
              <span>{jobState.message}</span>
              <span>{jobState.progress}%</span>
            </div>
            <div className="w-full h-2.5 bg-[#27272A] border border-[#3F3F46] rounded overflow-hidden">
              <div
                style={{ width: `${jobState.progress}%` }}
                className={`h-full transition-all duration-200 ${
                  jobState.status === "error"
                    ? "bg-red-600"
                    : jobState.status === "completed"
                    ? "bg-emerald-500"
                    : "bg-[#2563EB]"
                }`}
              />
            </div>
          </div>

          {/* Error */}
          {jobState.error && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-300 rounded">
              <strong className="font-mono uppercase text-[11px]">Error: </strong>
              {jobState.error}
            </div>
          )}

          {/* Summary */}
          {jobState.summary && (
            <div className="p-3 bg-[#141416] border border-[#2E2E32] rounded space-y-1.5">
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px]">
                <span className="text-[#71717A]">Output File</span>
                <span className="text-[#F4F4F5] truncate">{jobState.summary.fileName}</span>
                <span className="text-[#71717A]">Format</span>
                <span className="text-[#F4F4F5]">{jobState.summary.format}</span>
                <span className="text-[#71717A]">Resolution</span>
                <span className="text-[#F4F4F5]">{jobState.summary.resolution}</span>
                <span className="text-[#71717A]">Estimated Size</span>
                <span className="text-[#F4F4F5]">{jobState.summary.estimatedSizeMB} MB</span>
              </div>
              {jobState.summary.packagingNotes.length > 0 && (
                <ul className="list-disc list-inside text-[#A1A1AA] pt-1.5 border-t border-[#2E2E32] space-y-0.5">
                  {jobState.summary.packagingNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
